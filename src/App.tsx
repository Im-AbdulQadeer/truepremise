import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { latestLiveStory, liveDataFor, useApiState } from "./apiArticles";
import { STORIES } from "./data";
import { filterHref, getHomeScroll, goHome, goTo, navigate, useRoute } from "./router";
import { LiveEmptyPage } from "./components/EmptyState";
import { Footer } from "./components/Footer";
import { Header, type Filter } from "./components/Header";
import { Hero } from "./components/Hero";
import { Latest } from "./components/Latest";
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

/**
 * Inner pages load on demand. The homepage no longer carries the article texts, the live blog,
 * the trust pages or the search code, so the first screen opens much faster on a phone.
 */
const ArticlePage = lazy(() => import("./components/ArticlePage").then((m) => ({ default: m.ArticlePage })));
const AuthorPage = lazy(() => import("./components/AuthorPage").then((m) => ({ default: m.AuthorPage })));
const LiveBlogPage = lazy(() => import("./components/LiveBlogPage").then((m) => ({ default: m.LiveBlogPage })));
const ListingPage = lazy(() => import("./components/ListingPage").then((m) => ({ default: m.ListingPage })));
const NotFound = lazy(() => import("./components/NotFound").then((m) => ({ default: m.NotFound })));
const SearchPage = lazy(() => import("./components/SearchPage").then((m) => ({ default: m.SearchPage })));
const TrustPage = lazy(() => import("./components/TrustPage").then((m) => ({ default: m.TrustPage })));

/** Quiet placeholder while a page loads: holds the height so the footer never jumps up. */
function PageFallback() {
  return <div className="min-h-[80vh]" aria-hidden />;
}

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  /** Filter used only by the "Latest news" chips on the homepage. */
  const [homeFilter, setHomeFilter] = useState<Filter>(null);
  const route = useRoute();
  /** Changes when articles from the publishing API arrive or are edited. `settled` is true once the API has answered. */
  const { version, settled } = useApiState();
  const story = route.name === "article" ? STORIES.find((s) => s.id === route.id) : undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const liveData = useMemo(() => (story?.live ? liveDataFor(story) : null), [story, version]);
  /** The /live page shows the newest published live article. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const liveStory = useMemo(() => (route.name === "live" ? latestLiveStory() : undefined), [route.name, version]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const liveStoryData = useMemo(() => (liveStory ? liveDataFor(liveStory) : null), [liveStory, version]);
  /** An address that is not in the lists yet may still be a published article, so wait for the API before showing "not found". */
  const waitingForApi = route.name === "notfound" && !settled;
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
   * Page links (/politics/article-name, /category/world, /region/asia, /about) open without a reload,
   * so the browser history works normally and every page keeps its clean URL.
   * In-page anchors (#latest, #newsletter, #footer, #top) scroll to their section and never change the address.
   * If the target is not on the current page, go home first, then scroll to it.
   */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href") ?? "";
      const isPath = href.startsWith("/") && !href.startsWith("//");
      if (isPath && href !== "/") {
        e.preventDefault();
        navigate(href);
        return;
      }
      if (!isPath && !href.startsWith("#")) return;
      e.preventDefault();
      const id = isPath || href === "#" ? "" : href.slice(1);
      const el = id ? document.getElementById(id) : null;
      const r = routeRef.current;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (r.name === "home") {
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
    route.name === "home"
      ? "home"
      : route.name === "article"
        ? `article-${route.id}`
        : route.name === "notfound"
          ? "notfound"
          : route.name === "search"
            ? "search"
            : route.name === "live"
              ? "live"
              : `${route.name}-${route.value}`;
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

  /**
   * Title, description, canonical, Open Graph, Twitter and schema tags follow the page.
   * The HTML file of each page already carries them, so the first load only needs to confirm that.
   */
  useEffect(() => {
    if (waitingForApi) return;
    if (document.head.dataset.seoPath === window.location.pathname) return;
    const current = routeRef.current;
    void import("./seo").then((m) => m.applyHead(m.seoFor(current)));
  }, [pageKey, waitingForApi]);

  /** Highlights the current topic in the header menu while a category page is open. */
  const headerFilter: Filter =
    route.name === "category" ? { kind: "cat", value: route.value } : route.name === "region" ? { kind: "region", value: route.value } : null;

  return (
    <div className="relative min-h-screen">
      <div className="ambient" aria-hidden />
      <Header
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onFilter={openFilter}
        filter={headerFilter}
      />
      <main key={version}>
        <Suspense fallback={<PageFallback />}>
        {route.name === "article" ? (
          story && liveData ? (
            <LiveBlogPage key={`live-${story.id}`} story={story} data={liveData} />
          ) : story ? (
            <ArticlePage key={route.id} id={route.id} onFilter={openFilter} />
          ) : (
            <NotFound />
          )
        ) : route.name === "category" ? (
          <ListingPage key={pageKey} target={{ kind: "cat", value: route.value }} />
        ) : route.name === "region" ? (
          <ListingPage key={pageKey} target={{ kind: "region", value: route.value }} />
        ) : route.name === "author" ? (
          <AuthorPage key={pageKey} name={route.value} />
        ) : route.name === "live" ? (
          liveStory && liveStoryData ? (
            <LiveBlogPage key={`live-${liveStory.id}`} story={liveStory} data={liveStoryData} />
          ) : settled ? (
            <LiveEmptyPage />
          ) : (
            <PageFallback />
          )
        ) : route.name === "search" ? (
          <SearchPage key={pageKey} q={route.q} />
        ) : route.name === "page" ? (
          <TrustPage key={route.value} slug={route.value} />
        ) : route.name === "notfound" ? (
          waitingForApi ? <PageFallback /> : <NotFound />
        ) : (
          <>
            <Ticker />
            <Hero />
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
        </Suspense>
      </main>
      <Footer onFilter={openFilter} />
    </div>
  );
}
