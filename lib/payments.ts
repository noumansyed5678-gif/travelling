import "server-only";
import { supabasePost } from "./db";
import { bookingTotal, todayInSaudi } from "./tour";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const paymentsOn = () =>
  Boolean(process.env.MYFATOORAH_API_URL && process.env.MYFATOORAH_API_KEY && process.env.PAYMENT_DB_SECRET);

async function myfatoorah(path: string, body?: unknown) {
  const res = await fetch(new URL(path, process.env.MYFATOORAH_API_URL), {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.MYFATOORAH_API_KEY}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.IsSuccess) {
    const why = json?.ValidationErrors?.map((e: { Error: string }) => e.Error).join("; ") || json?.Message;
    throw new Error(`MyFatoorah answered ${res.status}: ${why ?? "no details"}`);
  }
  return json.Data;
}

const asServer = async (name: string, args: object) =>
  (await supabasePost(`rpc/${name}`, { p_secret: process.env.PAYMENT_DB_SECRET, ...args })).json();

/** Opens a MyFatoorah payment page for an unpaid booking and returns its address. */
export async function startPayment(bookingId: string, siteOrigin: string): Promise<string> {
  if (!UUID.test(bookingId)) throw new Error("not a booking id");
  const [due] = await asServer("payment_due", { p_booking: bookingId });
  if (!due || due.weekend <= todayInSaudi()) throw new Error("nothing to pay for this booking");

  // Visitors can write to the bookings table, so its total is only used if it matches our own prices.
  const amount = bookingTotal(due.adults, due.teens);
  if (!amount || amount !== Number(due.total_kwd)) throw new Error("the booking's total doesn't match the current prices");

  // MyFatoorah refuses "localhost" as a return address, but accepts 127.0.0.1.
  const origin = siteOrigin.replace("//localhost", "//127.0.0.1");
  const payment = await myfatoorah("/v3/payments", {
    // No PaymentMethod: the page then lists every method on the account, such as KNET and cards.
    Order: { Amount: amount, Currency: "KWD", ExternalIdentifier: bookingId },
    IntegrationUrls: { Redirection: `${origin}/payment/callback` },
  });
  const url = new URL(payment.PaymentURL);
  if (url.protocol !== "https:" || !/(^|\.)myfatoorah\.com$/.test(url.hostname)) throw new Error("unexpected payment address");
  return url.href;
}

export type PaymentResult = "paid" | "failed" | "unknown";

/** Asks MyFatoorah what really happened, and records the payment only if it says it was paid. */
export async function confirmPayment(paymentId: string): Promise<{ result: PaymentResult; bookingId?: string }> {
  const { Invoice, Transaction, Amount } = await myfatoorah(`/v3/payments/${encodeURIComponent(paymentId)}`);
  const bookingId: string = Invoice.ExternalIdentifier ?? "";
  if (!UUID.test(bookingId)) throw new Error("the payment isn't linked to a booking");

  if (Invoice.Status !== "PAID") {
    const over = ["FAILED", "CANCELED"].includes(Transaction?.Status);
    return { result: over ? "failed" : "unknown", bookingId };
  }
  if (Amount.DisplayCurrency !== "KWD") throw new Error(`paid in ${Amount.DisplayCurrency}, not KWD`);
  // The invoice id stays the same if the customer reloads or tries twice on one page.
  const recorded = await asServer("record_payment", {
    p_booking: bookingId,
    p_payment_id: String(Invoice.Id),
    p_paid_kwd: Number(Amount.ValueInDisplayCurrency),
  });
  if (!recorded) throw new Error(`invoice ${Invoice.Id} is a second payment, or its booking is gone. Check for a refund.`);
  return { result: "paid", bookingId };
}
