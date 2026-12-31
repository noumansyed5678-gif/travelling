import { useSyncExternalStore } from "react";
import { translate, type Lang } from "./translate";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
// The script in app/layout.tsx sets the page's language before anything is drawn.
const current = (): Lang => (document.documentElement.lang === "ar" ? "ar" : "en");

export function setLanguage(lang: Lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The visitor's language, and `t`, which turns the site's English text into it. */
export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, current, (): Lang => "en");
  const t = (text: string, values?: Record<string, string | number>) => translate(lang, text, values);
  return { lang, t };
}
