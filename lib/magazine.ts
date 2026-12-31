/* ---------- Edit your magazine here ----------
 * To use your own photo: put it in public/magazine, then change `image` to its name.
 * After changing any English text, change it in lib/arabic.ts too.
 * Wide photos look best (about 1600 x 1200). Describe the photo in `alt` for people who can't see it.
 */
export type MagazinePage = {
  image: string;
  alt: string;
  title: string;
  text: string;
  facts: { label: string; value: string }[];
  /** Who took the photo. Free photos usually need this; leave it out for your own. */
  credit?: { by: string; source: string; license: string; licenseUrl: string };
};

export const MAGAZINE: MagazinePage[] = [
  {
    image: "hegra.jpg",
    alt: "A tomb front with columns and steps carved into a single huge sandstone rock",
    title: "Hegra",
    text: "The Nabataeans, who also built Petra, cut these tombs straight into the rock about 2,000 years ago. Many still carry their carved doorways and steps.",
    facts: [
      { label: "Tombs", value: "111, of which 94 are decorated" },
      { label: "UNESCO", value: "World Heritage Site since 2008" },
      { label: "On our tour", value: "Saturday, 08:30" },
    ],
    credit: {
      by: "Richard Mortel",
      source: "https://commons.wikimedia.org/wiki/File:Qasr_al-Farid,_Hegra_(Madain_Salih),_1st_cent._CE,_Saudi_Arabia_(8).jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
  {
    image: "elephant-rock.jpg",
    alt: "A tall sandstone rock with an arch that makes it look like an elephant and its trunk",
    title: "Elephant Rock",
    text: "Wind and rain shaped this sandstone into an elephant with its trunk on the ground. It glows orange just before sunset, the best time for photos.",
    facts: [
      { label: "Height", value: "About 52 metres" },
      { label: "Arabic name", value: "Jabal AlFil" },
      { label: "On our tour", value: "Friday, 17:00" },
    ],
    credit: {
      by: "Richard Mortel",
      source: "https://commons.wikimedia.org/wiki/File:Elephant_Rock_2020.jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
  {
    image: "old-town.jpg",
    alt: "Rows of old mud-brick houses with cliffs behind them",
    title: "AlUla Old Town",
    text: "Walk through narrow lanes between mud-brick houses built close together for shade, then stop at the market for something to take home.",
    facts: [
      { label: "Once held", value: "About 900 houses and 400 shops" },
      { label: "Built from", value: "Mud brick and stone" },
      { label: "On our tour", value: "Friday, 15:00" },
    ],
    credit: {
      by: "Richard Mortel",
      source: "https://commons.wikimedia.org/wiki/File:Al-Ula_Old_Town_2021.jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
  {
    image: "stargazing.jpg",
    alt: "The Milky Way above dark rock towers in the desert",
    title: "Desert stars",
    text: "Far from city lights, the sky fills with stars. Look through a telescope and hear the stories people have told about them.",
    facts: [
      { label: "Nearby", value: "Saudi Arabia’s first Dark Sky Park, named in 2024" },
      { label: "Bring", value: "A warm layer" },
      { label: "On our tour", value: "Friday, 21:00" },
    ],
    credit: {
      by: "Saudi Press Agency",
      source: "https://commons.wikimedia.org/wiki/File:SHIMM_Astronomical_System_at_AlUla_Manara_Site_in_Northwestern_Saudi_Arabia_(2025).jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
  {
    image: "canyon.jpg",
    alt: "Red sandstone cliffs around a wide sandy valley near AlUla",
    title: "Canyon adventure",
    text: "Take the guided hike between high canyon walls, or clip in with an instructor and try the via ferrata, a climbing route with fixed cables.",
    facts: [
      { label: "Choose", value: "Hike or via ferrata" },
      { label: "Bring", value: "Closed shoes and a hat" },
      { label: "On our tour", value: "Saturday, 14:30" },
    ],
    credit: {
      by: "Richard Mortel",
      source: "https://commons.wikimedia.org/wiki/File:Landscape_at_al-Ula,_Saudi_Arabia_(3).jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
  {
    image: "maraya.jpg",
    alt: "A mirrored building in the desert reflecting the sky and cliffs",
    title: "Maraya",
    text: "Mirrors cover this concert hall, so it almost disappears into the desert. Its name means “mirror” in Arabic. It’s our last photo stop before home.",
    facts: [
      { label: "Mirrors", value: "9,740 square metres" },
      { label: "Record", value: "Guinness World Record for its mirrors" },
      { label: "On our tour", value: "Saturday, 17:00" },
    ],
    credit: {
      by: "Z thomas",
      source: "https://commons.wikimedia.org/wiki/File:Maraya_Concert_Hall_20260130_1.jpg",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    },
  },
];
