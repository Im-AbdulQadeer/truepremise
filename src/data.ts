export const CATEGORIES = [
  "World",
  "Politics",
  "Business",
  "Economy",
  "Technology",
  "Science",
  "Health",
  "Environment",
  "Security",
  "Defence",
  "Society",
  "Culture",
  "Sports",
  "Others",
] as const;

export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Middle East", "Oceania"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Region = (typeof REGIONS)[number];

export interface Story {
  id: number;
  title: string;
  dek: string;
  cat: Category;
  region: Region;
  img: number;
  mins: number; // minutes ago
  author: string;
  read: number;
  views?: number;
  /** True on every article, because they all come from the publishing API (see apiArticles.ts). */
  api?: boolean;
  slug?: string;
  publishedAt?: string;
  updatedAt?: string;
  breaking?: boolean;
  live?: boolean;
}

/** Photos of API articles: a full image address kept under a negative number, so story.img stays a number. */
const CUSTOM_PHOTOS = new Map<number, string>();
export const registerPhoto = (id: number, url: string) => CUSTOM_PHOTOS.set(id, url);

/** Build an optimised, cropped photo URL. */
export const photo = (id: number, w = 800, h = 520) =>
  CUSTOM_PHOTOS.get(id) ??
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

export const timeAgo = (mins: number) => {
  if (mins < 60) return `${mins} min ago`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

/**
 * Every story on the site. It starts empty and is filled only with articles published through the
 * publishing API (see apiArticles.ts). There are no built-in or sample stories.
 */
export const STORIES: Story[] = [];

export const byId = (id: number) => STORIES.find((s) => s.id === id)!;

/** When a story went out, in milliseconds. Articles from the publishing API carry the exact time. */
const publishedMs = (s: Story) => (s.publishedAt ? Date.parse(s.publishedAt) : Number.NaN);

/**
 * Sort order for "newest first" everywhere: newest by exact publish time first. Use it as
 * `stories.sort(newestFirst)`.
 */
export const newestFirst = (a: Story, b: Story): number => {
  if (!!a.api !== !!b.api) return a.api ? -1 : 1;
  if (a.api && b.api) {
    const x = publishedMs(a);
    const y = publishedMs(b);
    if (!Number.isNaN(x) && !Number.isNaN(y) && x !== y) return y - x;
    if (a.mins !== b.mins) return a.mins - b.mins;
    return (a.slug ?? "") < (b.slug ?? "") ? -1 : 1;
  }
  return a.mins - b.mins;
};
export const inCat = (...cats: Category[]) => STORIES.filter((s) => cats.includes(s.cat));

export const REGION_META: Record<Region, { img: number; blurb: string; count?: number }> = {
  Africa: { img: 36202135, blurb: "Trade, technology and change across 54 nations" },
  Americas: { img: 38048122, blurb: "From Washington to São Paulo" },
  Asia: { img: 31048512, blurb: "Home to many of the world's biggest economies" },
  Europe: { img: 21358217, blurb: "Politics, power and the single market" },
  "Middle East": { img: 30554306, blurb: "Energy, diplomacy and security" },
  Oceania: { img: 33378301, blurb: "Pacific voices and rising seas" },
};

export const MARKETS = [
  { sym: "S&P 500", val: "5,284.31", chg: -1.24, pts: [8, 9, 9.5, 9, 8.6, 8.8, 7.4, 6.2, 5.6, 4.8] },
  { sym: "FTSE 100", val: "8,174.90", chg: -0.62, pts: [7, 7.4, 7.2, 7.6, 7.1, 6.6, 6.9, 6.1, 5.7, 5.4] },
  { sym: "NIKKEI 225", val: "38,902.15", chg: 0.38, pts: [3, 3.5, 3.2, 4, 4.4, 4.1, 5, 5.3, 5.1, 6] },
  { sym: "BRENT", val: "$84.12", chg: 1.07, pts: [3, 3.4, 4.2, 3.8, 4.6, 5.4, 5, 6.2, 6.6, 7] },
  { sym: "GOLD", val: "$2,418", chg: 0.52, pts: [2, 2.6, 3.4, 3, 3.8, 4.3, 4.1, 5, 5.2, 5.8] },
  { sym: "EUR/USD", val: "1.0842", chg: -0.18, pts: [6, 5.8, 6.2, 5.9, 5.5, 5.7, 5.2, 5.4, 5, 4.9] },
  { sym: "BTC", val: "$67,420", chg: 2.31, pts: [2, 2.8, 2.4, 3.4, 4.2, 3.9, 5.2, 5.8, 6.6, 7.4] },
];

export const FOOTER_LINKS = ["About", "Contact", "Privacy", "Terms", "Corrections", "Advertise"];
