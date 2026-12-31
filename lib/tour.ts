import { translate, type Lang } from "./translate";

/* ---------- Edit your tour details here ----------
 * After changing any English text, change it in lib/arabic.ts too, or it will show in English to Arabic visitors.
 */
export const CONFIG: {
  company: string;
  adultPrice: number | null;
  teenPrice: number | null;
  weekendsShown: number;
  whatsapp: string | null;
  maxPerType: number;
} = {
  company: "EXPLORE X",
  adultPrice: 95, // SAMPLE, in KWD. Replace with your real price
  teenPrice: 70, // SAMPLE, in KWD. Replace with your real price
  weekendsShown: 6, // two per month, so 6 covers three months
  whatsapp: "96500000000", // DUMMY, cannot receive messages. Use your full number with country code, digits only
  maxPerType: 10,
};

export const HIGHLIGHTS = [
  { title: "Hegra Tombs", sub: "First UNESCO site in Saudi" },
  { title: "Elephant Rock", sub: "Golden-hour sunset" },
  { title: "Stargazing", sub: "Desert night with telescopes" },
  { title: "Canyon Adventure", sub: "Hike or via ferrata" },
];

export type PlaceKind = "history" | "fun" | "sea" | "desert";

/** Family ideas in Saudi Arabia. These are not part of the weekend tour. */
export const PLACES: { name: string; city: string; kind: PlaceKind; text: string }[] = [
  { name: "Six Flags Qiddiya City", city: "Riyadh", kind: "fun", text: "A big theme park with gentle rides for children and record-breaking coasters for teens." },
  { name: "Boulevard World", city: "Riyadh", kind: "fun", text: "Food, shows and streets styled after countries around the world. Open during Riyadh Season, in the cooler months." },
  { name: "Diriyah", city: "Riyadh", kind: "history", text: "The mud-brick city where the Saudi state began, a UNESCO site, with restaurants beside it at Bujairi Terrace." },
  { name: "Fakieh Aquarium", city: "Jeddah", kind: "sea", text: "Sharks, rays and bright Red Sea fish, plus a dolphin and sea lion show." },
  { name: "teamLab Borderless", city: "Jeddah", kind: "fun", text: "Rooms of moving light and colour that children can walk through and touch, beside historic Jeddah." },
  { name: "Ithra Children’s Museum", city: "Dhahran", kind: "fun", text: "Hands-on exhibits and workshops made for children up to 12 and their parents." },
  { name: "Al Hada Cable Car", city: "Taif", kind: "desert", text: "A long ride over the mountains, down to a family park at the bottom." },
  { name: "Al-Ahsa Oasis", city: "Al-Ahsa", kind: "desert", text: "A UNESCO-listed oasis with millions of palm trees and the cool caves of Al Qarah Mountain." },
];

type Item = { time: string; title: string; text: string; teen?: boolean };
type Day = { tab: string; subtitle: string; items: Item[] };

export const DAYS: Day[] = [
  {
    tab: "Fri · Day 1",
    subtitle: "Old Town & desert night",
    items: [
      { time: "12:00", title: "Arrive & check in", text: "Airport pick-up, welcome drinks and lunch." },
      { time: "15:00", title: "AlUla Old Town", text: "Mud-brick lanes and markets with your guide." },
      { time: "17:00", title: "Elephant Rock sunset", text: "Golden-hour photos at the sandstone arch.", teen: true },
      { time: "19:30", title: "Desert dinner", text: "Traditional Saudi dinner by the fire." },
      { time: "21:00", title: "Stargazing", text: "Telescopes and sky stories in the desert.", teen: true },
    ],
  },
  {
    tab: "Sat · Day 2",
    subtitle: "Ancient Hegra & canyons",
    items: [
      { time: "07:30", title: "Breakfast", text: "An early start before the heat." },
      { time: "08:30", title: "Hegra (Mada’in Salih)", text: "Nabataean tombs, a UNESCO World Heritage site." },
      { time: "12:30", title: "Lunch & rest", text: "Cool down and recharge." },
      { time: "14:30", title: "Canyon adventure", text: "Guided hike or via ferrata with an instructor.", teen: true },
      { time: "17:00", title: "Maraya & farewell", text: "Photo stop at the mirrored building, then home." },
    ],
  },
];

export const money = (n: number | null, lang: Lang = "en") => {
  const amount = n == null ? "[PRICE]" : n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 3 });
  return lang === "ar" ? `${amount}\u00a0د.ك` : `${amount} KWD`; // the Arabic one never splits across lines
};

/** Total in KWD, or null until both prices are set. */
export const bookingTotal = (adults: number, teens: number) =>
  CONFIG.adultPrice == null || CONFIG.teenPrice == null
    ? null
    : adults * CONFIG.adultPrice + teens * CONFIG.teenPrice;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Arabic has its own form for one, for two, for 3 to 10, and for other numbers. */
const pluralArabic = (n: number, [one, two, few, many]: string[]) =>
  n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;

/** For example "2 adults, 1 teen". */
export const guestsLabel = (adults: number, teens: number, lang: Lang = "en") =>
  lang === "ar"
    ? [
        pluralArabic(adults, ["بالغ واحد", "بالغان", "بالغين", "بالغًا"]),
        ...(teens ? [pluralArabic(teens, ["مراهق واحد", "مراهقان", "مراهقين", "مراهقًا"])] : []),
      ].join("، ")
    : `${plural(adults, "adult")}, ${plural(teens, "teen")}`;

const DAY = 86_400_000;

const daysLabel = (friday: Date, lang: Lang) => {
  const month = lang === "ar"
    ? friday.toLocaleDateString("ar-u-ca-gregory-nu-latn", { month: "long", timeZone: "UTC" })
    : friday.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  return `${friday.getUTCDate()}–${friday.getUTCDate() + 1} ${month}`;
};

/** Turns a weekend's Friday, as YYYY-MM-DD, into "1–2 Jan 2027". */
export const weekendLabel = (id: string, lang: Lang = "en") => `${daysLabel(new Date(id), lang)} ${id.slice(0, 4)}`;

/** Today's date in Saudi Arabia, as YYYY-MM-DD. */
export const todayInSaudi = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });

export type Weekend = { id: string; days: string; year: number };

/**
 * The first and last Friday–Saturday of each month that start after `today`.
 * Both days must fall inside the month.
 */
export function upcomingWeekends(today: string, count: number, lang: Lang = "en"): Weekend[] {
  const [year, month] = today.split("-").map(Number);
  const weekends: Weekend[] = [];
  for (let m = month - 1; weekends.length < count; m++) {
    const first = new Date(Date.UTC(year, m, 1));
    const last = new Date(Date.UTC(year, m + 1, 0));
    const firstFriday = new Date(first.getTime() + ((5 - first.getUTCDay() + 7) % 7) * DAY);
    const lastFriday = new Date(last.getTime() - (((last.getUTCDay() - 6 + 7) % 7) + 1) * DAY);
    for (const friday of [firstFriday, lastFriday]) {
      const id = friday.toISOString().slice(0, 10);
      if (id <= today || weekends.length === count) continue;
      weekends.push({ id, days: daysLabel(friday, lang), year: friday.getUTCFullYear() });
    }
  }
  return weekends;
}

/** A WhatsApp link that opens a chat with the booking already written out. */
export function whatsappLink(number: string, booking: { weekend: string; guests: string; total: number | null }, lang: Lang = "en") {
  const lines = [
    translate(lang, "Hello {company}, I would like to book the Weekend Escape.", { company: CONFIG.company }),
    translate(lang, "Weekend: {weekend}", { weekend: booking.weekend }),
    translate(lang, "Guests: {guests}", { guests: booking.guests }),
  ];
  if (booking.total != null) lines.push(translate(lang, "Total: {total}", { total: money(booking.total, lang) }));
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** Accepts spaces, dashes and a leading +, with 8 to 15 digits. */
export const isPhone = (s: string) =>
  /^\+?[\d\s()-]+$/.test(s.trim()) && /^\d{8,15}$/.test(s.replace(/\D/g, ""));
