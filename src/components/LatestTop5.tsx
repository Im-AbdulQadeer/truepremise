import { STORIES } from "../data";
import { NewsCard, Reveal } from "./ui";

/** The five newest stories. */
export function LatestTop5() {
  const top = [...STORIES].sort((a, b) => a.mins - b.mins).slice(0, 5);

  return (
    <section id="latest-top-5" className="mx-auto max-w-[1280px] px-3 pt-4 sm:px-6 lg:px-8" aria-labelledby="top5-title">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] border border-line glass p-2.5 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.5)] sm:rounded-[32px] sm:p-3">
          <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-red/15 blur-3xl" aria-hidden />

          <div className="relative flex flex-col gap-2 xl:flex-row xl:gap-3">
            {/* title panel */}
            <div className="relative flex shrink-0 items-center justify-between gap-4 overflow-hidden rounded-[22px] bg-bg/70 px-5 py-4 text-ink ring-1 ring-inset ring-line sm:px-6 sm:py-5 xl:w-[230px] xl:flex-col xl:items-start xl:justify-between xl:py-6">
              <div
                className="pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full bg-red/50 blur-3xl"
                aria-hidden
              />
              <div className="relative">
                <h2 id="top5-title" className="font-serif text-2xl font-semibold leading-none tracking-tight sm:text-[28px] xl:text-[32px]">
                  Latest Top 5
                </h2>
                <p className="mt-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:text-[12px]">
                  The five newest stories
                </p>
              </div>
              <span className="relative inline-flex shrink-0 items-center gap-2 rounded-full bg-ink/[0.06] px-3 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] ring-1 ring-inset ring-ink/10">
                <span className="live-dot-red h-2 w-2 rounded-full bg-red" aria-hidden /> New
              </span>
            </div>

            {/* list */}
            <ol className="grid min-w-0 flex-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-5 xl:gap-3">
              {top.map((s) => (
                <li key={s.id} className="min-w-0 sm:last:col-span-2 xl:last:col-span-1">
                  <NewsCard s={s} variant="tile" compact className="h-full min-h-[168px] xl:min-h-[250px]" />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
