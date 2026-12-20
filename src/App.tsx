import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { byId } from "./data";
import { getHomeScroll, goHome, useRoute } from "./router";
import { ArticlePage } from "./components/ArticlePage";
import { Footer } from "./components/Footer";
import { Header, type Filter } from "./components/Header";
import { Hero } from "./components/Hero";
import { Latest } from "./components/Latest";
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

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [filter, setFilter] = useState<Filter>(null);
  const route = useRoute();
  const isArticle = route.name === "article";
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

  const applyFilter = useCallback((f: Filter) => {
    setFilter(f);
    if (routeRef.current.name === "article") {
      pending.current = { id: "latest" };
      goHome();
      return;
    }
    requestAnimationFrame(() => {
      document.getElementById("latest")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  /**
   * In-page anchors (#latest, #newsletter, #footer, #top) keep working on both pages.
   * If the target is not on the current page, go home first, then scroll to it.
   * Article links (#/article/12) are left alone so the browser history works normally.
   */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const href = a.getAttribute("href") ?? "";
      if (href.startsWith("#/article/")) return;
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

  /** Page change: article opens at the top; home returns to where the reader left it. */
  const articleId = route.name === "article" ? route.id : 0;
  useLayoutEffect(() => {
    const p = pending.current;
    pending.current = null;
    if (articleId) {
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
  }, [articleId]);

  useEffect(() => {
    document.title = articleId ? `${byId(articleId).title} | True Premise` : "True Premise | International News";
  }, [articleId]);

  return (
    <div className="relative min-h-screen">
      <div className="ambient" aria-hidden />
      <Header dark={dark} onToggleTheme={() => setDark((d) => !d)} onFilter={applyFilter} filter={isArticle ? null : filter} />
      <main>
        {route.name === "article" ? (
          <ArticlePage key={route.id} id={route.id} onFilter={applyFilter} />
        ) : (
          <>
            <Ticker />
            <Hero />
            <LatestTop5 />
            <Latest filter={filter} onFilter={applyFilter} />
            <PoliticsSection onFilter={applyFilter} />
            <EconomySection onFilter={applyFilter} />
            <FrontierSection onFilter={applyFilter} />
            <SecuritySection onFilter={applyFilter} />
            <RailSection onFilter={applyFilter} />
            <Regions onFilter={applyFilter} />
            <CultureSection onFilter={applyFilter} />
            <Newsletter />
          </>
        )}
      </main>
      <Footer onFilter={applyFilter} />
    </div>
  );
}
