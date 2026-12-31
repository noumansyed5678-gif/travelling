"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { supabase, watchSession } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { AccountShell } from "./ui";

type Mode = "login" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; subtitle: string; button: string }> = {
  login: { title: "Log in", subtitle: "See your bookings in one place.", button: "Log in" },
  signup: { title: "Create account", subtitle: "Keep track of your trips. You can also book without an account.", button: "Create account" },
  forgot: { title: "Reset password", subtitle: "We’ll email you a link to choose a new one.", button: "Send link" },
};

const ERRORS: Record<string, string> = {
  invalid_credentials: "That email and password don’t match.",
  email_not_confirmed: "Please open the link in your confirmation email first.",
  weak_password: "Please choose a stronger password.",
  over_email_send_rate_limit: "Too many emails sent. Please try again later.",
  over_request_rate_limit: "Too many tries. Please wait a few minutes.",
};

export default function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(""); // the address a link was sent to

  // Anyone already signed in, or who has just signed in, goes to their bookings.
  useEffect(() => watchSession((session) => {
    if (!session) return;
    // Next.js keeps this page in memory after leaving it, so don't leave the details filled in.
    setEmail("");
    setPassword("");
    setSent("");
    router.replace("/account");
  }), [router]);

  const switchTo = (next: Mode) => {
    setMode(next);
    setError("");
    setSent("");
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const auth = supabase().auth;
      const origin = window.location.origin;
      const { error } =
        mode === "login" ? await auth.signInWithPassword({ email, password })
        : mode === "signup" ? await auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/account` } })
        : await auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset-password` });
      if (error) setError(ERRORS[error.code ?? ""] ?? "Something went wrong. Please try again.");
      else if (mode !== "login") {
        setPassword("");
        // Same words whether or not the address has an account, so nobody can test for one.
        setSent(email);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  const copy = COPY[mode];
  return (
    <AccountShell title={t(copy.title)} subtitle={t(copy.subtitle)}>
      <form className="form" onSubmit={submit}>
        <div>
          <label className="label" htmlFor="email">{t("Email")}</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {mode !== "forgot" && (
          <div>
            <label className="label" htmlFor="password">{t("Password")}</label>
            <input id="password" type="password" required minLength={mode === "signup" ? 8 : undefined}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password} onChange={(e) => setPassword(e.target.value)} />
            {mode === "signup" && <small className="hint">{t("At least 8 characters")}</small>}
          </div>
        )}
        {error && <div className="warn" role="alert">{t(error)}</div>}
        {sent && <div className="note" role="status">{t("Check {email} for a link to continue.", { email: sent })}</div>}
        <button className="cta" type="submit" disabled={busy}>{t(busy ? "Please wait…" : copy.button)}</button>
        <div className="links">
          {mode === "login" ? (
            <>
              <button type="button" className="link-btn" onClick={() => switchTo("signup")}>{t("Create an account")}</button>
              <button type="button" className="link-btn" onClick={() => switchTo("forgot")}>{t("Forgot password?")}</button>
            </>
          ) : (
            <button type="button" className="link-btn" onClick={() => switchTo("login")}>{t("Back to log in")}</button>
          )}
        </div>
      </form>
    </AccountShell>
  );
}
