import { STORIES, timeAgo } from "../data";
import { articleHref } from "../router";
import { cn } from "../utils/cn";
import { IconClock, IconUpRight, Reveal } from "./ui";

/** The five newest stories, numbered 1 to 5. */
export function LatestTop5() {
  const top = [...STORIES].sort((a, b) => a.mins - b.mins).slice(0, 5);

  return (
    <section id="latest-top-5" className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 lg:px-8" aria-labelledby="top5-title">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] border border-line bg-surface p-2.5 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.5)] sm:rounded-[32px] sm:p-3">
          <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-red/15 blur-3xl" aria-hidden />

          <div className="relative flex flex-col gap-2 xl:flex-row xl:gap-3">
            {/* title panel */}
            <div className="relative flex shrink-0 items-center justify-between gap-4 overflow-hidden rounded-[22px] bg-ink px-5 py-4 text-bg sm:px-6 sm:py-5 xl:w-[250px] xl:flex-col xl:items-start xl:justify-between xl:py-6">
              <div
                className="pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full bg-red/50 blur-3xl"
                aria-hidden
              />
              <div className="relative">
                <h2 id="top5-title" className="font-serif text-2xl font-semibold leading-none tracking-tight sm:text-[28px] xl:text-[32px]">
                  Latest Top 5
                </h2>
                <p className="mt-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] opacity-60 sm:text-[12px]">
                  The five newest stories
                </p>
              </div>
              <span className="relative inline-flex shrink-0 items-center gap-2 rounded-full bg-bg/10 px-3 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] ring-1 ring-inset ring-bg/15">
                <span className="live-dot-red h-2 w-2 rounded-full bg-red" aria-hidden /> New
              </span>
            </div>

            {/* list */}
            <ol className="grid min-w-0 flex-1 divide-y divide-line xl:grid-cols-5 xl:divide-x xl:divide-y-0">
              {top.map((s, n) => (
                <li key={s.id} className="min-w-0">
                  <a
                    href={articleHref(s.id)}
                    className="story-link group relative flex h-full items-start gap-4 rounded-2xl p-3.5 transition-colors duration-300 hover:bg-surface-2 sm:gap-5 sm:p-4 xl:flex-col xl:gap-4 xl:p-5"
                  >
                    <span
                      className={cn(
                        "w-8 shrink-0 font-serif text-[36px] font-semibold leading-[0.9] tabular-nums sm:w-10 sm:text-[42px] xl:w-auto xl:text-[52px]",
                        n === 0 ? "text-red" : "text-silver-adapt",
                      )}
                      aria-label={`Number ${n + 1}`}
                    >
                      {n + 1}
                    </span>

                    <div className="flex min-w-0 flex-1 flex-col gap-3 xl:w-full">
                      <h3 className="headline font-serif text-[16.5px] font-medium leading-snug tracking-tight text-ink sm:text-[18px] xl:line-clamp-4 xl:text-[17px]">
                        {s.title}
                      </h3>
                      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="rounded-full bg-red/10 px-2.5 py-1 font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-red ring-1 ring-inset ring-red/20">
                          {s.cat}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-sans text-[12px] font-medium text-muted">
                          <IconClock className="h-3.5 w-3.5" /> {timeAgo(s.mins)}
                        </span>
                      </div>
                    </div>

                    <IconUpRight
                      className="absolute right-3.5 top-3.5 h-4 w-4 -translate-x-1 translate-y-1 text-muted opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 sm:right-4 sm:top-4 xl:right-4 xl:top-5"
                    />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
