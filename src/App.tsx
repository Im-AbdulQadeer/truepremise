import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { byId } from "./data";
import { filterHref, getHomeScroll, goHome, goTo, useRoute } from "./router";
import { ArticlePage } from "./components/ArticlePage";
import { Footer } from "./components/Footer";
import { Header, type Filter } from "./components/Header";
import { Hero } from "./components/Hero";
import { Latest } from "./components/Latest";
import { ListingPage } from "./components/ListingPage";
import { LatestTop5 } from "./components/LatestTop5";
import { Newsletter } from "./components/Newsletter";
import { Regions } from "./components/Regions";
import {
  CultureSection,
  EconomySection,
  FrontierSection,
  PoliticsSection,
  RailSection,
  SecuritySection,
} from "./components/Sections";
import { Ticker } from "./components/Ticker";
import { TrustPage } from "./components/TrustPage";
import { TRUST_PAGES } from "./trustContent";

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  /** Filter used only by the "Latest news" chips on the homepage. */
  const [homeFilter, setHomeFilter] = useState<Filter>(null);
  const route = useRoute();
  /** Where to scroll once the homepage is on screen again (set when a link needs the home page). */
  const pending = useRef<{ id: string } | "top" | null>(null);
  const routeRef = useRef(route);
  routeRef.current = route;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#050506" : "#f4f4f5");
    try {
      localStorage.setItem("tp-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  /** Header menus, footer lists, section buttons and labels: open the category or region page. */
  const openFilter = useCallback((f: Filter) => {
    if (!f) {
      goHome();
      return;
    }
    goTo(filterHref(f));
  }, []);

  /** The filter chips inside "Latest news" on the homepage filter in place. */
  const applyHomeFilter = useCallback((f: Filter) => {
    setHomeFilter(f);
    requestAnimationFrame(() => {
      document.getElementById("latest")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  /**
   * In-page anchors (#latest, #newsletter, #footer, #top) keep working on both pages.
   * If the target is not on the current page, go home first, then scroll to it.
   * Page links (#/article/12, #/category/world, #/region/asia) are left alone so the browser history works normally.
   */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const href = a.getAttribute("href") ?? "";
      if (href.startsWith("#/") && href !== "#/") return;
      e.preventDefault();
      const id = href === "#/" || href === "#" ? "" : href.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (routeRef.current.name === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        pending.current = id ? { id } : "top";
        goHome();
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /** Page change: every inner page opens at the top; home returns to where the reader left it. */
  const pageKey =
    route.name === "home" ? "home" : route.name === "article" ? `article-${route.id}` : `${route.name}-${route.value}`;
  useLayoutEffect(() => {
    const p = pending.current;
    pending.current = null;
    if (routeRef.current.name !== "home") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (p === "top") {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (p) {
      window.scrollTo({ top: getHomeScroll(), behavior: "instant" });
      requestAnimationFrame(() => document.getElementById(p.id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } else {
      window.scrollTo({ top: getHomeScroll(), behavior: "instant" });
    }
  }, [pageKey]);

  useEffect(() => {
    const r = routeRef.current;
    document.title =
      r.name === "article"
        ? `${byId(r.id).title} | True Premise`
        : r.name === "category" || r.name === "region"
          ? `${r.value} News | True Premise`
          : r.name === "page"
            ? `${TRUST_PAGES[r.value].title} | True Premise`
            : "True Premise | International News";
  }, [pageKey]);

  /** Highlights the current topic in the header menu while a category page is open. */
  const headerFilter: Filter =
    route.name === "category" ? { kind: "cat", value: route.value } : route.name === "region" ? { kind: "region", value: route.value } : null;

  return (
    <div className="relative min-h-screen">
      <div className="ambient" aria-hidden />
      <Header dark={dark} onToggleTheme={() => setDark((d) => !d)} onFilter={openFilter} filter={headerFilter} />
      <main>
        {route.name === "article" ? (
          <ArticlePage key={route.id} id={route.id} onFilter={openFilter} />
        ) : route.name === "category" ? (
          <ListingPage key={pageKey} target={{ kind: "cat", value: route.value }} />
        ) : route.name === "region" ? (
          <ListingPage key={pageKey} target={{ kind: "region", value: route.value }} />
        ) : route.name === "page" ? (
          <TrustPage key={route.value} slug={route.value} />
        ) : (
          <>
            <Ticker />
            <Hero />
            <LatestTop5 />
            <Latest filter={homeFilter} onFilter={applyHomeFilter} />
            <PoliticsSection onFilter={openFilter} />
            <EconomySection onFilter={openFilter} />
            <FrontierSection onFilter={openFilter} />
            <SecuritySection onFilter={openFilter} />
            <RailSection onFilter={openFilter} />
            <Regions onFilter={openFilter} />
            <CultureSection onFilter={openFilter} />
            <Newsletter />
          </>
        )}
      </main>
      <Footer onFilter={openFilter} />
    </div>
  );
}
