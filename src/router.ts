import { useEffect, useState } from "react";
import { CATEGORIES, REGIONS, STORIES, type Category, type Region, type Story } from "./data";

/**
 * Small History API router. Every page has a clean, readable URL:
 *
 *   /                          home
 *   /politics/article-name     article page
 *   /category/technology       category page
 *   /region/middle-east        region page
 *   /about, /contact, /privacy, /terms, /corrections, /advertise     trust pages
 *   /author/elena-marchetti    author page (every reporter has one)
 *   /search?q=word             search results page
 *   /live                      live blog page
 *
 * Any other address is a 404 page. Old hash links (#/article/12, #/category/world) are
 * still understood and are rewritten to the clean URL, so links shared earlier keep working.
 */
export const TRUST_SLUGS = ["about", "contact", "privacy", "terms", "corrections", "advertise"] as const;
export type TrustSlug = (typeof TRUST_SLUGS)[number];

export type Route =
  | { name: "home" }
  | { name: "live" }
  | { name: "search"; /** The text to search for. Can be empty. */ q: string }
  | { name: "author"; /** The full name of the author, as written in the stories. */ value: string }
  | { name: "article"; id: number }
  | { name: "category"; value: Category }
  | { name: "region"; value: Region }
  | { name: "page"; value: TrustSlug }
  | { name: "notfound" };

export const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

/* ---------- Article slugs: readable words taken from the headline ---------- */
const MAX_SLUG = 64;
const STOP = new Set(["a", "an", "the", "to", "of", "as", "in", "on", "for", "and", "or", "with", "at", "by", "is", "are", "after", "from"]);

function headlineSlug(title: string): string {
  const words = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  let out = "";
  for (const w of words) {
    const next = out ? `${out}-${w}` : w;
    if (next.length > MAX_SLUG && out) break;
    out = next;
  }
  // Do not end on a small joining word such as "to" or "as".
  const parts = out.split("-");
  while (parts.length > 3 && STOP.has(parts[parts.length - 1])) parts.pop();
  return parts.join("-");
}

/* ---------- Author slugs: /author/elena-marchetti ---------- */
export const authorSlug = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const AUTHOR_BY_SLUG = new Map<string, string>();
const SLUG_BY_ID = new Map<number, string>();
const STORY_BY_PATH = new Map<string, Story>();
/** Articles from the publishing API, found by slug alone, so an address keeps working if the topic changes. */
const STORY_BY_API_SLUG = new Map<string, Story>();

/** Reads STORIES and builds the lookup tables. Runs once at start and again when API articles arrive. */
function indexStories() {
  AUTHOR_BY_SLUG.clear();
  SLUG_BY_ID.clear();
  STORY_BY_PATH.clear();
  STORY_BY_API_SLUG.clear();
  for (const s of STORIES) AUTHOR_BY_SLUG.set(authorSlug(s.author), s.author);
  for (const s of STORIES) {
    let slug = s.slug || headlineSlug(s.title) || `story-${s.id}`;
    // Two stories in one topic with the same words would clash, so add the id to the second one.
    if (STORY_BY_PATH.has(`${slugify(s.cat)}/${slug}`)) slug = `${slug}-${s.id}`;
    SLUG_BY_ID.set(s.id, slug);
    STORY_BY_PATH.set(`${slugify(s.cat)}/${slug}`, s);
    if (s.api && s.slug) STORY_BY_API_SLUG.set(s.slug, s);
  }
}
indexStories();

/** Call after STORIES changed. Rebuilds the lookups and re-reads the current address. */
export function reindexRoutes() {
  indexStories();
  notify();
}

/** Clean path of an article, for example /politics/lawmakers-pass-electoral-reform. */
export const articlePath = (s: Story) => `/${slugify(s.cat)}/${SLUG_BY_ID.get(s.id)}`;

export const articleHref = (id: number) => {
  const s = STORIES.find((x) => x.id === id);
  return s ? articlePath(s) : "/";
};
export const authorHref = (name: string) => `/author/${authorSlug(name)}`;
export const searchHref = (q: string) => (q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
export const categoryHref = (c: Category) => `/category/${slugify(c)}`;
export const regionHref = (r: Region) => `/region/${slugify(r)}`;
export const HOME_HREF = "/";
export const LIVE_HREF = "/live";
export const pageHref = (slug: TrustSlug) => `/${slug}`;

/** Path for a category or region, used by the filter helpers in the header and footer. */
export const filterHref = (f: { kind: "cat"; value: Category } | { kind: "region"; value: Region }) =>
  f.kind === "cat" ? categoryHref(f.value) : regionHref(f.value);

export function parseRoute(pathname: string, search = ""): Route {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    /* keep the raw path */
  }
  path = path.replace(/\/+$/, "").replace(/^\/+/, "");
  if (path === "" || path === "index.html") return { name: "home" };

  if (path === "live") return { name: "live" };

  if (path === "search") {
    return { name: "search", q: (new URLSearchParams(search).get("q") ?? "").slice(0, 120) };
  }

  const parts = path.split("/");
  if (parts.length === 2) {
    if (parts[0] === "category") {
      const value = CATEGORIES.find((x) => slugify(x) === parts[1]);
      if (value) return { name: "category", value };
    } else if (parts[0] === "region") {
      const value = REGIONS.find((x) => slugify(x) === parts[1]);
      if (value) return { name: "region", value };
    } else if (parts[0] === "author") {
      const value = AUTHOR_BY_SLUG.get(parts[1]);
      if (value) return { name: "author", value };
    } else {
      const story = STORY_BY_PATH.get(path) ?? STORY_BY_API_SLUG.get(parts[1]);
      if (story) return { name: "article", id: story.id };
    }
  }
  if (parts.length === 1) {
    const value = TRUST_SLUGS.find((x) => x === parts[0]);
    if (value) return { name: "page", value };
  }
  return { name: "notfound" };
}

/** Turns an old hash link (#/article/12, #/category/world, #/about) into its clean path. */
function legacyHashToPath(hash: string): string | null {
  if (!hash.startsWith("#/") || hash === "#/") return null;
  const a = /^#\/article\/(\d+)\/?$/.exec(hash);
  if (a) {
    const s = STORIES.find((x) => x.id === Number(a[1]));
    return s ? articlePath(s) : null;
  }
  const path = hash.slice(1).replace(/\/+$/, "");
  return parseRoute(path).name === "notfound" ? null : path;
}

/* ---------- Navigation (browser only) ---------- */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

const currentRoute = () => parseRoute(window.location.pathname, window.location.search);

/** Where the homepage was scrolled to, so "back" returns the reader to the same spot. */
let homeScroll = 0;
export const getHomeScroll = () => homeScroll;
let lastWasHome = true;

/** Open a clean path (or any same-site URL) without reloading the page. */
export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const url = new URL(to, window.location.href);
  if (url.origin !== window.location.origin) {
    window.location.href = to;
    return;
  }
  const next = url.pathname + url.search;
  if (next === window.location.pathname + window.location.search) return;
  if (lastWasHome) homeScroll = window.scrollY;
  window.history[opts.replace ? "replaceState" : "pushState"](null, "", next);
  lastWasHome = currentRoute().name === "home";
  notify();
}

if (typeof window !== "undefined") {
  // The app restores scroll itself (top for inner pages, the saved spot for home).
  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

  const legacy = legacyHashToPath(window.location.hash);
  if (legacy) window.history.replaceState(null, "", legacy);

  lastWasHome = currentRoute().name === "home";
  window.addEventListener("popstate", () => {
    if (lastWasHome) homeScroll = window.scrollY;
    lastWasHome = currentRoute().name === "home";
    notify();
  });
  // An old hash link opened inside an open tab.
  window.addEventListener("hashchange", () => {
    const p = legacyHashToPath(window.location.hash);
    if (p) navigate(p, { replace: true });
  });
}

export const goHome = () => navigate(HOME_HREF);
export const goArticle = (id: number) => navigate(articleHref(id));
export const goTo = (path: string) => navigate(path);

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => currentRoute());
  useEffect(() => {
    const onChange = () => setRoute(currentRoute());
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);
  return route;
}
