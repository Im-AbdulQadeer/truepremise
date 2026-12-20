import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, REGIONS, REGION_META, STORIES, photo, timeAgo, type Category, type Region } from "../data";
import { cn } from "../utils/cn";
import { Logo } from "./Logo";
import {
  IconArrow,
  IconChevron,
  IconClose,
  IconGlobe,
  IconMenu,
  IconMoon,
  IconSearch,
  IconSun,
  IconUpRight,
} from "./ui";

export type Filter = { kind: "cat"; value: Category } | { kind: "region"; value: Region } | null;

interface Props {
  dark: boolean;
  onToggleTheme: () => void;
  onFilter: (f: Filter) => void;
}

const PRIMARY: Category[] = ["World", "Politics", "Business", "Technology", "Science"];

export function Header({ dark, onToggleTheme, onFilter }: Props) {
  const [menu, setMenu] = useState<null | "topics" | "regions">(null);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [progress, setProgress] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);

  const today = useMemo(
    () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    [],
  );

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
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

  const pick = (f: Filter) => {
    onFilter(f);
    setMenu(null);
    setDrawer(false);
    setSearch(false);
  };

  return (
    <>
      {/* progress */}
      <div className="fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-red via-[#ff4d4d] to-silver shadow-[0_0_12px_rgba(225,6,19,0.8)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* utility bar */}
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 pt-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <IconGlobe className="h-3.5 w-3.5 text-red" /> International Edition
          </span>
          <span className="hidden h-3 w-px bg-line sm:block" />
          <time>{today}</time>
        </div>
        <div className="hidden items-center gap-5 md:flex">
          {["Corrections", "Advertise", "Contact"].map((l) => (
            <a key={l} href="#footer" className="transition hover:text-ink">
              {l}
            </a>
          ))}
          <a href="#newsletter" className="inline-flex items-center gap-1 text-ink transition hover:text-red">
            Newsletters <IconUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* main bar */}
      <header className="sticky top-0 z-50 px-3 pb-2 pt-3 sm:px-6 lg:px-8">
        <div ref={navRef} className="relative mx-auto max-w-[1400px]">
          <div className="flex items-center justify-between gap-3 rounded-[22px] border border-line bg-glass px-3 py-2.5 shadow-[0_10px_40px_-18px_rgba(0,0,0,0.5)] backdrop-blur-2xl backdrop-saturate-150 sm:px-5">
            <a href="#top" aria-label="True Premise home" className="shrink-0">
              <Logo />
            </a>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
              {PRIMARY.map((c) => (
                <button
                  key={c}
                  onClick={() => pick({ kind: "cat", value: c })}
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  {c}
                </button>
              ))}
              <span className="mx-2 h-5 w-px bg-line" />
              <MenuButton active={menu === "topics"} onClick={() => setMenu(menu === "topics" ? null : "topics")}>
                All topics
              </MenuButton>
              <MenuButton active={menu === "regions"} onClick={() => setMenu(menu === "regions" ? null : "regions")}>
                Regions
              </MenuButton>
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearch(true)}
                className="group hidden items-center gap-3 rounded-full border border-line bg-surface/60 py-2 pl-3.5 pr-2 text-sm text-muted transition hover:border-red/50 hover:text-ink md:flex"
                aria-label="Search"
              >
                <IconSearch className="h-4 w-4" />
                <span className="hidden xl:inline">Search stories</span>
                <kbd className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
              </button>
              <button
                onClick={() => setSearch(true)}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface/60 text-ink transition hover:border-red/50 md:hidden"
                aria-label="Search"
              >
                <IconSearch className="h-[18px] w-[18px]" />
              </button>

              <button
                onClick={onToggleTheme}
                role="switch"
                aria-checked={dark}
                aria-label="Toggle dark and light mode"
                className="relative flex h-10 w-[74px] items-center rounded-full border border-line bg-surface/60 p-1 transition hover:border-red/50"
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
                className="hidden items-center gap-2 rounded-full bg-red px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(225,6,19,0.8)] transition hover:brightness-110 xl:inline-flex"
              >
                Subscribe
              </a>
              <button
                onClick={() => setDrawer(true)}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface/60 text-ink lg:hidden"
                aria-label="Open menu"
              >
                <IconMenu />
              </button>
            </div>
          </div>

          {/* mega menu */}
          <div
            className={cn(
              "absolute inset-x-0 top-full mt-2 hidden origin-top overflow-hidden rounded-3xl border border-line bg-glass shadow-2xl backdrop-blur-2xl transition-all duration-300 lg:block",
              menu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
            )}
          >
            {menu === "topics" && (
              <div className="grid grid-cols-[1fr_320px] gap-8 p-8">
                <div>
                  <p className="mb-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Browse by topic</p>
                  <div className="grid grid-cols-3 gap-2">
                    {CATEGORIES.map((c, i) => (
                      <button
                        key={c}
                        onClick={() => pick({ kind: "cat", value: c })}
                        className="group flex items-center justify-between rounded-2xl border border-transparent px-4 py-3 text-left transition hover:border-line hover:bg-surface"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-[10px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                          <span className="font-serif text-xl font-medium text-ink">{c}</span>
                        </span>
                        <IconArrow className="h-4 w-4 -translate-x-2 text-red opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>
                <FeaturedMini />
              </div>
            )}
            {menu === "regions" && (
              <div className="p-8">
                <p className="mb-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Reporting from six regions</p>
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
                        loading="lazy"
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

      {/* mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          drawer ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setDrawer(false)}
      />
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-[90] flex w-[88%] max-w-[400px] flex-col overflow-y-auto border-l border-line bg-bg p-5 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:hidden",
          drawer ? "translate-x-0" : "translate-x-full",
        )}
        aria-hidden={!drawer}
      >
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <button onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full border border-line" aria-label="Close menu">
            <IconClose />
          </button>
        </div>
        <button
          onClick={() => {
            setDrawer(false);
            setSearch(true);
          }}
          className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 text-left text-muted"
        >
          <IconSearch className="h-5 w-5" /> Search True Premise…
        </button>
        <p className="mb-3 mt-8 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Topics</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => pick({ kind: "cat", value: c })}
              className="rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink active:bg-red active:text-white"
            >
              {c}
            </button>
          ))}
        </div>
        <p className="mb-3 mt-8 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Regions</p>
        <div className="grid grid-cols-2 gap-2">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => pick({ kind: "region", value: r })}
              className="flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3.5 text-left font-serif text-lg text-ink"
            >
              {r}
              <IconArrow className="h-4 w-4 text-red" />
            </button>
          ))}
        </div>
        <a
          href="#newsletter"
          onClick={() => setDrawer(false)}
          className="mt-auto rounded-full bg-red py-3.5 text-center font-semibold text-white"
        >
          Subscribe to the briefing
        </a>
      </aside>

      {search && <SearchOverlay onClose={() => setSearch(false)} onPick={pick} />}
    </>
  );
}

function MenuButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-expanded={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition",
        active ? "bg-ink text-bg" : "text-ink hover:bg-ink/5",
      )}
    >
      {children}
      <IconChevron className={cn("h-4 w-4 transition-transform", active && "rotate-180")} />
    </button>
  );
}

function FeaturedMini() {
  const s = STORIES[0];
  return (
    <div className="relative overflow-hidden rounded-2xl">
      <img src={photo(s.img, 640, 520)} alt="" loading="lazy" className="h-full min-h-[220px] w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="absolute inset-x-4 bottom-4 text-white">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-red">Top story</span>
        <p className="mt-1 font-serif text-lg font-semibold leading-snug">{s.title}</p>
      </div>
    </div>
  );
}

function SearchOverlay({ onClose, onPick }: { onClose: () => void; onPick: (f: Filter) => void }) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return STORIES.filter((s) =>
      [s.title, s.dek, s.cat, s.region, s.author].join(" ").toLowerCase().includes(t),
    ).slice(0, 6);
  }, [q]);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-3 pt-[8vh] backdrop-blur-md sm:p-6 sm:pt-[12vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-bg shadow-[0_40px_120px_-20px_rgba(225,6,19,0.35)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <IconSearch className="h-5 w-5 text-red" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search headlines, topics, regions, reporters…"
            className="w-full bg-transparent text-lg text-ink outline-none placeholder:text-muted"
          />
          <button onClick={onClose} className="rounded-md border border-line px-2 py-1 font-mono text-[10px] text-muted">
            ESC
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {q.trim() === "" ? (
            <div className="p-3">
              <p className="mb-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Trending topics</p>
              <div className="flex flex-wrap gap-2">
                {(["Technology", "Economy", "Environment", "Security", "Health", "Politics"] as Category[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => onPick({ kind: "cat", value: c })}
                    className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition hover:border-red/60"
                  >
                    {c}
                  </button>
                ))}
              </div>
              <p className="mb-3 mt-6 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Regions</p>
              <div className="flex flex-wrap gap-2">
                {REGIONS.map((r) => (
                  <button
                    key={r}
                    onClick={() => onPick({ kind: "region", value: r })}
                    className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition hover:border-red/60"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="p-6 text-center text-muted">No stories found for “{q}”.</p>
          ) : (
            <ul className="space-y-1">
              {results.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => onPick({ kind: "cat", value: s.cat })}
                    className="flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition hover:bg-surface"
                  >
                    <img src={photo(s.img, 160, 120)} alt="" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-red">
                        {s.cat} · {s.region} · {timeAgo(s.mins)}
                      </span>
                      <span className="mt-0.5 line-clamp-2 font-serif text-[17px] font-medium leading-snug text-ink">{s.title}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
