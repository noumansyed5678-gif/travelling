import { ARABIC } from "./arabic";

export type Lang = "en" | "ar";

/** Gives the text in one language, filling in words like {email}. */
export function translate(lang: Lang, text: string, values: Record<string, string | number> = {}) {
  const found = lang === "ar" ? (ARABIC[text] ?? text) : text;
  return found.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}
