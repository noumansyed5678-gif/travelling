"use client";

import { useLanguage } from "@/lib/language";
import { Icon } from "./ui";

function switchTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
}

/** Switches between the light and dark theme. CSS picks the icon, so it is right from the first paint. */
export default function ThemeButton({ className }: { className: string }) {
  const { t } = useLanguage();
  return (
    <button type="button" className={className} onClick={switchTheme} aria-label={t("Switch between light and dark theme")}>
      <span className="moon"><Icon size={20}><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></Icon></span>
      <span className="sun"><Icon size={20}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Icon></span>
    </button>
  );
}
