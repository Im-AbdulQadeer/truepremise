import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, REGIONS, STORIES, newestFirst, photo, timeAgo } from "../data";
import { articleHref, categoryHref, filterHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { AuthorLink, GoLink, IconArrow, IconClock, IconClose, Img, Reveal, SectionHeader } from "./ui";
import { EmptyOrLoading } from "./EmptyState";
import { Words } from "./Words";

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
    // Real published articles only, newest first.
    return [...l].sort(newestFirst);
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

          {/* timeline: time on the left, text in the middle, small photo on the right */}
          {list.length === 0 && (
            <EmptyOrLoading
              minHeight="min-h-[300px]"
              title={filter ? `No ${filter.value} articles yet` : "No articles published yet"}
              text={filter ? "Nothing has been published here yet. Check back soon, or look at another topic or region." : "The first reports will appear here as soon as they are published."}
              action={filter ? { label: "Open page", href: filterHref(filter) } : undefined}
              compact
            />
          )}
          <ol className="relative">
            {list.slice(0, limit).map((s, idx) => (
              <li key={s.id}>
                <Reveal delay={Math.min(idx, 4) * 60}>
                  <a href={articleHref(s.id)} className="story-link group flex gap-3 sm:gap-5">
                    <div className="hidden w-[84px] shrink-0 pt-[21px] text-right sm:block">
                      <span className="font-mono text-[11px] font-medium uppercase leading-tight tracking-wider text-muted">
                        {timeAgo(s.mins)}
                      </span>
                    </div>
                    <div className="relative w-[11px] shrink-0" aria-hidden>
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line" />
                      <span
                        className={cn(
                          "absolute left-0 top-[23px] h-[11px] w-[11px] rounded-full border-2 border-bg",
                          idx === 0 ? "live-dot-red bg-red" : "bg-silver",
                        )}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 items-start gap-4 py-5">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
                          <GoLink to={categoryHref(s.cat)} className="font-semibold text-red">
                            {s.cat}
                          </GoLink>
                          <GoLink to={regionHref(s.region)} className="text-muted hover:text-ink">
                            {s.region}
                          </GoLink>
                          <span className="text-muted sm:hidden">{timeAgo(s.mins)}</span>
                        </div>
                        <h3 className="headline font-serif text-[19px] font-semibold leading-snug tracking-tight text-ink sm:text-[22px]">
                          <Words text={s.title} />
                        </h3>
                        <p className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-muted sm:text-[15px]">{s.dek}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <IconClock className="h-3.5 w-3.5" /> {s.read} min read
                          </span>
                          <AuthorLink name={s.author} tone="page" className="text-xs" />
                        </div>
                      </div>
                      <Img
                        src={photo(s.img, 360, 280)}
                        alt=""
                        sizes="160px"
                        className="h-[84px] w-[84px] shrink-0 rounded-2xl sm:h-[112px] sm:w-[160px]"
                        imgClassName="transition-transform duration-700 md:group-hover:scale-105"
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
  // Real articles only. Ranked by reads when a count exists, otherwise newest first.
  const top = [...STORIES].sort((a, b) => (b.views ?? 0) - (a.views ?? 0) || newestFirst(a, b)).slice(0, 5);
  return (
    <Reveal>
      <div id="most-read" className="relative overflow-hidden rounded-[28px] border border-line glass p-5 sm:p-7">
        <div className="relative mb-2 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Most read</h2>
          <span className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">24h</span>
        </div>
        {top.length === 0 && (
          <p className="relative mt-3 py-8 text-center text-[14.5px] leading-relaxed text-muted">The most read stories will appear here once articles are published.</p>
        )}
        <ol className="relative mt-3 divide-y divide-line">
          {top.map((s, n) => (
            <li key={s.id}>
              <a href={articleHref(s.id)} className="story-link group flex items-start gap-4 py-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line-strong font-mono text-[12px] font-semibold tabular-nums text-ink">
                  {n + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="headline font-serif text-[17px] font-semibold leading-snug tracking-tight text-ink">
                    <Words text={s.title} />
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <GoLink to={categoryHref(s.cat)} className="font-semibold text-red">
                      {s.cat}
                    </GoLink>
                    {s.views ? <span className="text-muted">{formatReads(s.views)} reads</span> : null}
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}

function formatReads(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n);
}
