import type { ReactNode } from "react";
import { highlightParts } from "../search";
import { timeAgo, photo, type Story } from "../data";
import { articleHref, categoryHref } from "../router";
import { cn } from "../utils/cn";
import { AuthorLink, GoLink, IconArrow, IconClock, Img, Reveal } from "./ui";

/** Headline with the searched words softly highlighted (no underline, a light red wash). */
function Headline({ text, q }: { text: string; q?: string }) {
  if (!q || !q.trim()) return <>{text}</>;
  return (
    <>
      {highlightParts(text, q).map((p, i) =>
        p.hit ? (
          <mark key={i} className="rounded-md bg-red/15 px-0.5 text-inherit">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

/**
 * One article in a clean list: photo, topic and time, headline, summary, author.
 * The whole row opens the article. The topic and the author name open their own pages.
 */
export function StoryRow({ s, q }: { s: Story; q?: string }) {
  return (
    <a
      href={articleHref(s.id)}
      className="story-link group relative isolate flex items-stretch gap-3.5 overflow-hidden rounded-[22px] border border-line glass p-2.5 shadow-[0_24px_60px_-44px_rgba(0,0,0,0.55)] sm:gap-6 sm:rounded-[28px] sm:p-3"
    >
      <Img
        src={photo(s.img, 448, 304)}
        alt=""
        sizes="(min-width: 640px) 224px, 104px"
        className="h-[104px] w-[104px] shrink-0 rounded-[16px] sm:h-[148px] sm:w-[224px] sm:rounded-[20px]"
        imgClassName="transition-transform duration-[1200ms] ease-out md:group-hover:scale-[1.06]"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-0.5 pr-1 sm:gap-2.5 sm:pr-3">
        <div className="flex min-w-0 items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:text-[10.5px]">
          <GoLink to={categoryHref(s.cat)} className="shrink-0 font-semibold text-red hover:text-ink">
            {s.cat}
          </GoLink>
          <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-muted/50" />
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <IconClock className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
            <span className="truncate">{timeAgo(s.mins)}</span>
          </span>
          <span aria-hidden className="hidden h-1 w-1 shrink-0 rounded-full bg-muted/50 min-[420px]:block" />
          <span className="hidden min-w-0 truncate min-[420px]:block">{s.region}</span>
        </div>
        <h3 className="headline line-clamp-3 text-pretty font-serif text-[17px] font-semibold leading-[1.18] tracking-tight text-ink sm:text-[24px] sm:leading-[1.12]">
          <Headline text={s.title} q={q} />
        </h3>
        <p className="hidden max-w-2xl text-[14.5px] leading-relaxed text-muted sm:line-clamp-2 sm:block">{s.dek}</p>
        <div className="mt-0.5 flex min-w-0 items-center gap-3">
          <AuthorLink name={s.author} tone="page" className="min-w-0" />
          <span className="hidden shrink-0 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted sm:inline">{s.read} min read</span>
        </div>
      </div>
      <span
        aria-hidden
        className="mr-1 hidden h-11 w-11 shrink-0 self-center place-items-center rounded-full border border-line-strong text-ink transition duration-300 group-hover:border-red group-hover:bg-red group-hover:text-white sm:grid"
      >
        <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}

export function StoryList({ items, q }: { items: Story[]; q?: string }) {
  return (
    <ol className="space-y-3 sm:space-y-4">
      {items.map((s, i) => (
        <Reveal as="li" key={s.id} delay={Math.min(i, 4) * 50}>
          <StoryRow s={s} q={q} />
        </Reveal>
      ))}
    </ol>
  );
}

/** The glass masthead used at the top of the search and author pages. Same look as topic pages. */
export function Masthead({ decor, children, className }: { decor?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <header
      className={cn(
        "grain relative isolate mt-5 overflow-hidden rounded-[30px] border border-line glass p-5 shadow-[0_40px_100px_-60px_rgba(0,0,0,0.6)] sm:mt-7 sm:rounded-[40px] sm:p-10 lg:p-12",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-28 -z-10 h-72 w-96 rounded-full bg-red/20 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-72 w-96 rounded-full bg-silver/20 blur-[120px]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] dark:opacity-30"
        style={{
          backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "linear-gradient(180deg, #000, transparent 85%)",
          WebkitMaskImage: "linear-gradient(180deg, #000, transparent 85%)",
        }}
      />
      {decor}
      {children}
    </header>
  );
}

/** A small stat box, the same as on topic pages. */
export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-surface/60 px-3.5 py-3 backdrop-blur-xl sm:px-5 sm:py-4">
      <p className="truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted sm:text-[10px]">{label}</p>
      <p className="mt-1.5 whitespace-nowrap font-serif text-[21px] font-semibold leading-none tracking-tight text-ink sm:text-[24px]">{value}</p>
    </div>
  );
}
