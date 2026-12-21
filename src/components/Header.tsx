import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { CATEGORIES, REGIONS, REGION_META, photo, timeAgo, type Category, type Region } from "../data";
import { LIVE_HREF } from "../router";
import { LIVE, latestUpdate } from "../liveblog";
import { cn } from "../utils/cn";
import { BrandLogo } from "./Logo";
import { IconArrow, IconChevron, IconClose, IconMenu, IconMoon, IconSearch, IconSun } from "./ui";

/** The search popup is its own file: it is only downloaded when someone opens search (or the browser is idle). */
const loadSearch = () => import("./SearchOverlay");
const SearchOverlay = lazy(loadSearch);

export type Filter = { kind: "cat"; value: Category } | { kind: "region"; value: Region } | null;

interface Props {
  dark: boolean;
  onToggleTheme: () => void;
  onFilter: (f: Filter) => void;
  filter?: Filter;
  /** True while the live blog page is open. */
  liveActive?: boolean;
}

/** The four pages shown directly in the header menu. */
const PRIMARY: Category[] = ["World", "Politics", "Business", "Technology"];

export function Header({ dark, onToggleTheme, onFilter, filter = null, liveActive = false }: Props) {
  const [menu, setMenu] = useState<null | "topics" | "regions">(null);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
      setScrolled(h.scrollTop > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") {
        setMenu(null);
        setSearch(false);
        setDrawer(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer || search ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer, search]);

  /** Moves focus into the menu when it opens, and warms up the search code once the page is idle. */
  useEffect(() => {
    if (drawer) closeRef.current?.focus({ preventScroll: true });
  }, [drawer]);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (n: number) => void;
    };
    const run = () => void loadSearch();
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 6000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(run, 4000);
    return () => window.clearTimeout(id);
  }, []);

  const pick = (f: Filter) => {
    onFilter(f);
    setMenu(null);
    setDrawer(false);
    setSearch(false);
  };

  const catActive = (c: Category) => filter?.kind === "cat" && filter.value === c;

  return (
    <>
      {/* progress */}
      <div className="fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-red via-[#ff4d4d] to-silver shadow-[0_0_12px_rgba(225,6,19,0.8)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* header */}
      <header className="sticky top-0 z-50 px-2.5 pb-2 pt-3 sm:px-6 lg:px-8">
        <div ref={navRef} className="relative mx-auto max-w-[1400px]">
          {/* gradient hairline frame */}
          <div
            className={cn(
              "rounded-[26px] bg-gradient-to-b from-ink/20 via-ink/[0.07] to-ink/[0.12] p-px transition-shadow duration-500",
              scrolled
                ? "shadow-[0_22px_60px_-20px_rgba(0,0,0,0.65),0_0_0_1px_rgba(225,6,19,0.06)]"
                : "shadow-[0_12px_44px_-22px_rgba(0,0,0,0.55)]",
            )}
          >
            <div className="relative flex items-center gap-1.5 overflow-hidden rounded-[25px] bg-glass px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-2xl backdrop-saturate-150 sm:gap-3 sm:px-4 xl:gap-4 xl:px-5">
              {/* ambient brand glow */}
              <span
                aria-hidden
                className="pointer-events-none absolute -left-24 -top-24 h-48 w-72 rounded-full bg-red/10 blur-3xl"
              />

              {/* logo: full size, never squeezed, with a comfortable tap area */}
              <a
                href="/"
                aria-label="True Premise home"
                className="relative flex min-h-11 shrink-0 items-center rounded-xl transition-transform duration-300 hover:scale-[1.02] active:scale-[0.99]"
              >
                <BrandLogo priority className="h-8 max-[359px]:h-7 sm:h-10 md:h-11 xl:h-[52px]" />
              </a>

              {/* primary navigation (desktop) */}
              <nav
                className="relative ml-1 hidden shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full border border-line bg-ink/[0.035] p-1 xl:flex"
                aria-label="Primary"
              >
                <a
                  href={LIVE_HREF}
                  onClick={() => setMenu(null)}
                  aria-current={liveActive ? "page" : undefined}
                  className={cn(
                    "group relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-semibold leading-none text-ink transition-colors",
                    liveActive ? "bg-ink/[0.08]" : "hover:bg-ink/[0.06]",
                  )}
                >
                  <span aria-hidden className="live-dot-red h-2 w-2 shrink-0 rounded-full bg-red" />
                  Live
                </a>
                <span className="mx-1 h-5 w-px shrink-0 bg-line" aria-hidden />
                {PRIMARY.map((c) => (
                  <button
                    key={c}
                    onClick={() => pick({ kind: "cat", value: c })}
                    aria-current={catActive(c) ? "page" : undefined}
                    className={cn(
                      "relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-medium leading-none transition-colors",
                      catActive(c) ? "bg-ink/[0.08] text-ink" : "text-muted hover:bg-ink/[0.06] hover:text-ink",
                    )}
                  >
                    {c}
                  </button>
                ))}
                <span className="mx-1.5 h-5 w-px shrink-0 bg-line" aria-hidden />
                <MenuButton active={menu === "topics"} onClick={() => setMenu(menu === "topics" ? null : "topics")}>
                  All topics
                </MenuButton>
                <MenuButton active={menu === "regions"} onClick={() => setMenu(menu === "regions" ? null : "regions")}>
                  Regions
                </MenuButton>
              </nav>

              {/* search: flexible, one line */}
              <div className="@container relative flex min-w-0 flex-1 justify-end">
                <button
                  onClick={() => setSearch(true)}
                  onPointerEnter={() => void loadSearch()}
                  onTouchStart={() => void loadSearch()}
                  aria-label="Search"
                  className="group flex h-11 w-11 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-surface/60 text-sm text-muted transition hover:border-red/50 hover:text-ink active:border-red/50 sm:h-10 sm:w-10 @[170px]:w-full @[170px]:max-w-[300px] @[170px]:justify-start @[170px]:px-3.5"
                >
                  <IconSearch className="h-[19px] w-[19px] shrink-0 transition-colors group-hover:text-red sm:h-[18px] sm:w-[18px]" />
                  <span className="hidden min-w-0 flex-1 truncate text-left @[170px]:inline">Search stories</span>
                  <kbd className="hidden shrink-0 rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] leading-none @[230px]:inline">
                    ⌘K
                  </kbd>
                </button>
              </div>

              {/* actions */}
              <div className="relative flex shrink-0 items-center gap-1.5 max-[359px]:gap-1 sm:gap-2">
                {/* phones: one round icon button */}
                <button
                  onClick={onToggleTheme}
                  role="switch"
                  aria-checked={dark}
                  aria-label="Toggle dark and light mode"
                  className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-surface/60 text-ink transition hover:border-red/50 active:border-red/50 sm:hidden"
                >
                  {dark ? <IconSun className="h-[19px] w-[19px]" /> : <IconMoon className="h-[19px] w-[19px]" />}
                </button>
                {/* tablets and desktops: sliding switch */}
                <button
                  onClick={onToggleTheme}
                  role="switch"
                  aria-checked={dark}
                  aria-label="Toggle dark and light mode"
                  className="relative hidden h-10 w-[74px] items-center rounded-full border border-line bg-surface/60 p-1 transition hover:border-red/50 sm:flex"
                >
                  <span
                    className={cn(
                      "absolute top-1 h-8 w-8 rounded-full bg-ink shadow-md transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
                      dark ? "left-[calc(100%-2.25rem)]" : "left-1",
                    )}
                  />
                  <span className={cn("relative z-10 grid h-8 w-8 place-items-center transition-colors", dark ? "text-muted" : "text-bg")}>
                    <IconSun className="h-[17px] w-[17px]" />
                  </span>
                  <span className={cn("relative z-10 ml-auto grid h-8 w-8 place-items-center transition-colors", dark ? "text-bg" : "text-muted")}>
                    <IconMoon className="h-[17px] w-[17px]" />
                  </span>
                </button>

                <a
                  href="#newsletter"
                  className="btn-pill group hidden h-10 shrink-0 px-5 md:inline-flex"
                >
                  <span>Subscribe</span>
                  <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </a>

                <button
                  onClick={() => setDrawer(true)}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-surface/60 text-ink transition hover:border-red/50 active:border-red/50 sm:h-10 sm:w-10 xl:hidden"
                  aria-label="Open menu"
                  aria-expanded={drawer}
                  aria-controls="mobile-menu"
                >
                  <IconMenu />
                </button>
              </div>
            </div>
          </div>

          {/* mega menu */}
          <div
            className={cn(
              "absolute inset-x-0 top-full mt-2 hidden origin-top overflow-hidden rounded-3xl border border-line bg-glass shadow-2xl backdrop-blur-2xl transition-all duration-300 xl:block",
              menu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
            )}
          >
            {menu === "topics" && (
              <div className="p-6 2xl:p-8">
                <div className="mb-5 flex items-center justify-between gap-4 px-1">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="h-4 w-1 rounded-full bg-red" />
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">Browse by topic</p>
                  </div>
                  <p className="rounded-full border border-line bg-ink/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    {CATEGORIES.length} topics
                  </p>
                </div>
                <a
                  href={LIVE_HREF}
                  onClick={() => setMenu(null)}
                  className="group relative mb-3 flex items-center gap-4 overflow-hidden rounded-2xl border border-line glass p-3 pr-4 transition duration-300 hover:border-red/50 hover:bg-surface hover:shadow-[0_18px_40px_-24px_rgba(225,6,19,0.6)]"
                >
                  <span aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-28 w-40 rounded-full bg-red/15 blur-3xl" />
                  <span className="relative inline-flex shrink-0 items-center gap-2 rounded-full border border-red/40 bg-red/10 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                    <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
                    Live
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      Live blog · updated {timeAgo(latestUpdate().mins)}
                    </span>
                    <span className="mt-1 block truncate font-serif text-[18px] font-medium leading-tight text-ink">{LIVE.headline}</span>
                  </span>
                  <span className="relative inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold text-ink">
                    Open live blog
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-transparent text-muted transition duration-300 group-hover:bg-red group-hover:text-white">
                      <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-px" />
                    </span>
                  </span>
                </a>
                <div className="grid grid-cols-7 gap-2.5">
                  {CATEGORIES.map((c, i) => (
                    <button
                      key={c}
                      onClick={() => pick({ kind: "cat", value: c })}
                      aria-current={catActive(c) ? "page" : undefined}
                      className={cn(
                        "group relative flex min-h-[112px] flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition duration-300 hover:border-red/50 hover:bg-surface hover:shadow-[0_18px_40px_-24px_rgba(225,6,19,0.6)]",
                        catActive(c) ? "border-red/50 glass" : "border-line bg-ink/[0.025]",
                      )}
                    >
                      <span aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-red/0 blur-2xl transition duration-500 group-hover:bg-red/20" />
                      <span className="relative flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] tracking-[0.14em] text-muted">{String(i + 1).padStart(2, "0")}</span>
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-transparent text-muted transition duration-300 group-hover:bg-red group-hover:text-white">
                          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-px" />
                        </span>
                      </span>
                      <span className="relative mt-5 block truncate font-serif text-[19px] font-medium leading-none text-ink">{c}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {menu === "regions" && (
              <div className="p-8">
                <p className="mb-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">News from six regions</p>
                <div className="grid grid-cols-6 gap-3">
                  {REGIONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => pick({ kind: "region", value: r })}
                      className="group relative aspect-[3/4] overflow-hidden rounded-2xl text-left"
                    >
                      <img
                        src={photo(REGION_META[r].img, 360, 480)}
                        alt=""
                        width={360}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                      <span className="absolute inset-x-3 bottom-3 text-white">
                        <span className="block font-serif text-lg font-semibold">{r}</span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-white/70">{REGION_META[r].blurb}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* mobile menu: backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm transition-opacity duration-300 xl:hidden",
          drawer ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setDrawer(false)}
        aria-hidden
      />
      {/* mobile menu: premium glass sheet, scrolls inside, Subscribe pinned at the bottom */}
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!drawer}
        onTouchStart={(e) => {
          swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          const st = swipe.current;
          swipe.current = null;
          if (!st) return;
          const dx = e.changedTouches[0].clientX - st.x;
          const dy = e.changedTouches[0].clientY - st.y;
          if (dx > 80 && Math.abs(dx) > Math.abs(dy) * 1.6) setDrawer(false);
        }}
        className={cn(
          "fixed inset-y-0 right-0 z-[90] flex w-[92%] max-w-[430px] flex-col overflow-hidden border-l border-line bg-bg/[0.93] shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-[transform,visibility] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] xl:hidden",
          drawer ? "visible translate-x-0" : "invisible translate-x-full",
        )}
      >
        <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-56 w-72 rounded-full bg-red/15 blur-3xl" />

        {/* top row */}
        <div className="relative flex shrink-0 items-center justify-between gap-4 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <a href="/" onClick={() => setDrawer(false)} aria-label="True Premise home" className="flex min-h-11 items-center">
            <BrandLogo className="h-8" />
          </a>
          <button
            ref={closeRef}
            onClick={() => setDrawer(false)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong bg-surface/60 transition active:border-red active:bg-red active:text-white"
            aria-label="Close menu"
          >
            <IconClose />
          </button>
        </div>

        {/* scrolling content */}
        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-1">
          <button
            onClick={() => {
              setDrawer(false);
              setSearch(true);
            }}
            onTouchStart={() => void loadSearch()}
            className="flex h-14 w-full items-center gap-3 rounded-full border border-line-strong glass px-5 text-left text-[15px] text-muted transition active:border-red/60"
          >
            <IconSearch className="h-5 w-5 shrink-0 text-red" />
            <span className="min-w-0 flex-1 truncate">Search True Premise</span>
          </button>

          {/* light and dark */}
          <div className="mt-3 rounded-[26px] border border-line glass p-2">
            <p className="px-3 pb-2 pt-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Appearance</p>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-ink/[0.06] p-1" role="group" aria-label="Colour mode">
              {([
                ["Light", false, IconSun],
                ["Dark", true, IconMoon],
              ] as const).map(([label, value, Icon]) => (
                <button
                  key={label}
                  onClick={() => dark !== value && onToggleTheme()}
                  aria-pressed={dark === value}
                  className={cn(
                    "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors duration-300",
                    dark === value ? "bg-ink text-bg shadow-md" : "text-muted active:text-ink",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* live blog */}
          <a
            href={LIVE_HREF}
            onClick={() => setDrawer(false)}
            className="group relative mt-3 flex items-center gap-3.5 overflow-hidden rounded-[26px] border border-red/40 glass px-4 py-4 transition active:bg-red/15"
          >
            <span aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-24 w-32 rounded-full bg-red/20 blur-3xl" />
            <span aria-hidden className="live-dot-red relative h-2.5 w-2.5 shrink-0 rounded-full bg-red" />
            <span className="relative min-w-0 flex-1">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-red">Live now</span>
              <span className="mt-1 line-clamp-2 block font-serif text-[16px] font-medium leading-snug text-ink">{LIVE.headline}</span>
            </span>
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-red/40 text-red">
              <IconArrow className="h-4 w-4" />
            </span>
          </a>

          {/* all 14 topics */}
          <div className="mb-3 mt-7 flex items-center justify-between px-1">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Topics</p>
            <p className="font-mono text-[10px] tabular-nums tracking-[0.14em] text-muted/80">{String(CATEGORIES.length).padStart(2, "0")}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c, i) => (
              <button
                key={c}
                onClick={() => pick({ kind: "cat", value: c })}
                aria-current={catActive(c) ? "page" : undefined}
                className={cn(
                  "group flex min-h-[52px] min-w-0 items-center gap-2.5 rounded-full border px-4 max-[399px]:px-3.5 text-left transition active:border-red active:bg-red active:text-white",
                  catActive(c) ? "border-red/60 bg-red/10 text-ink" : "border-line glass text-ink",
                )}
              >
                <span className="hidden font-mono text-[10px] tabular-nums tracking-[0.1em] text-muted group-active:text-white/80 min-[400px]:inline">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 truncate font-serif text-[17px] font-medium leading-none">{c}</span>
              </button>
            ))}
          </div>

          {/* 6 regions */}
          <div className="mb-3 mt-7 flex items-center justify-between px-1">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Regions</p>
            <p className="font-mono text-[10px] tabular-nums tracking-[0.14em] text-muted/80">{String(REGIONS.length).padStart(2, "0")}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => pick({ kind: "region", value: r })}
                className="group flex min-h-[52px] min-w-0 items-center justify-between gap-2 rounded-full border border-line glass px-4 text-left text-ink transition active:border-red active:bg-red active:text-white"
              >
                <span className="min-w-0 truncate font-serif text-[17px] font-medium leading-none">{r}</span>
                <IconArrow className="h-4 w-4 shrink-0 text-red group-active:text-white max-[399px]:hidden" />
              </button>
            ))}
          </div>
        </div>

        {/* pinned subscribe */}
        <div className="relative shrink-0 border-t border-line bg-bg/80 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
          <a href="#newsletter" onClick={() => setDrawer(false)} className="btn-pill group h-12 w-full text-[15px]">
            Subscribe
            <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>
      </aside>

      {search && (
        <Suspense fallback={null}>
          <SearchOverlay onClose={() => setSearch(false)} />
        </Suspense>
      )}
    </>
  );
}

function MenuButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-expanded={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-medium leading-none transition",
        active ? "bg-ink text-bg" : "text-ink hover:bg-ink/5",
      )}
    >
      {children}
      <IconChevron className={cn("h-4 w-4 transition-transform", active && "rotate-180")} />
    </button>
  );
}
