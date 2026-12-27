/* ---------- Edit your tour details here ---------- */
export const CONFIG: {
  company: string;
  adultPrice: number | null;
  teenPrice: number | null;
  dates: string[];
  maxPerType: number;
} = {
  company: "[YOUR TOUR COMPANY]",
  adultPrice: null, // e.g. 1500 (SAR). Leave null to show [PRICE]
  teenPrice: null, // e.g. 1100 (SAR)
  dates: ["[DATE 1]", "[DATE 2]", "[DATE 3]"],
  maxPerType: 10,
};

export const HIGHLIGHTS = [
  { title: "Hegra Tombs", sub: "First UNESCO site in Saudi" },
  { title: "Elephant Rock", sub: "Golden-hour sunset" },
  { title: "Stargazing", sub: "Desert night with telescopes" },
  { title: "Canyon Adventure", sub: "Hike or via ferrata" },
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
  n == null ? "[PRICE] SAR" : `${n.toLocaleString("en-US")} SAR`;
