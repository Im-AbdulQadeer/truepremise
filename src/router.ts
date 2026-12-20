import { useEffect, useState } from "react";
import { CATEGORIES, REGIONS, STORIES, type Category, type Region } from "./data";

/**
 * Tiny hash router. The site is a single static file, so hash routes work on any host
 * without server setup and the browser back button behaves as expected.
 *
 *   #/                       home
 *   #/article/12             article page for story 12
 *   #/category/technology    category page
 *   #/region/middle-east     region page
 *   #/about, #/contact, #/privacy, #/terms, #/corrections, #/advertise     trust pages
 */
export const TRUST_SLUGS = ["about", "contact", "privacy", "terms", "corrections", "advertise"] as const;
export type TrustSlug = (typeof TRUST_SLUGS)[number];

export type Route =
  | { name: "home" }
  | { name: "article"; id: number }
  | { name: "category"; value: Category }
  | { name: "region"; value: Region }
  | { name: "page"; value: TrustSlug };

export const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

export const articleHref = (id: number) => `#/article/${id}`;
export const categoryHref = (c: Category) => `#/category/${slugify(c)}`;
export const regionHref = (r: Region) => `#/region/${slugify(r)}`;
export const HOME_HREF = "#/";
export const pageHref = (slug: TrustSlug) => `#/${slug}`;

/** Hash for a category or region, used by the filter helpers in the header and footer. */
export const filterHref = (f: { kind: "cat"; value: Category } | { kind: "region"; value: Region }) =>
  f.kind === "cat" ? categoryHref(f.value) : regionHref(f.value);

export function parseRoute(hash: string): Route {
  const a = /^#\/article\/(\d+)\/?$/.exec(hash);
  if (a) {
    const id = Number(a[1]);
    if (STORIES.some((s) => s.id === id)) return { name: "article", id };
  }
  const c = /^#\/category\/([a-z0-9-]+)\/?$/.exec(hash);
  if (c) {
    const value = CATEGORIES.find((x) => slugify(x) === c[1]);
    if (value) return { name: "category", value };
  }
  const r = /^#\/region\/([a-z0-9-]+)\/?$/.exec(hash);
  if (r) {
    const value = REGIONS.find((x) => slugify(x) === r[1]);
    if (value) return { name: "region", value };
  }
  const t = /^#\/([a-z]+)\/?$/.exec(hash);
  if (t) {
    const value = TRUST_SLUGS.find((x) => x === t[1]);
    if (value) return { name: "page", value };
  }
  return { name: "home" };
}

/** Where the homepage was scrolled to, so "back" returns the reader to the same spot. */
let homeScroll = 0;
export const getHomeScroll = () => homeScroll;

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", (e) => {
    const oldHash = e.oldURL.includes("#") ? e.oldURL.slice(e.oldURL.indexOf("#")) : "";
    if (parseRoute(oldHash).name === "home") homeScroll = window.scrollY;
  });
}

export const goHome = () => {
  if (window.location.hash !== HOME_HREF) window.location.hash = HOME_HREF;
};
export const goArticle = (id: number) => {
  window.location.hash = articleHref(id);
};
export const goTo = (hash: string) => {
  if (window.location.hash !== hash) window.location.hash = hash;
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
