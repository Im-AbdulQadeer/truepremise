import { useRef } from "react";
import { byId, photo, timeAgo, type Category, type Story } from "../data";
import { articleHref, categoryHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { Chip, GoLink, IconArrow, IconClock, Img, Kicker, Reveal, SectionHeader } from "./ui";

type OnFilter = (f: Filter) => void;
const ids = (...n: number[]) => n.map(byId);

/* ---------- Cards ---------- */
function Overlay({ s, className, big = false }: { s: Story; className?: string; big?: boolean }) {
  return (
    <a
      href={articleHref(s.id)}
      className={cn("story-link group relative block overflow-hidden rounded-[28px] bg-black text-white", className)}
    >
      <Img
        src={photo(s.img, big ? 1100 : 700, big ? 900 : 560)}
        alt={s.title}
        className="absolute inset-0"
        imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <div className="mb-3 flex gap-2">
          <Chip solid to={categoryHref(s.cat)}>{s.cat}</Chip>
          <Chip to={regionHref(s.region)}>{s.region}</Chip>
        </div>
        <h3
          className={cn(
            "headline font-serif font-semibold leading-[1.1] tracking-tight text-balance",
            big ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl",
          )}
        >
          {s.title}
        </h3>
        {big && <p className="mt-3 hidden max-w-xl text-white/70 sm:block">{s.dek}</p>}
        <p className="mt-3 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/60">
          <IconClock className="h-3.5 w-3.5" /> {timeAgo(s.mins)} · {s.read} min
        </p>
      </div>
    </a>
  );
}

function Tile({ s, dark = false, aspect = "aspect-[4/3]" }: { s: Story; dark?: boolean; aspect?: string }) {
  return (
    <a href={articleHref(s.id)} className="story-link group block">
      <div className={cn("relative overflow-hidden rounded-3xl", aspect)}>
        <Img
          src={photo(s.img, 640, 480)}
          alt={s.title}
          className="absolute inset-0"
          imgClassName="transition-transform duration-[1000ms] group-hover:scale-110"
        />
        <div className="absolute left-3 top-3">
          <Chip to={categoryHref(s.cat)}>{s.cat}</Chip>
        </div>
      </div>
      <h3
        className={cn(
          "headline mt-4 font-serif text-[19px] font-medium leading-snug tracking-tight sm:text-xl",
          dark ? "text-white" : "text-ink",
        )}
      >
        {s.title}
      </h3>
      <p className={cn("mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em]", dark ? "text-white/50" : "text-muted")}>
        <GoLink to={regionHref(s.region)} className="hover:text-red">
          {s.region}
        </GoLink>{" "}
        · {timeAgo(s.mins)}
      </p>
    </a>
  );
}

function Row({ s, dark = false }: { s: Story; dark?: boolean }) {
  return (
    <a href={articleHref(s.id)} className="story-link group flex items-center gap-4 py-4">
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-red">
          <GoLink to={categoryHref(s.cat)} className="hover:underline hover:underline-offset-4">
            {s.cat}
          </GoLink>{" "}
          <span className={dark ? "text-white/50" : "text-muted"}>· {timeAgo(s.mins)}</span>
        </p>
        <h3 className={cn("headline font-serif text-[17px] font-medium leading-snug tracking-tight sm:text-lg", dark ? "text-white" : "text-ink")}>
          {s.title}
        </h3>
      </div>
      <Img
        src={photo(s.img, 220, 180)}
        alt=""
        className="h-[72px] w-[92px] shrink-0 rounded-2xl"
        imgClassName="transition-transform duration-700 group-hover:scale-110"
      />
    </a>
  );
}

/* ---------- 1. Politics & World (bento) ---------- */
export function PoliticsSection({ onFilter }: { onFilter: OnFilter }) {
  const [lead, ...rest] = ids(23, 24, 34, 35, 12);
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
          <Overlay s={lead} big className="h-[460px] sm:h-[560px] lg:h-full lg:min-h-[560px]" />
        </Reveal>
        <Reveal delay={100} className="lg:col-span-5">
          <div className="h-full rounded-[28px] border border-line glass px-5 py-2 sm:px-7">
            <div className="divide-y divide-line">
              {rest.map((s) => (
                <Row key={s.id} s={s} />
              ))}
            </div>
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
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-red"
        >
          See all <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
      <Tile s={lead} aspect="aspect-[16/10]" />
      <div className="mt-3 divide-y divide-line border-t border-line">
        {more.map((s) => (
          <Row key={s.id} s={s} />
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
                className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium transition hover:bg-white hover:text-black"
              >
                Technology
              </button>
              <button
                onClick={() => onFilter({ kind: "cat", value: "Science" })}
                className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium transition hover:bg-white hover:text-black"
              >
                Science
              </button>
            </div>
          </div>
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((s, n) => (
              <div key={s.id} className={cn(n % 2 === 1 && "lg:mt-10")}>
                <Tile s={s} dark aspect="aspect-[3/4]" />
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
  const rest = ids(37, 11, 22);
  return (
    <section id="sec-security" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <SectionHeader
        eyebrow="Security & Defence"
        title="Conflict, cyber attacks and defence"
        action="All security"
        onAction={() => onFilter({ kind: "cat", value: "Security" })}
      />
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <Reveal className="order-2 lg:order-1 lg:col-span-5">
          <div className="h-full rounded-[28px] border border-line glass px-5 py-2 sm:px-7">
            <div className="divide-y divide-line">
              {rest.map((s) => (
                <Row key={s.id} s={s} />
              ))}
            </div>
            <button
              onClick={() => onFilter({ kind: "cat", value: "Defence" })}
              className="group my-4 inline-flex items-center gap-2 text-sm font-semibold text-red"
            >
              More from Defence <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </Reveal>
        <Reveal delay={100} className="order-1 lg:order-2 lg:col-span-7">
          <Overlay s={lead} big className="h-[420px] sm:h-[520px] lg:h-full lg:min-h-[520px]" />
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
            className="hidden rounded-full border border-line glass px-4 py-2 text-sm font-medium transition hover:border-red/60 md:block"
          >
            Health
          </button>
          <button
            onClick={() => onFilter({ kind: "cat", value: "Environment" })}
            className="hidden rounded-full border border-line glass px-4 py-2 text-sm font-medium transition hover:border-red/60 md:block"
          >
            Environment
          </button>
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="grid h-11 w-11 place-items-center rounded-full border border-line glass transition hover:bg-ink hover:text-bg">
            <IconArrow className="h-4 w-4 rotate-180" />
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="grid h-11 w-11 place-items-center rounded-full border border-line glass transition hover:bg-ink hover:text-bg">
            <IconArrow className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-3 px-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:px-0">
        {items.map((s) => (
          <div key={s.id} className="w-[78%] shrink-0 snap-start sm:w-[380px]">
            <div className="card-glow h-full rounded-[28px] border border-line glass p-3 pb-6">
              <Tile s={s} aspect="aspect-[4/5]" />
              <p className="mt-3 line-clamp-2 px-1 text-sm leading-relaxed text-muted">{s.dek}</p>
            </div>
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
          <Overlay s={lead} big className="h-[440px] sm:h-[520px] lg:h-full" />
        </Reveal>
        {rest.map((s, n) => (
          <Reveal key={s.id} delay={80 * (n + 1)}>
            <div className="card-glow h-full rounded-[28px] border border-line glass p-3 pb-5">
              <Tile s={s} aspect="aspect-[16/10]" />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
