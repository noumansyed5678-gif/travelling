"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase, watchSession } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { guestsLabel, money, weekendLabel } from "@/lib/tour";
import PayButton from "./PayButton";
import { AccountShell } from "./ui";

const STATUS = { new: "Waiting for reply", confirmed: "Confirmed", cancelled: "Cancelled" };
type Status = keyof typeof STATUS;

type Booking = {
  id: string; weekend: string; adults: number; teens: number;
  phone: string; total_kwd: number | null; paid_kwd: number | null; extra_paid_kwd: number | null; status: Status;
};
type Data = { userId: string; owner: boolean; bookings: Booking[] };

/** The database decides which bookings come back: a customer's own, or all of them for an owner. */
async function load(userId: string): Promise<Data> {
  const db = supabase();
  const [owner, bookings] = await Promise.all([
    db.rpc("is_owner"),
    db.from("bookings").select("id, weekend, adults, teens, phone, total_kwd, paid_kwd, extra_paid_kwd, status").order("created_at", { ascending: false }),
  ]);
  if (owner.error || bookings.error) throw owner.error ?? bookings.error;
  return { userId, owner: owner.data === true, bookings: bookings.data as Booking[] };
}

export default function Account({ payOnline }: { payOnline: boolean }) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email?: string }>();
  const [loaded, setData] = useState<Data>();
  const [error, setError] = useState("");

  useEffect(() => watchSession((session) => {
    if (!session) {
      // Next.js keeps this page in memory after leaving it, so clear it for the next person.
      setUser(undefined);
      setData(undefined);
      setError("");
      return router.replace("/login");
    }
    const { id, email } = session.user;
    // Supabase also calls this when it renews a session, which shouldn't reload the list.
    setUser((u) => (u?.id === id ? u : { id, email }));
  }), [router]);

  const userId = user?.id;
  const data = loaded && loaded.userId === userId ? loaded : undefined; // never show someone else's list
  useEffect(() => {
    if (!userId) return;
    let current = true;
    load(userId).then(
      (d) => { if (current) { setData(d); setError(""); } },
      () => { if (current) setError("Your bookings couldn’t be loaded. Please refresh the page."); },
    );
    return () => { current = false; };
  }, [userId]);

  async function setStatus(id: string, status: Status) {
    setError("");
    const { data: rows, error } = await supabase().from("bookings").update({ status }).eq("id", id).select("id");
    if (error || !rows.length) return setError("The status wasn’t changed. Please try again.");
    setData((d) => d && { ...d, bookings: d.bookings.map((b) => (b.id === id ? { ...b, status } : b)) });
  }

  return (
    <AccountShell title={t(data?.owner ? "All bookings" : "Your bookings")} subtitle={user?.email}>
      <div className="list card-list">
        {error && <div className="warn" role="alert">{t(error)}</div>}
        {!data && !error && <p className="empty">{t("Loading…")}</p>}
        {data?.bookings.length === 0 && (
          <p className="empty">{t("No bookings yet.")} <Link href="/">{t("Plan your weekend")}</Link>.</p>
        )}
        {data?.bookings.map((b) => (
          <article className="hl booking" key={b.id}>
            <div className="item-title">{weekendLabel(b.weekend, lang)}</div>
            <div className="item-text">
              {guestsLabel(b.adults, b.teens, lang)}
              {b.total_kwd != null && ` · ${money(b.total_kwd, lang)}`}
            </div>
            <div className="item-text"><a href={`tel:${b.phone}`} dir="ltr">{b.phone}</a></div>
            {(b.paid_kwd != null || payOnline) && (
              <div className="item-text"><b>{b.paid_kwd != null ? t("Paid {amount}", { amount: money(b.paid_kwd, lang) }) : t("Not paid")}</b></div>
            )}
            {b.extra_paid_kwd != null && (
              <div className="warn">{t(b.paid_kwd != null ? "Paid twice. Refund due: {amount}" : "Wrong amount paid. Refund due: {amount}", { amount: money(b.extra_paid_kwd, lang) })}</div>
            )}
            {data.owner ? (
              <select aria-label={t("Status for {booking}", { booking: `${b.phone}, ${weekendLabel(b.weekend, lang)}` })} value={b.status}
                onChange={(e) => setStatus(b.id, e.target.value as Status)}>
                {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
              </select>
            ) : (
              <span className={`tag status-${b.status}`}>{t(STATUS[b.status])}</span>
            )}
            {payOnline && !data.owner && b.paid_kwd == null && b.total_kwd != null && b.status !== "cancelled" && (
              <PayButton bookingId={b.id} label={t("Pay now")} />
            )}
          </article>
        ))}
        {user && (
          <button className="link-btn" onClick={() => supabase().auth.signOut({ scope: "local" })}>{t("Log out")}</button>
        )}
      </div>
    </AccountShell>
  );
}
