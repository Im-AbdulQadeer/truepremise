import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, REGIONS, STORIES } from "../data";
import { filterHref } from "../router";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { IconArrow, IconClose, NewsCard, Reveal, SectionHeader } from "./ui";

function Pill({
  active,
  children,
  onClick,
  tone = "ink",
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
  tone?: "ink" | "red";
}) {
  const ref = useRef<HTMLButtonElement>(null);

  // Keep the active pill visible inside the horizontally scrolling mobile rows
  useEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!active || !el || !box || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <button
      ref={ref}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group/pill relative inline-flex h-11 shrink-0 select-none items-center gap-2 rounded-full px-4 text-[13px] font-medium tracking-[0.005em] ring-1 ring-inset transition-all duration-300 ease-out active:scale-[0.97] sm:h-[38px]",
        active
          ? tone === "red"
            ? "bg-gradient-to-b from-[#f01a28] to-[#b8000d] text-white shadow-[0_10px_24px_-10px_rgba(225,6,19,0.9),inset_0_1px_0_rgba(255,255,255,0.28)] ring-red/80"
            : "bg-ink text-bg shadow-[0_10px_24px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] ring-ink"
          : "bg-surface-2/70 text-muted ring-line hover:-translate-y-px hover:bg-surface-2 hover:text-ink hover:ring-red/40",
      )}
    >
      {active && tone === "ink" && (
        <span className="live-dot-red h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden />
      )}
      {children}
    </button>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:gap-5">
      <span className="shrink-0 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:w-[76px] sm:pt-[11px]">
        {label}
      </span>
      <div className="no-scrollbar relative -mx-3 flex min-w-0 flex-1 gap-2 overflow-x-auto px-3 [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-32px),transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:[mask-image:none]">
        {children}
      </div>
    </div>
  );
}

export function Latest({ filter, onFilter }: { filter: Filter; onFilter: (f: Filter) => void }) {
  const [limit, setLimit] = useState(7);

  useEffect(() => setLimit(7), [filter]);

  const list = useMemo(() => {
    const l = STORIES.filter((s) => {
      if (!filter) return true;
      return filter.kind === "cat" ? s.cat === filter.value : s.region === filter.value;
    });
    return [...l].sort((a, b) => a.mins - b.mins);
  }, [filter]);

  return (
    <section id="latest" className="mx-auto max-w-[1400px] px-3 pt-16 sm:px-6 sm:pt-24 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-8">
          <SectionHeader eyebrow="Updated every few minutes" title="Latest news" />

          {/* filters */}
          <div className="mb-8 space-y-3">
            <div className="space-y-4 rounded-[26px] border border-line bg-surface/70 p-3 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-4">
              <FilterRow label="Category">
                <Pill active={!filter} onClick={() => onFilter(null)}>
                  All
                </Pill>
                {CATEGORIES.map((c) => (
                  <Pill key={c} active={filter?.kind === "cat" && filter.value === c} onClick={() => onFilter({ kind: "cat", value: c })}>
                    {c}
                  </Pill>
                ))}
              </FilterRow>
              <FilterRow label="Region">
                {REGIONS.map((r) => (
                  <Pill
                    key={r}
                    tone="red"
                    active={filter?.kind === "region" && filter.value === r}
                    onClick={() => onFilter({ kind: "region", value: r })}
                  >
                    {r}
                  </Pill>
                ))}
              </FilterRow>
            </div>
            {filter && (
              <div className="flex items-center justify-between rounded-2xl border border-red/40 bg-surface/60 px-4 py-3 text-sm">
                <span>
                  Showing <strong className="font-semibold">{filter.value}</strong> · {list.length} {list.length === 1 ? "story" : "stories"}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <a href={filterHref(filter)} className="btn-pill group px-4 py-2">
                    Open page <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </a>
                  <button onClick={() => onFilter(null)} className="btn-pill px-4 py-2">
                    <IconClose className="h-4 w-4" /> Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* timeline */}
          <ol className="relative">
            <span className="absolute bottom-3 left-[5px] top-3 w-px bg-gradient-to-b from-red via-line to-transparent" aria-hidden />
            {list.slice(0, limit).map((s, idx) => (
              <li key={s.id} className="relative pb-4 pl-8 sm:pl-10">
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-0 top-7 h-[11px] w-[11px] rounded-full border-2 border-bg",
                    idx === 0 ? "live-dot-red bg-red" : "bg-silver",
                  )}
                />
                <Reveal delay={Math.min(idx, 4) * 60}>
                  <NewsCard s={s} variant="tile" dek cta className="min-h-[250px] sm:min-h-[270px]" />
                </Reveal>
              </li>
            ))}
          </ol>

          {list.length > limit && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setLimit((l) => l + 6)}
                className="btn-pill group px-7 py-3.5"
              >
                Show more stories <span className="text-muted">({list.length - limit})</span>
                <IconArrow className="h-4 w-4 rotate-90 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="lg:sticky lg:top-28 space-y-6">
            <MostRead />
          </div>
        </aside>
      </div>
    </section>
  );
}

function MostRead() {
  const top = [...STORIES].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 6);
  return (
    <Reveal>
      <div id="most-read" className="relative overflow-hidden rounded-[28px] border border-line glass p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-red/20 blur-3xl" />
        <div className="relative mb-2 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Most read</h2>
          <span className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">24h</span>
        </div>
        <ol className="relative mt-4 space-y-3">
          {top.map((s, n) => (
            <li key={s.id}>
              <NewsCard s={s} variant="row" rank={n + 1} />
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}
