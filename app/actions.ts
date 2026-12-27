"use server";

import { CONFIG, bookingTotal, isPhone, todayInSaudi, upcomingWeekends } from "@/lib/tour";

export type Booking = { weekend: string; adults: number; teens: number; phone: string };

const isCount = (n: unknown, min: number) =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= CONFIG.maxPerType;

/** Saves a booking. Everything is checked again here because the browser can't be trusted. */
export async function saveBooking({ weekend, adults, teens, phone }: Booking): Promise<{ ok: boolean }> {
  const offered = upcomingWeekends(todayInSaudi(), CONFIG.weekendsShown).some((w) => w.id === weekend);
  if (!offered || !isCount(adults, 1) || !isCount(teens, 0) || typeof phone !== "string" || !isPhone(phone)) {
    return { ok: false };
  }

  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    console.error("Booking not saved: SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is missing.");
    return { ok: false };
  }

  try {
    const res = await fetch(new URL("/rest/v1/bookings", SUPABASE_URL), {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        weekend,
        adults,
        teens,
        phone: phone.replace(/[^\d+]/g, ""),
        total_kwd: bookingTotal(adults, teens),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Booking not saved: Supabase answered", res.status);
    return { ok: res.ok };
  } catch (error) {
    console.error("Booking not saved:", error instanceof Error ? error.message : "unknown error");
    return { ok: false };
  }
}
