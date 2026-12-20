import { useEffect, useState } from "react";
import { STORIES } from "./data";

/**
 * Tiny hash router. The site is a single static file, so hash routes work on any host
 * without server setup and the browser back button behaves as expected.
 *
 *   #/               home
 *   #/article/12     article page for story 12
 */
export type Route = { name: "home" } | { name: "article"; id: number };

export const articleHref = (id: number) => `#/article/${id}`;
export const HOME_HREF = "#/";

export function parseRoute(hash: string): Route {
  const m = /^#\/article\/(\d+)\/?$/.exec(hash);
  if (m) {
    const id = Number(m[1]);
    if (STORIES.some((s) => s.id === id)) return { name: "article", id };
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

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
