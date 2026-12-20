import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, REGIONS, STORIES, photo, timeAgo } from "../data";
import { articleHref, categoryHref, filterHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { GoLink, Img, IconArrow, IconClock, IconClose, Reveal, SectionHeader } from "./ui";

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
        "group/pill relative inline-flex h-9 shrink-0 select-none items-center gap-2 rounded-full px-4 text-[13px] font-medium tracking-[0.005em] ring-1 ring-inset transition-all duration-300 ease-out active:scale-[0.97] sm:h-[38px]",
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
              <div className="flex items-center justify-between rounded-2xl border border-red/30 bg-red/10 px-4 py-3 text-sm">
                <span>
                  Showing <strong className="font-semibold">{filter.value}</strong> · {list.length} {list.length === 1 ? "story" : "stories"}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <a href={filterHref(filter)} className="group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-red transition-colors duration-300 hover:bg-red/10">
                    Open page <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <button onClick={() => onFilter(null)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-red transition-colors duration-300 hover:bg-red/10">
                    <IconClose className="h-4 w-4" /> Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* timeline */}
          <ol className="relative">
            <span className="absolute bottom-3 left-[5px] top-3 w-px bg-gradient-to-b from-red via-line to-transparent sm:left-[101px]" aria-hidden />
            {list.slice(0, limit).map((s, idx) => (
              <li key={s.id} className="relative">
                <Reveal delay={Math.min(idx, 4) * 60}>
                  <a href={articleHref(s.id)} className="story-link group relative flex gap-4 py-4 sm:gap-6 sm:py-5">
                    <div className="hidden w-[72px] shrink-0 pt-1.5 text-right sm:block">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">{timeAgo(s.mins)}</span>
                    </div>
                    <span className="relative mt-2 h-[11px] w-[11px] shrink-0 sm:mt-2.5">
                      <span className={cn("absolute inset-0 rounded-full border-2 border-bg", idx === 0 ? "live-dot-red bg-red" : "bg-silver")} />
                    </span>
                    <div className="flex min-w-0 flex-1 items-start gap-4 rounded-3xl border border-transparent p-0 transition sm:-my-2 sm:p-3 sm:group-hover:border-line sm:group-hover:bg-surface">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
                          <GoLink to={categoryHref(s.cat)} className="text-red hover:underline hover:underline-offset-4">
                            {s.cat}
                          </GoLink>
                          <GoLink to={regionHref(s.region)} className="text-muted hover:text-ink hover:underline hover:underline-offset-4">
                            {s.region}
                          </GoLink>
                          <span className="text-muted sm:hidden">· {timeAgo(s.mins)}</span>
                        </div>
                        <h3 className="headline font-serif text-[19px] font-medium leading-snug tracking-tight text-ink sm:text-[22px]">
                          {s.title}
                        </h3>
                        <p className="mt-2 hidden text-[15px] leading-relaxed text-muted sm:line-clamp-2">{s.dek}</p>
                        <div className="mt-3 hidden items-center gap-1.5 text-xs text-muted sm:flex">
                          <IconClock className="h-3.5 w-3.5" /> {s.read} min read · {s.author}
                        </div>
                      </div>
                      <Img
                        src={photo(s.img, 360, 280)}
                        alt=""
                        className="h-[84px] w-[84px] shrink-0 rounded-2xl sm:h-[116px] sm:w-[150px]"
                        imgClassName="transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                  </a>
                </Reveal>
              </li>
            ))}
          </ol>

          {list.length > limit && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setLimit((l) => l + 6)}
                className="group inline-flex items-center gap-3 rounded-full border border-line glass px-7 py-3.5 text-sm font-semibold transition hover:border-red/60"
              >
                Show more stories <span className="text-muted">({list.length - limit})</span>
                <IconArrow className="h-4 w-4 rotate-90 transition-transform group-hover:translate-y-0.5" />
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
        <ol className="relative divide-y divide-line">
          {top.map((s, n) => (
            <li key={s.id}>
              <a href={articleHref(s.id)} className="story-link group flex items-start gap-4 py-4">
                <span
                  className={cn(
                    "w-9 shrink-0 font-serif text-[40px] font-semibold leading-none tabular-nums",
                    n < 3 ? "text-silver-adapt" : "outline-num",
                  )}
                >
                  {n + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="headline font-serif text-[16.5px] font-medium leading-snug text-ink">{s.title}</h3>
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <GoLink to={categoryHref(s.cat)} className="hover:text-red">
                      {s.cat}
                    </GoLink>{" "}
                    · {Math.round((s.views ?? 0) / 1000)}K reads
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}
