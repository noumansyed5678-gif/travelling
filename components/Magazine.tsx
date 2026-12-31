"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type UIEvent } from "react";
import { useLanguage } from "@/lib/language";
import { MAGAZINE } from "@/lib/magazine";
import { CONFIG } from "@/lib/tour";
import { Icon } from "./ui";
import css from "./Magazine.module.css";

const COUNT = MAGAZINE.length + 2; // with the front and back cover

const picture = (image: string, alt: string) => (
  <Image className={css.picture} src={`/magazine/${image}`} alt={alt} fill sizes="(min-width: 768px) 600px, 100vw" />
);

/** The magazine button and the magazine it opens. Its pages are in lib/magazine.ts. */
export default function Magazine({ onBook }: { onBook: () => void }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  // The page being turned to, so quick clicks each count while the scroll is still moving
  const target = useRef(0);
  const settled = useRef<ReturnType<typeof setTimeout>>(undefined);

  const open = () => {
    dialog.current?.showModal();
    pages.current?.scrollTo({ left: 0, behavior: "instant" });
    target.current = 0;
    setPage(0);
  };
  const close = () => dialog.current?.close();
  const turn = (step: number) => {
    const el = pages.current;
    if (!el) return;
    target.current = Math.max(0, Math.min(COUNT - 1, target.current + step));
    // Arabic pages run from right to left, where the scroll position counts down from 0.
    const way = document.documentElement.dir === "rtl" ? -1 : 1;
    el.scrollTo({ left: way * target.current * (el.scrollWidth - el.clientWidth) / (COUNT - 1) });
  };
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const now = Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth);
    setPage(now);
    clearTimeout(settled.current);
    settled.current = setTimeout(() => { target.current = now; }, 150);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    turn(document.documentElement.dir === "rtl" ? -step : step);
  };

  return (
    <>
      <button type="button" className={css.open} onClick={open} aria-haspopup="dialog">
        <Icon size={20}><path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14" /></Icon>
        {t("Magazine")}
      </button>

      <dialog ref={dialog} className={css.dialog} aria-label={`${CONFIG.company} – ${t("The magazine")}`} onKeyDown={onKeyDown}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className={css.frame}>
          <button type="button" className={`icon-btn ${css.close}`} onClick={close} aria-label={t("Close magazine")}>
            <Icon size={20}><path d="M6 6l12 12M18 6L6 18" /></Icon>
          </button>

          {/* Pages sit side by side, so a swipe turns them. */}
          <div className={css.pages} ref={pages} tabIndex={0} role="group" aria-label={t("Pages")}
            onScroll={onScroll}>
            <section className={css.cover} aria-label={t("Front cover")}>
              {picture("elephant-rock.jpg", "")}
              <div className={css.coverText}>
                <div className="eyebrow">{t("The magazine")}</div>
                <h2 className="display">{CONFIG.company}</h2>
                <p>{t("Six places to see in one weekend")}</p>
              </div>
            </section>
            {MAGAZINE.map((m, i) => (
              <article className={css.page} key={m.title} aria-label={t(m.title)}>
                <div className={css.photo}>{picture(m.image, t(m.alt))}</div>
                <div className={css.text}>
                  <div className={css.number}>{t("{n} of {count}", { n: i + 1, count: MAGAZINE.length })}</div>
                  <h2 className="display">{t(m.title)}</h2>
                  <p>{t(m.text)}</p>
                  <dl>
                    {m.facts.map((f) => <div key={f.label}><dt>{t(f.label)}</dt><dd>{t(f.value)}</dd></div>)}
                  </dl>
                  {m.credit && (
                    <p className={css.credit}>
                      {t("Photo:")} <a href={m.credit.source} target="_blank" rel="noopener noreferrer">{t(m.credit.by)}</a>{" · "}
                      <a dir="ltr" href={m.credit.licenseUrl} target="_blank" rel="noopener noreferrer">{m.credit.license}</a>{" · "}{t("resized")}
                    </p>
                  )}
                </div>
              </article>
            ))}
            <section className={css.cover} aria-label={t("Back cover")}>
              {picture("stargazing.jpg", "")}
              <div className={css.coverText}>
                <h2 className="display">{t("See it for yourself")}</h2>
                <p>{t("Two days, one night and all six places.")}</p>
                <button type="button" className="cta" tabIndex={page === COUNT - 1 ? 0 : -1} onClick={() => { close(); onBook(); }}>{t("Book your weekend")}</button>
              </div>
            </section>
          </div>

          <div className={css.controls}>
            <button type="button" className="icon-btn" onClick={() => turn(-1)} disabled={page === 0} aria-label={t("Previous page")}>
              <Icon size={20} flip><path d="M15 18l-6-6 6-6" /></Icon>
            </button>
            <span aria-live="polite">{t("Page {n} of {count}", { n: page + 1, count: COUNT })}</span>
            <button type="button" className="icon-btn" onClick={() => turn(1)} disabled={page === COUNT - 1} aria-label={t("Next page")}>
              <Icon size={20} flip><path d="M9 6l6 6-6 6" /></Icon>
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
