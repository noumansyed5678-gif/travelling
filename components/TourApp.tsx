"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useTransition, useSyncExternalStore, type ReactNode } from "react";
import { saveBooking } from "@/app/actions";
import { useLanguage } from "@/lib/language";
import { CONFIG, DAYS, HIGHLIGHTS, PLACES, bookingTotal, guestsLabel, isPhone, money, todayInSaudi, upcomingWeekends, weekendLabel, whatsappLink, type PlaceKind } from "@/lib/tour";
import LanguageButton from "./LanguageButton";
import Magazine from "./Magazine";
import ThemeButton from "./ThemeButton";
import { BackArrow, Icon } from "./ui";

// Three.js needs the browser, and loading it separately keeps the first paint quick.
const DesertScene = dynamic(() => import("./DesertScene"), { ssr: false });

const noSubscribe = () => () => {};

type Screen = "home" | "plan" | "places" | "book";

const PLACE_ICONS: Record<PlaceKind, ReactNode> = {
  history: <path d="M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M3 10l9-6 9 6z" />,
  fun: <><circle cx="12" cy="10" r="7" /><path d="M12 3v14M5 10h14M7 5l10 10M17 5L7 15M12 17l-4 4h8z" /></>,
  sea: <path d="M3 12c4-6 11-6 14 0-3 6-10 6-14 0zM17 12l4-4v8zM8 11h.01" />,
  desert: <><circle cx="17" cy="6" r="3" /><path d="M2 19c4-7 7-9 10-5 2-3 5-2 10 5z" /></>,
};

function BackHeader({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="header">
      <div className="header-row">
        <button className="icon-btn" onClick={onBack} aria-label={t("Back to home")}>
          <BackArrow />
        </button>
        <h1 className="display">{title}</h1>
      </div>
      {children}
    </div>
  );
}

function Counter({ name, detail, value, onChange }: {
  name: "Adult" | "Teen"; detail: string; value: number; onChange: (n: number) => void;
}) {
  const { t } = useLanguage();
  const set = (n: number) => onChange(Math.max(0, Math.min(CONFIG.maxPerType, n)));
  return (
    <div className="counter">
      <div><div className="label">{t(`${name}s`)}</div><small>{detail}</small></div>
      <div className="stepper">
        <button className="step" onClick={() => set(value - 1)} aria-label={t(`Remove ${name.toLowerCase()}`)}>−</button>
        <div className="count" aria-live="polite">{value}</div>
        <button className="step plus" onClick={() => set(value + 1)} aria-label={t(`Add ${name.toLowerCase()}`)}>+</button>
      </div>
    </div>
  );
}

export default function TourApp({ payOnline, payTest }: { payOnline: boolean; payTest: boolean }) {
  const { lang, t } = useLanguage();
  const [screen, setScreen] = useState<Screen>("home");
  const [saved, setSaved] = useState(false);
  const [day, setDay] = useState(0);
  const [weekendId, setWeekendId] = useState("");
  const [adults, setAdults] = useState(2);
  const [teens, setTeens] = useState(1);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [failed, setFailed] = useState<"" | "error" | "limited">("");
  const [saving, startSaving] = useTransition();
  const [done, setDone] = useState(false);

  // The page is built ahead of time, so the real date is only read in the browser.
  const today = useSyncExternalStore(noSubscribe, todayInSaudi, () => "");
  const weekends = today ? upcomingWeekends(today, CONFIG.weekendsShown, lang) : [];
  const weekend = weekends.find((w) => w.id === weekendId) ?? weekends[0];
  const weekendText = weekend ? weekendLabel(weekend.id, lang) : "";

  const { adultPrice, teenPrice } = CONFIG;
  const total = bookingTotal(adults, teens);
  const summary = guestsLabel(adults, teens, lang);
  const canBook = adults > 0 && !!weekend;
  const confirm = () => {
    if (!isPhone(phone)) return setPhoneError(true);
    setFailed("");
    startSaving(async () => {
      const { ok, limited, payUrl } = await import("@/lib/auth")
        .then(({ accessToken }) => accessToken())
        .then((token) => saveBooking({ weekend: weekend.id, adults, teens, phone, token }))
        .catch(() => ({ ok: false, limited: false, payUrl: undefined }));
      if (payUrl) window.location.assign(payUrl);
      else if (ok) setDone(true);
      else setFailed(limited ? "limited" : "error");
    });
  };
  // On wide screens the whole page scrolls, so start each screen from its top.
  const go = (s: Screen) => {
    setScreen(s);
    window.scrollTo(0, 0);
  };
  const cls = (s: Screen) => `screen${screen === s ? " active" : ""}`;

  const nav: { id: Screen; label: string; icon: ReactNode }[] = [
    { id: "home", label: "Home", icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> },
    { id: "plan", label: "Plan", icon: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></> },
    { id: "places", label: "Places", icon: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></> },
    { id: "book", label: "Book", icon: <path d="M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z" /> },
  ];

  return (
    <div className="app">
      <nav aria-label={t("Main")}>
        <span className="brand display wide-only">{CONFIG.company}</span>
        {nav.map((n) => (
          <button key={n.id} onClick={() => go(n.id)} aria-current={screen === n.id ? "page" : undefined}>
            <Icon size={22}>{n.icon}</Icon>{t(n.label)}
          </button>
        ))}
        <LanguageButton className="wide-only" />
        <ThemeButton className="theme-btn wide-only" />
        <Link className="nav-account wide-only" href="/account">{t("Your account")}</Link>
      </nav>

      <section className={cls("home")} aria-label={t("Home")}>
        <div className="hero">
          <svg aria-hidden="true" width="100%" height="400" viewBox="0 0 390 400" preserveAspectRatio="xMidYMid slice">
            <circle cx="290" cy="150" r="56" fill="#F2B45A" />
            <path d="M0 290 C 60 265, 110 270, 160 280 C 220 292, 280 262, 390 272 L390 400 L0 400 Z" fill="#C86B3C" />
            <path d="M200 400 L200 270 C 200 235, 222 214, 248 210 C 276 205, 306 212, 322 232 C 340 254, 342 285, 342 310 L342 350 C 330 350, 324 330, 312 330 C 298 330, 292 365, 288 400 Z" fill="#8E3F22" />
            <path d="M0 340 C 90 325, 180 345, 270 340 C 320 337, 360 330, 390 332 L390 400 L0 400 Z" fill="#A9532C" />
          </svg>
          <DesertScene />
          <svg aria-hidden="true" width="100%" height="400" viewBox="0 0 390 400" preserveAspectRatio="none" overflow="visible">
            <path d="M-4 372 C 120 360, 260 380, 394 366 L394 404 L-4 404 Z" className="sand-edge" />
          </svg>
          <div className="hero-top">
            <Magazine onBook={() => go("book")} />
            <div className="hero-actions">
              <LanguageButton className="icon-btn narrow-only" short />
              <ThemeButton className="icon-btn narrow-only" />
              <Link className="icon-btn narrow-only" href="/account" aria-label={t("Your account")}>
                <Icon size={20}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></Icon>
              </Link>
              <button className="icon-btn" onClick={() => setSaved(!saved)} aria-label={t("Save tour")} aria-pressed={saved}>
                <Icon size={20}>
                  <path fill={saved ? "currentColor" : "none"} d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                </Icon>
              </button>
            </div>
          </div>
          <div className="hero-title">
            <div className="eyebrow">{t("Saudi Arabia · Fri – Sat")}</div>
            <h1 className="display">EXPLORE X<br />{t("Weekend")}<br />{t("Escape")}</h1>
          </div>
        </div>
        <div className="content">
          <div className="chips">
            <span className="chip dark">{t("Adults & Teens 13–17")}</span>
            <span className="chip">{t("2 days · 1 night")}</span>
          </div>
          <div>
            <div className="section-title display">{t("Highlights")}</div>
            <div className="grid2">
              {HIGHLIGHTS.map((h) => <div className="hl" key={h.title}><b>{t(h.title)}</b><span>{t(h.sub)}</span></div>)}
            </div>
          </div>
        </div>
        <div className="bar">
          <div><div className="price-label">{t("From")}</div><div className="price display">{money(teenPrice ?? adultPrice, lang)}</div></div>
          <button className="cta" onClick={() => go("book")}>{t("Book now")}</button>
        </div>
      </section>

      <section className={cls("plan")} aria-label={t("Plan")}>
        <BackHeader title={t("Your plan")} onBack={() => go("home")}>
          <div className="tabs" role="tablist" aria-label={t("Day")}>
            {DAYS.map((d, i) => (
              <button className="tab" role="tab" key={d.tab} aria-selected={i === day} onClick={() => setDay(i)}>{t(d.tab)}</button>
            ))}
          </div>
          <div className="subtitle">{t(DAYS[day].subtitle)}</div>
        </BackHeader>
        <div className="list plan-list">
          <div className="day-items">
            {DAYS[day].items.map((i) => (
              <div className="item" key={i.time}>
                <div className="time">{i.time}</div>
                <div>
                  <div className="item-title">{t(i.title)}{i.teen && <span className="tag">{t("TEEN PICK")}</span>}</div>
                  <div className="item-text">{t(i.text)}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="note">{t("Teens 13–17 travel with a parent or guardian. Bring closed shoes, a hat and a warm layer for the night.")}</div>
        </div>
      </section>

      <section className={cls("places")} aria-label={t("Places")}>
        <BackHeader title={t("Family places")} onBack={() => go("home")}>
          <div className="subtitle">{t("The best family days out in Saudi Arabia")}</div>
        </BackHeader>
        <div className="list card-list">
          {PLACES.map((p) => (
            <div className="item" key={p.name}>
              <div className="place-icon"><Icon size={24}>{PLACE_ICONS[p.kind]}</Icon></div>
              <div>
                <div className="item-title">{t(p.name)}<span className="tag country">{t(p.city)}</span></div>
                <div className="item-text">{t(p.text)}</div>
              </div>
            </div>
          ))}
          <div className="note">{t("These places are not part of our weekend tour. Check travel advice, opening times and tickets before you go.")}</div>
        </div>
      </section>

      <section className={cls("book")} aria-label={t("Book")}>
        <BackHeader title={t("Book your trip")} onBack={() => go("home")} />
        {done ? (
          <div className="done">
            <div className="check"><Icon size={40} width={2.4}><path d="M5 12l5 5 9-10" /></Icon></div>
            <h2 className="display">{t("Booking received!")}</h2>
            <p>{summary} · {weekendText}. {t("We’ll contact you on")} <bdi dir="ltr">{phone.trim()}</bdi>.</p>
            <button className="cta" onClick={() => go("plan")}>{t("See your plan")}</button>
            <button className="link-btn" onClick={() => setDone(false)}>{t("Make another booking")}</button>
          </div>
        ) : (
          <div className="form book-form">
            <div className="form-part">
              <div>
                <div className="label">{t("Choose a weekend")}</div>
                <div className="grid3">
                  {weekends.map((w) => (
                    <button className="date" key={w.id} aria-pressed={w === weekend} onClick={() => setWeekendId(w.id)}>{w.days}<small>{w.year}</small></button>
                  ))}
                </div>
              </div>
              <div className="counter-card">
                <Counter name="Adult" detail={`18+ · ${money(adultPrice, lang)}`} value={adults} onChange={setAdults} />
                <Counter name="Teen" detail={`13–17 · ${money(teenPrice, lang)}`} value={teens} onChange={setTeens} />
              </div>
              {teens > 0 && adults === 0 && <div className="warn">{t("Teens need at least one adult on the booking.")}</div>}
            </div>
            <div className="form-part">
              <div>
                <label className="label" htmlFor="phone">{t("Mobile number")}</label>
                <input id="phone" type="tel" placeholder="+966 5X XXX XXXX" autoComplete="tel" value={phone}
                  aria-invalid={phoneError} aria-describedby={phoneError ? "phone-error" : undefined}
                  onChange={(e) => { setPhone(e.target.value); setPhoneError(false); }} />
                {phoneError && <div className="warn" id="phone-error" role="alert">{t("Enter a valid mobile number with its country code.")}</div>}
              </div>
              {failed && (
                <div className="warn" role="alert">
                  {t(failed === "limited"
                    ? "Too many bookings were made with this number or connection. Please try again later"
                    : "Your booking wasn’t saved. Please try again")}{CONFIG.whatsapp && t(" or book on WhatsApp")}.
                </div>
              )}
              {payTest && <div className="warn">{t("Test payments only: no real money is taken. Please don’t use a real card.")}</div>}
              <div className="total">
                <div><div className="summary">{summary}</div><div className="display">{t("Total")} {money(total, lang)}</div></div>
                <button className="cta" disabled={!canBook || saving} onClick={confirm}>{t(saving ? "Saving…" : payOnline ? "Pay now" : "Confirm")}</button>
              </div>
              {CONFIG.whatsapp && canBook ? (
                <a className="whatsapp" target="_blank" rel="noopener noreferrer"
                  href={whatsappLink(CONFIG.whatsapp, { weekend: weekendText, guests: summary, total }, lang)}>{t("Book on WhatsApp")}</a>
              ) : (
                <button className="whatsapp" disabled>{t("Book on WhatsApp")}{!CONFIG.whatsapp && " [NUMBER]"}</button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
