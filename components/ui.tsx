"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/lib/language";
import LanguageButton from "./LanguageButton";

/** `flip` is for arrows, which point the other way in Arabic. */
export function Icon({ size, width = 2, flip, children }: {
  size: number; width?: number; flip?: boolean; children: ReactNode;
}) {
  return (
    <svg aria-hidden="true" className={flip ? "flip" : undefined} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const BackArrow = () => <Icon size={20} flip><path d="M15 18l-6-6 6-6" /></Icon>;

/** The page and header shared by the account pages. */
export function AccountShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <main className="app">
      <div className="screen active">
        <div className="header">
          <div className="header-row">
            <Link className="icon-btn" href="/" aria-label={t("Back to home")}><BackArrow /></Link>
            <h1 className="display">{title}</h1>
            <LanguageButton className="icon-btn header-end" short />
          </div>
          {subtitle && <div className="subtitle">{subtitle}</div>}
        </div>
        {children}
      </div>
    </main>
  );
}
