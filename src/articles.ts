import { STORIES, type Story } from "./data";
import { ARTICLES_A } from "./articlesA";
import { ARTICLES_B } from "./articlesB";

/** A block of article body: a paragraph, a subhead, or a pull quote. */
export type Block = string | { h: string } | { q: string; by: string };

export interface Article {
  /** Three short key points shown in the box above the text. */
  points: [string, string, string];
  body: Block[];
  /** Photo caption. The credit line is added by the page. */
  caption: string;
  tags: string[];
}

export const ARTICLES: Record<number, Article> = { ...ARTICLES_A, ...ARTICLES_B };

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

/** Two-letter initials for an author avatar. */
export const initials = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .replace(/^(Dr|Col|Captain)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
