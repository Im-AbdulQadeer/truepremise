import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, REGIONS, STORIES, photo, timeAgo } from "../data";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { AdSlot, Img, IconArrow, IconClock, IconClose, Reveal, SectionHeader } from "./ui";

function Pill({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition",
        active
          ? "border-ink bg-ink text-bg shadow-lg"
          : "border-line bg-surface text-muted hover:border-red/50 hover:text-ink",
      )}
    >
      {children}
    </button>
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
            <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:px-0">
              <Pill active={!filter} onClick={() => onFilter(null)}>
                All
              </Pill>
              {CATEGORIES.map((c) => (
                <Pill key={c} active={filter?.kind === "cat" && filter.value === c} onClick={() => onFilter({ kind: "cat", value: c })}>
                  {c}
                </Pill>
              ))}
            </div>
            <div className="no-scrollbar -mx-3 flex items-center gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:px-0">
              <span className="mr-1 shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Region</span>
              {REGIONS.map((r) => (
                <Pill key={r} active={filter?.kind === "region" && filter.value === r} onClick={() => onFilter({ kind: "region", value: r })}>
                  {r}
                </Pill>
              ))}
            </div>
            {filter && (
              <div className="flex items-center justify-between rounded-2xl border border-red/30 bg-red/10 px-4 py-3 text-sm">
                <span>
                  Showing <strong className="font-semibold">{filter.value}</strong> · {list.length} {list.length === 1 ? "story" : "stories"}
                </span>
                <button onClick={() => onFilter(null)} className="inline-flex items-center gap-1.5 font-medium text-red hover:underline">
                  <IconClose className="h-4 w-4" /> Clear
                </button>
              </div>
            )}
          </div>

          {/* timeline */}
          <ol className="relative">
            <span className="absolute bottom-3 left-[5px] top-3 w-px bg-gradient-to-b from-red via-line to-transparent sm:left-[101px]" aria-hidden />
            {list.slice(0, limit).map((s, idx) => (
              <li key={s.id} className="relative">
                <Reveal delay={Math.min(idx, 4) * 60}>
                  <a href="#latest" className="story-link group relative flex gap-4 py-4 sm:gap-6 sm:py-5">
                    <div className="hidden w-[72px] shrink-0 pt-1.5 text-right sm:block">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">{timeAgo(s.mins)}</span>
                    </div>
                    <span className="relative mt-2 h-[11px] w-[11px] shrink-0 sm:mt-2.5">
                      <span className={cn("absolute inset-0 rounded-full border-2 border-bg", idx === 0 ? "live-dot-red bg-red" : "bg-silver")} />
                    </span>
                    <div className="flex min-w-0 flex-1 items-start gap-4 rounded-3xl border border-transparent p-0 transition sm:-my-2 sm:p-3 sm:group-hover:border-line sm:group-hover:bg-surface">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
                          <span className="text-red">{s.cat}</span>
                          <span className="text-muted">{s.region}</span>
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
                className="group inline-flex items-center gap-3 rounded-full border border-line bg-surface px-7 py-3.5 text-sm font-semibold transition hover:border-red/60"
              >
                Load more stories <span className="text-muted">({list.length - limit})</span>
                <IconArrow className="h-4 w-4 rotate-90 transition-transform group-hover:translate-y-0.5" />
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="lg:sticky lg:top-28 space-y-6">
            <MostRead />
            <AdSlot variant="rect" />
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
      <div id="most-read" className="relative overflow-hidden rounded-[28px] border border-line bg-surface p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-red/20 blur-3xl" />
        <div className="relative mb-2 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Most read</h2>
          <span className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">24h</span>
        </div>
        <ol className="relative divide-y divide-line">
          {top.map((s, n) => (
            <li key={s.id}>
              <a href="#latest" className="story-link group flex items-start gap-4 py-4">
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
                    {s.cat} · {Math.round((s.views ?? 0) / 1000)}K reads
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
