import Link from "next/link";
import type { ReactNode } from "react";

export function Icon({ size, width = 2, children }: {
  size: number; width?: number; children: ReactNode;
}) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const BackArrow = () => <Icon size={20}><path d="M15 18l-6-6 6-6" /></Icon>;

/** The page and header shared by the account pages. */
export function AccountShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="app">
      <div className="screen active">
        <div className="header">
          <div className="header-row">
            <Link className="icon-btn" href="/" aria-label="Back to home"><BackArrow /></Link>
            <h1 className="display">{title}</h1>
          </div>
          {subtitle && <div className="subtitle">{subtitle}</div>}
        </div>
        {children}
      </div>
    </main>
  );
}
