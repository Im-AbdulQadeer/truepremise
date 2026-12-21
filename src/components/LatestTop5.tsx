import { STORIES, newestFirst } from "../data";
import { Reveal, StoryCard } from "./ui";

/** The five newest stories: a title row, then five clean cards with room to breathe. */
export function LatestTop5() {
  const top = [...STORIES].sort(newestFirst).slice(0, 5);
  if (top.length === 0) return null;

  return (
    <section id="latest-top-5" className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 lg:px-8" aria-labelledby="top5-title">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] border border-line glass p-4 sm:rounded-[32px] sm:p-6">
          <div className="relative mb-4 flex items-center justify-between gap-4 px-1 sm:mb-5">
            <div>
              <h2 id="top5-title" className="font-serif text-2xl font-semibold leading-none tracking-tight sm:text-[28px]">
                Latest Top 5
              </h2>
              <p className="mt-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:text-[12px]">
                The five newest stories
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">
              <span className="live-dot-red h-2 w-2 rounded-full bg-red" aria-hidden /> New
            </span>
          </div>

          <ol className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-5 xl:gap-4">
            {top.map((s) => (
              <li key={s.id} className="min-w-0 sm:last:col-span-2 xl:last:col-span-1">
                <StoryCard s={s} />
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}
