"use client";

import { useState, useTransition } from "react";
import { payForBooking } from "@/app/actions";

export default function PayButton({ bookingId, label }: { bookingId: string; label: string }) {
  const [failed, setFailed] = useState(false);
  const [opening, start] = useTransition();
  const pay = () => start(async () => {
    setFailed(false);
    const url = await payForBooking(bookingId).catch(() => undefined);
    if (url) window.location.assign(url);
    else setFailed(true);
  });
  return (
    <>
      <button className="cta pay" onClick={pay} disabled={opening}>{opening ? "Opening…" : label}</button>
      {failed && <div className="warn" role="alert">The payment page couldn’t be opened. Please try again later or contact us.</div>}
    </>
  );
}
