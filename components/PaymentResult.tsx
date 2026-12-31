"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PayButton from "./PayButton";
import { AccountShell } from "./ui";

/** Only a message for the customer. The booking itself was updated before they got here. */
export default function PaymentResult() {
  const params = useSearchParams();
  const result = params.get("result");
  const booking = params.get("booking");

  if (result === "paid") {
    return (
      <AccountShell title="Payment received">
        <div className="done">
          <h2 className="display">Your trip is paid!</h2>
          <p>Thank you. We’ll contact you to confirm the details.</p>
          <Link className="cta" href="/">Back to home</Link>
        </div>
      </AccountShell>
    );
  }
  if (result === "twice") {
    return (
      <AccountShell title="Paid twice">
        <div className="done">
          <p>Your trip was already paid, and we received a second payment. We’ll refund the extra one. Please don’t pay again.</p>
          <Link className="cta" href="/">Back to home</Link>
        </div>
      </AccountShell>
    );
  }
  if (result === "wrong") {
    return (
      <AccountShell title="Payment needs checking">
        <div className="done">
          <p>We received a payment, but the amount doesn’t match the price of your trip, so the trip isn’t paid yet. Please contact us and we’ll put it right.</p>
          <Link className="cta" href="/">Back to home</Link>
        </div>
      </AccountShell>
    );
  }
  return (
    <AccountShell title={result === "failed" ? "Payment not completed" : "Checking your payment"}>
      <div className="done">
        {result === "failed" ? (
          <>
            <p>Your booking is saved, but it hasn’t been paid.</p>
            {booking && <PayButton bookingId={booking} label="Try again" />}
          </>
        ) : (
          <p>We couldn’t confirm your payment yet. If money left your account, please don’t pay again. Contact us and we’ll check it.</p>
        )}
        <Link className="link-btn" href="/">Back to home</Link>
      </div>
    </AccountShell>
  );
}
