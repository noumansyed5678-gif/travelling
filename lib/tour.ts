/* ---------- Edit your tour details here ---------- */
export const CONFIG: {
  company: string;
  adultPrice: number | null;
  teenPrice: number | null;
  weekendsShown: number;
  whatsapp: string | null;
  maxPerType: number;
} = {
  company: "ExploreX",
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

/** Family ideas in neighbouring countries. These are not part of the AlUla tour. */
export const PLACES: { name: string; country: string; kind: PlaceKind; text: string }[] = [
  { name: "The Scientific Center", country: "Kuwait", kind: "sea", text: "A large aquarium and hands-on science exhibits on the Salmiya seafront." },
  { name: "Bahrain Fort", country: "Bahrain", kind: "history", text: "A UNESCO-listed fort by the sea with room to run around and a museum beside it." },
  { name: "Museum of Islamic Art", country: "Qatar", kind: "history", text: "Treasures from across the Islamic world, next to a waterfront park in Doha." },
  { name: "Yas Island", country: "UAE", kind: "fun", text: "Abu Dhabi’s theme park island, with Ferrari World, Yas Waterworld and SeaWorld." },
  { name: "Dubai Aquarium", country: "UAE", kind: "sea", text: "Sharks and rays inside The Dubai Mall, a short walk from the Burj Khalifa." },
  { name: "Mutrah, Muscat", country: "Oman", kind: "sea", text: "An old covered market and a harbour promenade for an easy evening walk." },
  { name: "Petra", country: "Jordan", kind: "history", text: "The Nabataean capital, carved by the same people who built Hegra’s tombs." },
  { name: "Wadi Rum", country: "Jordan", kind: "desert", text: "Red desert valleys with jeep rides, camp stays and star-filled nights." },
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

export const money = (n: number | null) =>
  n == null
    ? "[PRICE] KWD"
    : `${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 3 })} KWD`;

/** Total in KWD, or null until both prices are set. */
export const bookingTotal = (adults: number, teens: number) =>
  CONFIG.adultPrice == null || CONFIG.teenPrice == null
    ? null
    : adults * CONFIG.adultPrice + teens * CONFIG.teenPrice;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const DAY = 86_400_000;

const daysLabel = (friday: Date) => {
  const month = friday.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  return `${friday.getUTCDate()}–${friday.getUTCDate() + 1} ${month}`;
};

/** Turns a weekend's Friday, as YYYY-MM-DD, into "1–2 Jan 2027". */
export const weekendLabel = (id: string) => `${daysLabel(new Date(id))} ${id.slice(0, 4)}`;

/** Today's date in Saudi Arabia, as YYYY-MM-DD. */
export const todayInSaudi = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });

export type Weekend = { id: string; days: string; year: number };

/**
 * The first and last Friday–Saturday of each month that start after `today`.
 * Both days must fall inside the month.
 */
export function upcomingWeekends(today: string, count: number): Weekend[] {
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
      weekends.push({ id, days: daysLabel(friday), year: friday.getUTCFullYear() });
    }
  }
  return weekends;
}

/** A WhatsApp link that opens a chat with the booking already written out. */
export function whatsappLink(number: string, booking: { weekend: string; guests: string; total: number | null }) {
  const lines = [
    `Hello ${CONFIG.company}, I would like to book the AlUla Weekend Escape.`,
    `Weekend: ${booking.weekend}`,
    `Guests: ${booking.guests}`,
  ];
  if (booking.total != null) lines.push(`Total: ${money(booking.total)}`);
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** Accepts spaces, dashes and a leading +, with 8 to 15 digits. */
export const isPhone = (s: string) =>
  /^\+?[\d\s()-]+$/.test(s.trim()) && /^\d{8,15}$/.test(s.replace(/\D/g, ""));
