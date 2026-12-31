import { confirmPayment, isFromMyFatoorah, type PaymentEvent } from "@/lib/payments";

/**
 * MyFatoorah reports payments here, even if the customer closed the page before coming back.
 * The signature proves who sent it, and the payment is still looked up before it is recorded.
 * Any answer other than 200 makes MyFatoorah send it again.
 */
export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > 50_000) return new Response(null, { status: 413 });
  let event: PaymentEvent;
  try {
    event = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!isFromMyFatoorah(event, request.headers.get("myfatoorah-signature"))) return new Response(null, { status: 401 });

  const paymentId = event.Data?.Transaction?.PaymentId ?? "";
  if (event.Data?.Transaction?.Status !== "SUCCESS" || !/^\d{8,40}$/.test(paymentId)) return new Response(null);
  try {
    const { result } = await confirmPayment(paymentId);
    return new Response(null, { status: result === "failed" || result === "unknown" ? 500 : 200 });
  } catch (error) {
    console.error(`Payment ${paymentId} not recorded:`, error instanceof Error ? error.message : "unknown error");
    return new Response(null, { status: 500 });
  }
}
