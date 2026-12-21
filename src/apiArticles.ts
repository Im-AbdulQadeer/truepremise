import { useSyncExternalStore } from "react";
import type { Article, Block } from "./articles";
import { CATEGORIES, REGIONS, REGION_META, STORIES, newestFirst, registerPhoto, type Category, type Region, type Story } from "./data";
import type { LiveData, LiveUpdate } from "./liveblog";
import { articlePath, reindexRoutes } from "./router";

/**
 * Articles from the publishing API (Cloudflare Pages Functions, stored in KV).
 *
 * The site always starts with its sample articles. When the API answers with articles, they are
 * added to the same lists (STORIES, ARTICLES, authors, search), so they show up on the homepage,
 * category pages, region pages, search, author pages, Latest Top 5 and the breaking ticker, newest first.
 * If the API is empty, slow or unreachable, nothing is added and the site works exactly as before.
 * The last good answer is kept in the browser only to paint the first frame. The site asks the API again
 * on every page load (never from the browser cache) and every 20 seconds, so a new article shows up at once.
 */

/** One article as the API sends it. */
export interface ApiArticle {
  slug: string;
  headline: string;
  subhead: string;
  category: Category;
  region: Region;
  author: string;
  publishedAt: string;
  updatedAt: string;
  image: string;
  imageCaption: string;
  imageCredit: string;
  keyPoints: string[];
  body: string[];
  tags: string[];
  breaking: boolean;
  live: boolean;
}

const API_URL = "/api/articles";
const CACHE_KEY = "tp-api-articles-v1";
const REFRESH_MS = 20_000;
/** A tab that comes back into view asks again when its last answer is older than this. */
const RESUME_MS = 5_000;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Texts of the API articles, by story id. Kept here, and not in articles.ts, so the homepage
 * does not load the text of the sample articles (see ArticlePage and seo.ts, which read both).
 */
export const API_ARTICLES: Record<number, Article> = {};

/** Modules that keep their own list built from STORIES (authors, search) register here to be refreshed. */
const changeHooks = new Set<() => void>();
export const onApiChange = (fn: () => void) => {
  changeHooks.add(fn);
};

/** The sample stories, before anything from the API is added. */
const SAMPLE_STORIES: Story[] = [...STORIES];

/* ---------- Reading what the API sends (never trusted blindly) ---------- */
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : []);
const pickOf = <T extends string>(v: unknown, list: readonly T[]): T | null => {
  const k = str(v).toLowerCase();
  return list.find((x) => x.toLowerCase() === k) ?? null;
};

export function sanitizeArticle(raw: unknown): ApiArticle | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const slug = str(r.slug);
  const headline = str(r.headline);
  const category = pickOf(r.category, CATEGORIES);
  const region = pickOf(r.region, REGIONS);
  const author = str(r.author);
  const body = strings(r.body);
  if (!SLUG_RE.test(slug) || !headline || !category || !region || !author || body.length === 0) return null;
  const published = Number.isNaN(Date.parse(str(r.publishedAt))) ? new Date().toISOString() : new Date(str(r.publishedAt)).toISOString();
  const updated = Number.isNaN(Date.parse(str(r.updatedAt))) ? published : new Date(str(r.updatedAt)).toISOString();
  const image = str(r.image);
  return {
    slug,
    headline,
    subhead: str(r.subhead) || body[0],
    category,
    region,
    author,
    publishedAt: published,
    updatedAt: updated < published ? published : updated,
    image: image.startsWith("https://") ? image : "",
    imageCaption: str(r.imageCaption),
    imageCredit: str(r.imageCredit),
    keyPoints: strings(r.keyPoints),
    body,
    tags: strings(r.tags),
    breaking: r.breaking === true,
    live: r.live === true,
  };
}

/* ---------- Turning API articles into the site's own story format ---------- */
function stableId(slug: string, taken: Set<number>): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) h = Math.imul(h ^ slug.charCodeAt(i), 16777619) >>> 0;
  let id = 1_000_000 + (h % 900_000_000);
  while (taken.has(id)) id++;
  taken.add(id);
  return id;
}

const minsSince = (iso: string) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000));

function toStory(a: ApiArticle, id: number): Story {
  const words = a.body.join(" ").split(/\s+/).filter(Boolean).length;
  let img = REGION_META[a.region].img;
  if (a.image) {
    img = -id;
    registerPhoto(img, a.image);
  }
  return {
    id,
    title: a.headline,
    dek: a.subhead,
    cat: a.category,
    region: a.region,
    img,
    mins: minsSince(a.publishedAt),
    author: a.author,
    read: Math.max(1, Math.ceil(words / 200)),
    api: true,
    slug: a.slug,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    breaking: a.breaking,
    live: a.live,
  };
}

/** A body paragraph that starts with "## " becomes a subhead. */
const IMG_LINE = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/;
/** A body paragraph written as ![description](https://address) becomes a photo inside the article. */
const toBlock = (p: string): Block => {
  const img = IMG_LINE.exec(p);
  if (img) return { img: img[2], alt: img[1].trim() };
  return p.startsWith("## ") && p.length > 3 ? { h: p.slice(3).trim() } : p;
};

function toArticle(a: ApiArticle): Article {
  return {
    points: a.keyPoints,
    body: a.body.map(toBlock),
    caption: a.imageCaption || a.headline,
    // With no photo of its own the story shows a stock region photo, which keeps its credit.
    credit: a.image ? a.imageCredit : undefined,
    tags: a.tags.length > 0 ? a.tags : [a.category, a.region],
  };
}

/* ---------- Store ---------- */
let signature = "";
let apiIds = new Set<number>();
const byStoryId = new Map<number, ApiArticle>();

interface Snapshot {
  version: number;
  /** True once the first request to the API has finished (answered or failed). */
  settled: boolean;
}
let snapshot: Snapshot = { version: 0, settled: false };
const listeners = new Set<() => void>();
const emit = (next: Snapshot) => {
  snapshot = next;
  listeners.forEach((l) => l());
};

/** Puts the articles into the site's lists. Returns false when nothing changed. */
export function applyApiArticles(list: ApiArticle[]): boolean {
  const sig = JSON.stringify(list.map((a) => [a.slug, a.publishedAt, a.updatedAt, a.breaking, a.live]));
  if (sig === signature) return false;
  signature = sig;

  for (const id of apiIds) delete API_ARTICLES[id];
  byStoryId.clear();
  apiIds = new Set();

  const taken = new Set<number>(SAMPLE_STORIES.map((s) => s.id));
  const stories: Story[] = [];
  for (const a of [...list].sort((x, y) => (x.slug < y.slug ? -1 : 1))) {
    const story = toStory(a, stableId(a.slug, taken));
    apiIds.add(story.id);
    byStoryId.set(story.id, a);
    API_ARTICLES[story.id] = toArticle(a);
    stories.push(story);
  }
  stories.sort(newestFirst);
  STORIES.splice(0, STORIES.length, ...SAMPLE_STORIES, ...stories);

  changeHooks.forEach((fn) => fn());
  reindexRoutes();
  emit({ ...snapshot, version: snapshot.version + 1 });
  return true;
}

/* ---------- Breaking ticker and live blog ---------- */
/** Breaking articles from the API, newest first. Each one opens its own article. */
export function apiBreaking(): { text: string; href: string }[] {
  return STORIES.filter((s) => s.api && s.breaking)
    .sort(newestFirst)
    .slice(0, 6)
    .map((s) => ({ text: s.title, href: articlePath(s) }));
}

const FIRST_SENTENCE = /^(.{20,110}?[.!?])(\s+|$)/;

/**
 * One body paragraph of a live article becomes one live update. Write "Tag | Heading | Text" or
 * "Heading | Text" to control the parts. A plain paragraph uses its first sentence as the heading.
 */
function toUpdate(paragraph: string, id: number, mins: number, author: string): LiveUpdate {
  const p = paragraph.replace(/^##\s+/, "");
  const parts = p.split("|").map((x) => x.trim());
  if (parts.length >= 3 && parts[0] && parts[1] && parts[2]) {
    return { id, mins, tag: parts[0], heading: parts[1], text: parts.slice(2).join(" | "), author };
  }
  if (parts.length === 2 && parts[0] && parts[1]) return { id, mins, tag: "Update", heading: parts[0], text: parts[1], author };
  const m = FIRST_SENTENCE.exec(p);
  if (m && p.length > m[1].length + 1) return { id, mins, tag: "Update", heading: m[1].replace(/[.]$/, ""), text: p.slice(m[0].length).trim(), author };
  return { id, mins, tag: "Update", heading: p.length > 140 ? `${p.slice(0, 137).replace(/\s+\S*$/, "")}...` : p, text: p.length > 140 ? p : "", author };
}

/**
 * The live blog page data for a live article. The first paragraph is the newest update and the last
 * one is the oldest. Their times are spread between "publishedAt" and "updatedAt".
 */
export function liveDataFor(story: Story): LiveData | null {
  const a = byStoryId.get(story.id);
  if (!a || !a.live) return null;
  const newest = Date.parse(a.updatedAt);
  const oldest = Date.parse(a.publishedAt);
  const n = a.body.length;
  const now = Date.now();
  const updates = a.body.map((p, i) => {
    const at = n === 1 ? newest : newest - ((newest - oldest) * i) / (n - 1);
    return toUpdate(p, n - i, Math.max(0, Math.round((now - at) / 60_000)), a.author);
  });
  return {
    storyId: story.id,
    headline: a.headline,
    summary: a.subhead,
    points: a.keyPoints.length > 0 ? a.keyPoints : [a.subhead],
    updates,
  };
}

/* ---------- Loading ---------- */
function readCache(): ApiArticle[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const data: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data.map(sanitizeArticle).filter((a): a is ApiArticle => a !== null) : [];
  } catch {
    return [];
  }
}

function writeCache(list: ApiArticle[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    /* storage can be full or blocked: the site still works */
  }
}

/** Asks the API for the newest articles. Returns null when it cannot be reached or answers with something else. */
async function fetchList(): Promise<ApiArticle[] | null> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`${API_URL}?_=${Date.now()}`, { signal: ctrl.signal, cache: "no-store", headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    const items = Array.isArray(data) ? data : (data as { articles?: unknown } | null)?.articles;
    if (!Array.isArray(items)) return null;
    return items.map(sanitizeArticle).filter((a): a is ApiArticle => a !== null);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

let started = false;

/** Call once, before the first render. Shows the saved articles at once, then refreshes them. */
export function startApiArticles() {
  if (started || typeof window === "undefined") return;
  started = true;
  const cached = readCache();
  if (cached.length > 0) applyApiArticles(cached);

  let last = 0;
  const refresh = async () => {
    last = Date.now();
    const list = await fetchList();
    if (list) {
      applyApiArticles(list);
      writeCache(list);
    }
    if (!snapshot.settled) emit({ ...snapshot, settled: true });
  };
  void refresh();
  window.setInterval(() => {
    if (document.visibilityState === "visible") void refresh();
  }, REFRESH_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && Date.now() - last > RESUME_MS) void refresh();
  });
}

/** Re-renders a component when API articles arrive or change. */
export function useApiState(): Snapshot {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => snapshot,
    () => snapshot,
  );
}
