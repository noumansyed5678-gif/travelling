"use server";

import { headers } from "next/headers";
import { supabasePost } from "@/lib/db";
import { paymentsOn, startPayment } from "@/lib/payments";
import { CONFIG, bookingTotal, isPhone, todayInSaudi, upcomingWeekends } from "@/lib/tour";

export type Booking = { weekend: string; adults: number; teens: number; phone: string; token?: string };

const isCount = (n: unknown, min: number) =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= CONFIG.maxPerType;

const report = (what: string, error: unknown) =>
  console.error(`${what}:`, error instanceof Error ? error.message : "unknown error");

/** Returns the payment page for a booking, or undefined if it can't be paid online right now. */
export async function payForBooking(bookingId: string): Promise<string | undefined> {
  if (!paymentsOn()) return;
  try {
    const origin = (await headers()).get("origin");
    if (!origin) throw new Error("the request has no origin");
    return await startPayment(String(bookingId), origin);
  } catch (error) {
    report("Payment not started", error);
  }
}

/**
 * Saves a booking. Everything is checked again here because the browser can't be trusted.
 * `payUrl` is set when the customer should go on to pay.
 */
export async function saveBooking({ weekend, adults, teens, phone, token }: Booking): Promise<{ ok: boolean; payUrl?: string }> {
  const offered = upcomingWeekends(todayInSaudi(), CONFIG.weekendsShown).some((w) => w.id === weekend);
  if (!offered || !isCount(adults, 1) || !isCount(teens, 0) || typeof phone !== "string" || !isPhone(phone)) {
    return { ok: false };
  }

  const id = crypto.randomUUID();
  try {
    await supabasePost(
      "bookings",
      { id, weekend, adults, teens, phone: phone.replace(/[^\d+]/g, ""), total_kwd: bookingTotal(adults, teens) },
      // Signed-in customers send their token, which links the booking to their account.
      typeof token === "string" ? token : undefined,
    );
  } catch (error) {
    report("Booking not saved", error);
    return { ok: false };
  }
  return { ok: true, payUrl: await payForBooking(id) };
}
