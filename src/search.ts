import { onApiChange } from "./apiArticles";
import { AUTHORS, type Author } from "./authors";
import { CATEGORIES, REGIONS, STORIES, newestFirst, type Category, type Region, type Story } from "./data";

/**
 * Search over the stories. A story matches when EVERY word typed is found in its headline,
 * category, region, author name or summary. Headline and author matches rank first, then
 * category and region, then the summary. Capitals and accents do not matter ("tomas" finds Tomás).
 */
const fold = (t: string) =>
  t
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const searchTerms = (q: string): string[] => fold(q).split(/[^a-z0-9]+/).filter(Boolean).slice(0, 8);

interface Indexed {
  story: Story;
  title: string;
  author: string;
  place: string;
  dek: string;
}

let INDEX: Indexed[] | null = null;

/** When STORIES changes (API articles arrive), the next search reads the new list. */
onApiChange(() => {
  INDEX = null;
});

function currentIndex(): Indexed[] {
  INDEX ??= STORIES.map((story) => ({
    story,
    title: fold(story.title),
    author: fold(story.author),
    place: fold(`${story.cat} ${story.region}`),
    dek: fold(story.dek),
  }));
  return INDEX;
}

/** Stories that match, best match first, newest first on a tie. */
export function searchStories(q: string): Story[] {
  const terms = searchTerms(q);
  if (terms.length === 0) return [];
  const hits: { story: Story; score: number }[] = [];
  for (const row of currentIndex()) {
    let score = 0;
    let all = true;
    for (const t of terms) {
      let best = 0;
      if (row.title.includes(t)) best = row.title.startsWith(t) || row.title.includes(` ${t}`) ? 12 : 8;
      if (row.author.includes(t)) best = Math.max(best, 10);
      if (row.place.includes(t)) best = Math.max(best, 9);
      if (row.dek.includes(t)) best = Math.max(best, 3);
      if (best === 0) {
        all = false;
        break;
      }
      score += best;
    }
    if (all) hits.push({ story: row.story, score });
  }
  return hits.sort((a, b) => b.score - a.score || newestFirst(a.story, b.story)).map((h) => h.story);
}

export interface Suggestions {
  authors: Author[];
  categories: Category[];
  regions: Region[];
}

/** Reporters, topics and regions whose name matches what was typed. */
export function searchSuggestions(q: string): Suggestions {
  const terms = searchTerms(q);
  if (terms.length === 0) return { authors: [], categories: [], regions: [] };
  const hit = (name: string) => {
    const f = fold(name);
    return terms.every((t) => f.includes(t));
  };
  return {
    authors: AUTHORS.filter((a) => hit(a.name)).slice(0, 4),
    categories: CATEGORIES.filter(hit),
    regions: REGIONS.filter(hit),
  };
}

/** Splits text so the typed words can be highlighted. Works on the original text, capitals kept. */
export function highlightParts(text: string, q: string): { text: string; hit: boolean }[] {
  const words = q
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .slice(0, 8)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return [{ text, hit: false }];
  const re = new RegExp(`(${words.join("|")})`, "gi");
  return text
    .split(re)
    .filter((p) => p !== "")
    .map((p, i) => ({ text: p, hit: i % 2 === 1 }));
}
