import { useRef } from "react";
import { byId, type Category, type Story } from "../data";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { IconArrow, Kicker, NewsCard, Reveal, SectionHeader } from "./ui";

type OnFilter = (f: Filter) => void;
const ids = (...n: number[]) => n.map(byId);

/* Every news box on the homepage is a NewsCard: the news photo is the background,
   one meta row (category + time), then the headline. See ui.tsx. */

/* ---------- 1. Politics & World (bento) ---------- */
export function PoliticsSection({ onFilter }: { onFilter: OnFilter }) {
  const [lead, ...rest] = ids(23, 24, 34, 35, 12, 13);
  return (
    <section id="sec-politics" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <SectionHeader
        eyebrow="Politics & World"
        title="Who holds power, and what they do with it"
        action="All politics"
        onAction={() => onFilter({ kind: "cat", value: "Politics" })}
      />
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <Reveal className="lg:col-span-7">
          <NewsCard s={lead} variant="feature" cta className="h-[460px] sm:h-[560px] lg:h-full lg:min-h-[560px]" />
        </Reveal>
        <Reveal delay={100} className="lg:col-span-5">
          <div className="flex h-full flex-col gap-3 rounded-[28px] border border-line glass p-3 sm:p-4">
            {rest.map((s) => (
              <NewsCard key={s.id} s={s} variant="row" className="flex-1" />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 2. Business & Economy (duo) ---------- */
function DuoPanel({ cat, lead, more, onFilter }: { cat: Category; lead: Story; more: Story[]; onFilter: OnFilter }) {
  return (
    <div className="flex h-full flex-col rounded-[32px] border border-line glass p-5 sm:p-7">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-serif text-2xl font-semibold tracking-tight">{cat}</h3>
        <button
          onClick={() => onFilter({ kind: "cat", value: cat })}
          className="btn-pill group px-4 py-2.5"
        >
          See all <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
      <NewsCard s={lead} variant="tile" className="aspect-[16/10]" />
      <div className="mt-3 flex flex-1 flex-col gap-3">
        {more.map((s) => (
          <NewsCard key={s.id} s={s} variant="row" className="flex-1" />
        ))}
      </div>
    </div>
  );
}

export function EconomySection({ onFilter }: { onFilter: OnFilter }) {
  return (
    <section id="sec-business" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <SectionHeader eyebrow="Business & Economy" title="Where the money is going" />
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Reveal>
          <DuoPanel cat="Business" lead={byId(15)} more={ids(29, 3)} onFilter={onFilter} />
        </Reveal>
        <Reveal delay={100}>
          <DuoPanel cat="Economy" lead={byId(8)} more={ids(28, 31)} onFilter={onFilter} />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 3. Technology & Science (dark frontier) ---------- */
export function FrontierSection({ onFilter }: { onFilter: OnFilter }) {
  const items = ids(16, 17, 18, 4);
  return (
    <section id="sec-technology" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <Reveal>
        <div className="grain relative isolate overflow-hidden rounded-[32px] bg-[#050506]/90 backdrop-blur-xl p-5 text-white sm:rounded-[44px] sm:p-10 lg:p-14">
          <div className="absolute -left-32 -top-32 -z-10 h-[420px] w-[420px] rounded-full bg-red/30 blur-[120px]" />
          <div className="absolute -bottom-40 right-0 -z-10 h-[420px] w-[520px] rounded-full bg-white/10 blur-[140px]" />
          <div
            className="absolute inset-0 -z-10 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "linear-gradient(180deg, #000, transparent 85%)",
              WebkitMaskImage: "linear-gradient(180deg, #000, transparent 85%)",
            }}
          />
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-5xl">
                What's <span className="italic text-silver-grad">new</span> in tech and science
              </h2>
              <Kicker className="mt-3.5 sm:mt-4">Technology & Science</Kicker>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onFilter({ kind: "cat", value: "Technology" })}
                className="btn-pill btn-pill-light px-5 py-2.5"
              >
                Technology
              </button>
              <button
                onClick={() => onFilter({ kind: "cat", value: "Science" })}
                className="btn-pill btn-pill-light px-5 py-2.5"
              >
                Science
              </button>
            </div>
          </div>
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((s, n) => (
              <div key={s.id} className={cn(n % 2 === 1 && "lg:mt-10")}>
                <NewsCard s={s} variant="tile" className="aspect-[3/4]" />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- 4. Security & Defence (bento mirrored) ---------- */
export function SecuritySection({ onFilter }: { onFilter: OnFilter }) {
  const lead = byId(32);
  const rest = ids(37, 11, 22, 5);
  return (
    <section id="sec-security" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <SectionHeader
        eyebrow="Security & Defence"
        title="Conflict, cyber attacks and defence"
        action="All Security News"
        onAction={() => onFilter({ kind: "cat", value: "Security" })}
      />
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <Reveal className="order-2 lg:order-1 lg:col-span-5">
          <div className="flex h-full flex-col gap-3 rounded-[28px] border border-line glass p-3 sm:p-4">
            {rest.map((s) => (
              <NewsCard key={s.id} s={s} variant="row" className="flex-1" />
            ))}
            <button
              onClick={() => onFilter({ kind: "cat", value: "Defence" })}
              className="btn-pill group mt-1 self-start px-5 py-2.5"
            >
              More from Defence <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </Reveal>
        <Reveal delay={100} className="order-1 lg:order-2 lg:col-span-7">
          <NewsCard s={lead} variant="feature" cta className="h-[420px] sm:h-[520px] lg:h-full lg:min-h-[520px]" />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 5. Health & Environment (rail) ---------- */
export function RailSection({ onFilter }: { onFilter: OnFilter }) {
  const ref = useRef<HTMLDivElement>(null);
  const items = ids(7, 2, 19, 14, 21, 20);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 420, behavior: "smooth" });
  return (
    <section id="sec-health" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Health and the planet</h2>
          <Kicker className="mt-3 sm:mt-3.5">Health & Environment</Kicker>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onFilter({ kind: "cat", value: "Health" })}
            className="btn-pill hidden px-4 py-2.5 md:inline-flex"
          >
            Health
          </button>
          <button
            onClick={() => onFilter({ kind: "cat", value: "Environment" })}
            className="btn-pill hidden px-4 py-2.5 md:inline-flex"
          >
            Environment
          </button>
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="btn-pill h-11 w-11 p-0">
            <IconArrow className="h-4 w-4 rotate-180" />
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="btn-pill h-11 w-11 p-0">
            <IconArrow className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-3 px-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:px-0">
        {items.map((s) => (
          <div key={s.id} className="w-[78%] shrink-0 snap-start sm:w-[380px]">
            <NewsCard s={s} variant="tile" dek className="aspect-[4/5]" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 6. Society, Culture & Others (mosaic) ---------- */
export function CultureSection({ onFilter }: { onFilter: OnFilter }) {
  const lead = byId(9);
  const rest = ids(10, 26, 30, 36);
  return (
    <section id="sec-culture" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <SectionHeader
        eyebrow="Society, Culture & More"
        title="How people live today"
        action="All culture"
        onAction={() => onFilter({ kind: "cat", value: "Culture" })}
      />
      <div className="grid gap-4 lg:grid-cols-4 lg:grid-rows-2 lg:gap-5">
        <Reveal className="lg:col-span-2 lg:row-span-2">
          <NewsCard s={lead} variant="feature" cta className="h-[440px] sm:h-[520px] lg:h-full" />
        </Reveal>
        {rest.map((s, n) => (
          <Reveal key={s.id} delay={80 * (n + 1)}>
            <NewsCard s={s} variant="tile" className="h-full min-h-[240px]" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
