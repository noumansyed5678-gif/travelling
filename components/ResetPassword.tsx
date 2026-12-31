"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { supabase, watchSession } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { AccountShell } from "./ui";

/** Opened from the link in the reset email, which signs the person in. */
export default function ResetPassword() {
  const { t } = useLanguage();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState<boolean>();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => watchSession((session) => setSignedIn(!!session)), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase().auth.updateUser({ password });
    setBusy(false);
    if (!error) {
      setPassword("");
      router.replace("/account");
    } else if (error.code === "same_password") setError("Please choose a password you haven’t used here before.");
    else setError("Your password wasn’t changed. Please try a different one.");
  }

  return (
    <AccountShell title={t("New password")}>
      {signedIn === undefined ? <p className="empty">{t("Loading…")}</p> : signedIn ? (
        <form className="form" onSubmit={submit}>
          <div>
            <label className="label" htmlFor="password">{t("New password")}</label>
            <input id="password" type="password" required minLength={8} autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <small className="hint">{t("At least 8 characters")}</small>
          </div>
          {error && <div className="warn" role="alert">{t(error)}</div>}
          <button className="cta" type="submit" disabled={busy}>{t(busy ? "Saving…" : "Save password")}</button>
        </form>
      ) : (
        <p className="empty">{t("This link has expired.")} <Link href="/login">{t("Ask for a new one")}</Link>.</p>
      )}
    </AccountShell>
  );
}
