import { NextResponse, type NextRequest } from "next/server";
import { confirmPayment, type PaymentResult } from "@/lib/payments";

/** MyFatoorah sends the customer back here. The address alone proves nothing, so the payment is looked up. */
export async function GET(request: NextRequest) {
  const paymentId = request.nextUrl.searchParams.get("paymentId") ?? "";
  let outcome: { result: PaymentResult; bookingId?: string } = { result: "unknown" };
  if (/^\d{8,40}$/.test(paymentId)) {
    try {
      outcome = await confirmPayment(paymentId);
    } catch (error) {
      console.error(`Payment ${paymentId} not confirmed:`, error instanceof Error ? error.message : "unknown error");
    }
  }
  const query = new URLSearchParams({ result: outcome.result });
  if (outcome.result === "failed" && outcome.bookingId) query.set("booking", outcome.bookingId);
  return new NextResponse(null, { status: 303, headers: { Location: `/payment?${query}` } });
}
