"use client";

import { useEffect } from "react";
import { setLanguage, useLanguage } from "@/lib/language";

/** Switches between English and Arabic. It is named in the language it switches to. */
export default function LanguageButton({ className, short }: { className: string; short?: boolean }) {
  const { lang } = useLanguage();
  // The right language is on the page now, so it can be shown. See the script in app/layout.tsx.
  useEffect(() => { delete document.documentElement.dataset.wait; }, []);
  const next = lang === "ar" ? "en" : "ar";
  const name = next === "ar" ? "العربية" : "English";
  return (
    <button type="button" className={`${className} lang-btn`} lang={next} aria-label={name} onClick={() => setLanguage(next)}>
      {!short ? name : next === "ar" ? "ع" : "EN"}
    </button>
  );
}
