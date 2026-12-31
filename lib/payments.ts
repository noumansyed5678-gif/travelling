import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { serverRpc } from "./db";
import { bookingTotal, todayInSaudi } from "./tour";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** True while MyFatoorah's test system is used, where no real money moves. Visitors are told. */
export const testPayments = () => paymentsOn() && new URL(process.env.MYFATOORAH_API_URL!).hostname === "apitest.myfatoorah.com";

const PAGE_MINUTES = 60; // how long a payment page stays open

/** Off until every setting is there, including the one for payment reports, so no payment can go unnoticed. */
export const paymentsOn = () =>
  Boolean(process.env.MYFATOORAH_API_URL && process.env.MYFATOORAH_API_KEY
    && process.env.MYFATOORAH_WEBHOOK_SECRET && process.env.PAYMENT_DB_SECRET);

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

/** Returns the MyFatoorah payment page for an unpaid booking. Each booking has one open page at a time, so it isn't paid twice. */
export async function startPayment(bookingId: string, siteOrigin: string): Promise<string> {
  if (!UUID.test(bookingId)) throw new Error("not a booking id");
  const [due] = await serverRpc("payment_due", { p_booking: bookingId });
  if (!due || due.weekend <= todayInSaudi()) throw new Error("nothing to pay for this booking");

  // The saved total is only used if it still matches our own prices.
  const amount = bookingTotal(due.adults, due.teens);
  if (!amount || amount !== Number(due.total_kwd)) throw new Error("the booking's total doesn't match the current prices");

  const open = await serverRpc("payment_page", { p_booking: bookingId, p_url: null, p_expires_at: null });
  if (open) return open;

  const expires = new Date(Date.now() + PAGE_MINUTES * 60_000).toISOString();
  // MyFatoorah refuses "localhost" as a return address, but accepts 127.0.0.1.
  const origin = siteOrigin.replace("//localhost", "//127.0.0.1");
  const payment = await myfatoorah("/v3/payments", {
    // No PaymentMethod: the page then lists every method on the account, such as KNET and cards.
    Order: { Amount: amount, Currency: "KWD", ExternalIdentifier: bookingId },
    PaymentExpiry: expires,
    IntegrationUrls: { Redirection: `${origin}/payment/callback` },
  });
  const url = new URL(payment.PaymentURL);
  if (url.protocol !== "https:" || !/(^|\.)myfatoorah\.com$/.test(url.hostname)) throw new Error("unexpected payment address");
  // If another click got there first, this gives back that page and the new one is never shown.
  const kept = await serverRpc("payment_page", { p_booking: bookingId, p_url: url.href, p_expires_at: expires });
  if (!kept) throw new Error("the payment page wasn't saved");
  return kept;
}

export type PaymentEvent = {
  Event?: { Code?: number };
  Data?: {
    Invoice?: { Id?: string; Status?: string; ExternalIdentifier?: string };
    Transaction?: { Status?: string; PaymentId?: string };
  };
} | null;

/** Checks the signature on a payment report, using the secret key from the MyFatoorah portal. */
export function isFromMyFatoorah(event: PaymentEvent, signature: string | null): event is NonNullable<PaymentEvent> {
  const key = process.env.MYFATOORAH_WEBHOOK_SECRET;
  if (!key || !signature || event?.Event?.Code !== 1) return false;
  const { Invoice, Transaction } = event.Data ?? {};
  // These fields, in this order: https://docs.myfatoorah.com/docs/webhook-v2-payment-status-data-model
  const signed = [
    `Invoice.Id=${Invoice?.Id ?? ""}`,
    `Invoice.Status=${Invoice?.Status ?? ""}`,
    `Transaction.Status=${Transaction?.Status ?? ""}`,
    `Transaction.PaymentId=${Transaction?.PaymentId ?? ""}`,
    `Invoice.ExternalIdentifier=${Invoice?.ExternalIdentifier ?? ""}`,
  ].join(",");
  const expected = createHmac("sha256", key).update(signed, "utf8").digest();
  const given = Buffer.from(signature, "base64");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** `twice` means the booking was already paid, and `wrong` that the amount isn't its price. Both need a refund. */
export type PaymentResult = "paid" | "twice" | "wrong" | "failed" | "unknown";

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
  const recorded = await serverRpc("record_payment", {
    p_booking: bookingId,
    p_payment_id: String(Invoice.Id),
    p_paid_kwd: Number(Amount.ValueInDisplayCurrency),
  });
  if (recorded) return { result: "paid", bookingId };
  // The database keeps the payment for a refund. If the booking is still unpaid, the amount was wrong.
  const [due] = await serverRpc("payment_due", { p_booking: bookingId });
  console.error(`Invoice ${Invoice.Id} ${due ? "isn't the right amount" : "is an extra payment"} for booking ${bookingId}. It needs a refund.`);
  return { result: due ? "wrong" : "twice", bookingId };
}
