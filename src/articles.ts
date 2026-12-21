import { STORIES, type Story } from "./data";
import { ARTICLES_A } from "./articlesA";
import { ARTICLES_B } from "./articlesB";
import { MORE_A } from "./articlesMoreA";
import { MORE_B } from "./articlesMoreB";
import { MORE_C } from "./articlesMoreC";

/**
 * A block of article body: a paragraph, a subhead, a pull quote, or a photo.
 * A photo block holds either a photo id (a Pexels id, shown through photo()) or a full https address.
 */
export type Block = string | { h: string } | { q: string; by: string } | { img: number | string; alt: string };

/** The name shown as the author of every article. We publish all articles ourselves. */
export const PUBLISHER = "True Premise";

export interface Article {
  /** Short key points shown in the box above the text (three for the sample articles). */
  points: string[];
  body: Block[];
  /** Photo caption. The credit line is added by the page. */
  caption: string;
  /** Photo credit. The sample articles leave it out and use PHOTO_CREDIT. */
  credit?: string;
  tags: string[];
}

const MORE: Record<number, Block[]> = { ...MORE_A, ...MORE_B, ...MORE_C };
const isHead = (b: Block) => typeof b === "object" && "h" in b;

/** Photos from other stories of the same topic, used inside long sample articles. */
function photoPool(id: number): number[] {
  const me = STORIES.find((s) => s.id === id);
  if (!me) return [];
  const score = (s: Story) => (s.cat === me.cat ? 2 : 0) + (s.region === me.region ? 1 : 0);
  const seen = new Set<number>([me.img]);
  const out: number[] = [];
  for (const s of [...STORIES].filter((x) => x.id !== id && x.img > 0).sort((a, b) => score(b) - score(a) || a.id - b.id)) {
    if (!seen.has(s.img)) {
      seen.add(s.img);
      out.push(s.img);
    }
  }
  return out.slice(0, 8);
}

/** Puts a photo after the first paragraph under every second subhead (2nd, 4th, 6th). */
function withPhotos(id: number, body: Block[]): Block[] {
  const pool = photoPool(id);
  if (pool.length === 0) return body;
  const out: Block[] = [];
  let heads = 0;
  let want = false;
  let used = 0;
  for (const b of body) {
    out.push(b);
    if (isHead(b)) {
      heads += 1;
      want = heads % 2 === 0;
    } else if (want && typeof b === "string") {
      out.push({ img: pool[(used + id) % pool.length], alt: "" });
      used += 1;
      want = false;
    }
  }
  return out;
}

/**
 * Makes a sample article full length: the extra sections go in before the closing section
 * (the last subhead), then photos are placed through the text.
 */
function lengthen(id: number, a: Article): Article {
  const extra = MORE[id];
  if (!extra) return a;
  const body = [...a.body];
  let at = body.length;
  body.forEach((b, i) => {
    if (isHead(b)) at = i;
  });
  body.splice(at, 0, ...extra);
  return { ...a, body: withPhotos(id, body) };
}

const SHORT: Record<number, Article> = { ...ARTICLES_A, ...ARTICLES_B };

/** Sample articles. Articles from the publishing API are added here at run time (see apiArticles.ts). */
export const ARTICLES: Record<number, Article> = Object.fromEntries(
  Object.entries(SHORT).map(([id, a]) => [id, lengthen(Number(id), a)]),
);

export const PHOTO_CREDIT = "Pexels";

export interface Bio {
  role: string;
  text: string;
}

export const BIOS: Record<string, Bio> = {
  "Elena Marchetti": {
    role: "Senior Europe Correspondent",
    text: "Elena covers European politics, elections and trade from Rome and Brussels. She has reported on parliaments and coalition talks for more than twelve years.",
  },
  "Arjun Mehta": {
    role: "South Asia Correspondent",
    text: "Arjun reports on floods, climate and the people who live with them across South Asia. He is based in New Delhi and travels to affected districts often.",
  },
  "Daniel Okafor": {
    role: "Markets and Economy Editor",
    text: "Daniel leads True Premise coverage of markets, jobs and central banks. He writes from New York and explains big money stories in plain words.",
  },
  "Mei Lin Tan": {
    role: "Technology Correspondent",
    text: "Mei Lin covers chips, AI hardware and the supply chains behind them. She is based in Singapore and reports across Asia.",
  },
  "Captain (ret.) Hugh Lawson": {
    role: "Defence Contributor",
    text: "Hugh served 28 years in the navy before turning to writing. He explains naval strategy, shipping lanes and maritime security.",
  },
  "Priya Raman": {
    role: "Science Correspondent",
    text: "Priya reports on space flight, astronomy and new engineering. She is based in Houston and has covered more than forty launches.",
  },
  "Dr. Amara Nwosu": {
    role: "Health Correspondent",
    text: "Amara is a medical doctor turned reporter. She covers vaccines, infectious disease and public health systems in Africa and beyond.",
  },
  "Sofia Lindqvist": {
    role: "Economics Reporter",
    text: "Sofia follows inflation, interest rates and the European economy from Stockholm and Frankfurt.",
  },
  "Clara Whitfield": {
    role: "Arts and Culture Editor",
    text: "Clara edits the culture desk. She writes about museums, exhibitions and the way art is made and shown today.",
  },
  "Tomás Herrera": {
    role: "Society and Work Reporter",
    text: "Tomás writes about education, jobs and how younger generations live. He is based in Madrid.",
  },
  "Nguyen Thi Hoa": {
    role: "Southeast Asia Security Reporter",
    text: "Hoa covers protests, policing and public order across Southeast Asia. She reports from Hanoi.",
  },
  "Wanjiru Kamau": {
    role: "East Africa Correspondent",
    text: "Wanjiru reports on trade, technology and politics in East Africa. She is based in Nairobi.",
  },
  "Layla Haddad": {
    role: "Middle East Correspondent",
    text: "Layla covers business, transport and regional affairs across the Gulf. She is based in Dubai.",
  },
  "Jack Moreton": {
    role: "Oceania Correspondent",
    text: "Jack reports on energy, climate and island nations across the Pacific. He is based in Sydney.",
  },
  "Hiroshi Tanabe": {
    role: "Trade and Logistics Reporter",
    text: "Hiroshi follows ports, shipping and global supply chains from Tokyo.",
  },
  "Rachel Goldberg": {
    role: "Technology Policy Reporter",
    text: "Rachel covers regulation, copyright and the law around new technology. She is based in Washington.",
  },
  "Jonas Bergmann": {
    role: "Technology and Cyber Reporter",
    text: "Jonas writes about cyber security, consumer tech and European digital rules from Berlin.",
  },
  "Dr. Marcus Reid": {
    role: "Public Health Reporter",
    text: "Marcus is a physician and reporter. He covers hospitals, seasonal illness and health policy in the Americas.",
  },
  "Hannah Clarke": {
    role: "Health Policy Reporter",
    text: "Hannah covers hospitals, staffing and public health funding from London.",
  },
  "Col. (ret.) Alan Brooks": {
    role: "Defence Contributor",
    text: "Alan is a retired army colonel. He writes about military equipment, procurement and readiness.",
  },
  "Eleanor Voss": {
    role: "Politics Reporter",
    text: "Eleanor covers protests, parliament and public opinion. She reports from London.",
  },
  "Michael Brandt": {
    role: "Washington and UN Reporter",
    text: "Michael covers the US Congress, campaign rules and the United Nations.",
  },
  "Ji-woo Park": {
    role: "Culture Reporter",
    text: "Ji-woo writes about art, film and design across East Asia from Seoul.",
  },
  "Sarah Whitmore": {
    role: "Cities Reporter",
    text: "Sarah writes about city life, public space and urban design from New York.",
  },
  "Marco Ilves": {
    role: "Sports Reporter",
    text: "Marco covers football and major tournaments across Europe from Helsinki.",
  },
};

export const bioFor = (name: string): Bio =>
  BIOS[name] ?? { role: "True Premise Reporter", text: "Reports for True Premise International News." };

/** Related stories: same category first, then same region, then the newest left. */
export function relatedTo(story: Story, count = 3): Story[] {
  const others = STORIES.filter((s) => s.id !== story.id);
  const score = (s: Story) => (s.cat === story.cat ? 2 : 0) + (s.region === story.region ? 1 : 0);
  return [...others].sort((a, b) => score(b) - score(a) || a.mins - b.mins).slice(0, count);
}

/** The story that comes right after this one in the newest-first list. */
export function nextAfter(story: Story): Story {
  const list = [...STORIES].sort((a, b) => a.mins - b.mins);
  const i = list.findIndex((s) => s.id === story.id);
  return list[(i + 1) % list.length];
}

export { initials } from "./utils/initials";
