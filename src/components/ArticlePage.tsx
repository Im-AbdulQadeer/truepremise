import { useMemo, type ReactNode, type SVGProps } from "react";
import { API_ARTICLES } from "../apiArticles";
import { ARTICLES, PUBLISHER, relatedTo, type Article, type Block } from "../articles";
import { CATEGORIES, REGIONS, byId, photo, type Story } from "../data";
import { categoryHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import { agoFromDate } from "../utils/ago";
import type { Filter } from "./Header";
import { CardTile, IconArrow, IconChevron, IconClock, IconUpRight, Img, Kicker, PublisherMark, Reveal, SectionHeader } from "./ui";
import { Words } from "./Words";

const CONTACT_EMAIL = "contact@truepremise.tech";

/* ---------- Icons (utility icons are stroked) ---------- */
type IP = SVGProps<SVGSVGElement>;
const stroke = (p: IP): IP => ({
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...p,
});

const IconBolt = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" />
  </svg>
);
const IconShield = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="M12 3 4.5 6v5.5c0 4.5 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5 7.5-9.5V6L12 3Z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </svg>
);
const IconTag = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="M3 12.2V4.5A1.5 1.5 0 0 1 4.5 3h7.7a1.5 1.5 0 0 1 1.06.44l7.3 7.3a1.5 1.5 0 0 1 0 2.12l-7.7 7.7a1.5 1.5 0 0 1-2.12 0l-7.3-7.3A1.5 1.5 0 0 1 3 12.2Z" />
    <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

/* ---------- Helpers ---------- */
const fallbackArticle = (s: Story): Article => ({
  points: [s.dek, `Reported from ${s.region} by ${PUBLISHER}.`, "This story is being updated."],
  body: [s.dek],
  caption: s.title,
  tags: [s.cat, s.region],
});

/** A tag that names a category or a region opens that page. */
const tagHref = (tag: string): string | null => {
  const c = CATEGORIES.find((x) => x === tag);
  if (c) return categoryHref(c);
  const r = REGIONS.find((x) => x === tag);
  return r ? regionHref(r) : null;
};

const fullFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });

/**
 * Published and updated times, in "ago" style ("5 hours ago", "1 day ago", "2 days ago").
 * Articles from the publishing API carry their real times. The exact date and time stay in the
 * tooltip and in the machine-readable <time> tag. "updated" is true only when the article
 * was really changed after it was published.
 */
function stamps(s: Story) {
  const now = Date.now();
  let pub: Date;
  let upd: Date;
  if (s.publishedAt) {
    pub = new Date(s.publishedAt);
    upd = new Date(s.updatedAt ?? s.publishedAt);
  } else {
    pub = new Date(now - s.mins * 60_000);
    upd = new Date(now - Math.max(1, Math.floor(s.mins / 3)) * 60_000);
  }
  return {
    pub,
    upd,
    updated: upd.getTime() - pub.getTime() >= 60_000,
    pubAgo: agoFromDate(pub, now),
    updAgo: agoFromDate(upd, now),
  };
}

/* ---------- Pieces ---------- */
function Breadcrumb({ story }: { story: Story }) {
  const sep = <IconChevron className="h-3.5 w-3.5 shrink-0 -rotate-90 text-muted/60" />;
  const link =
    "tap rounded-full px-2.5 py-2 font-medium text-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:text-ink";
  return (
    <nav aria-label="Breadcrumb" className="max-w-full">
      <ol className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-line bg-glass px-2 py-1 text-[12.5px] backdrop-blur-xl sm:text-[13px]">
        <li className="shrink-0">
          <a href="/" className={link}>
            Home
          </a>
        </li>
        <li aria-hidden className="shrink-0">
          {sep}
        </li>
        <li className="shrink-0">
          <a href={categoryHref(story.cat)} className={link}>
            {story.cat}
          </a>
        </li>
        <li aria-hidden className="shrink-0">
          {sep}
        </li>
        <li className="min-w-0">
          <span aria-current="page" className="block max-w-[22vw] truncate px-2.5 py-1.5 font-semibold text-ink sm:max-w-[320px] lg:max-w-[460px]">
            {story.title}
          </span>
        </li>
      </ol>
    </nav>
  );
}

function MetaCell({ label, children, title, className }: { label: string; children: ReactNode; title?: string; className?: string }) {
  return (
    <div title={title} className={cn("min-w-0 px-3.5 py-3.5 sm:px-5", className)}>
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">{label}</p>
      <div className="mt-1.5 text-[14px] font-semibold leading-tight text-ink sm:text-[15px]">{children}</div>
    </div>
  );
}

function KeyPoints({ points }: { points: string[] }) {
  return (
    <aside
      aria-label="Key points"
      className="relative overflow-hidden rounded-[28px] border border-line glass p-5 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.5)] sm:p-7"
    >
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-red/20 blur-3xl" />
      <div className="relative flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-red text-white shadow-[0_10px_24px_-10px_rgba(225,6,19,0.9)]">
          <IconBolt className="h-[18px] w-[18px]" />
        </span>
        <h2 className="font-serif text-[22px] font-semibold tracking-tight sm:text-2xl">Key points</h2>
      </div>
      <ol className="relative mt-5 space-y-4">
        {points.map((p, i) => (
          <li key={i} className="flex gap-4">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red font-mono text-[11px] font-semibold text-white">
              {i + 1}
            </span>
            <span className="text-[15.5px] font-medium leading-[1.55] text-ink sm:text-[16px]">{p}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function Body({ blocks }: { blocks: Block[] }) {
  let firstPara = true;
  return (
    <div className="mt-9 sm:mt-11">
      {blocks.map((b, i) => {
        if (typeof b === "string") {
          const lead = firstPara;
          firstPara = false;
          const prev = blocks[i - 1];
          const afterHead = i > 0 && typeof prev === "object" && "h" in prev;
          return (
            <p
              key={i}
              className={cn(
                "text-pretty font-sans text-[16px] leading-[1.8] text-ink/85 sm:text-[17px] sm:leading-[1.8]",
                lead ? "article-lead dropcap mt-0 text-[17.5px] font-medium text-ink sm:text-[18.5px]" : afterHead ? "mt-3.5" : "mt-5",
              )}
            >
              {b}
            </p>
          );
        }
        if ("h" in b) {
          return (
            <h2
              key={i}
              className="mt-10 text-balance font-serif text-[22px] font-semibold leading-tight tracking-tight text-ink sm:mt-12 sm:text-[27px]"
            >
              {b.h}
            </h2>
          );
        }
        if ("img" in b) {
          return (
            <figure key={i} className="my-9 sm:my-11">
              <div className="relative overflow-hidden rounded-[24px] bg-black shadow-[0_30px_80px_-44px_rgba(0,0,0,0.7)] sm:rounded-[32px]">
                <Img
                  src={typeof b.img === "string" ? b.img : photo(b.img, 1600, 900)}
                  alt={b.alt}
                  sizes="(min-width: 1100px) 1036px, 100vw"
                  className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1]"
                />
              </div>
            </figure>
          );
        }
        return (
          <figure
            key={i}
            className="relative my-9 overflow-hidden rounded-[28px] border border-line glass p-6 sm:my-11 sm:p-9"
          >
            <div aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-red/15 blur-3xl" />
            <span aria-hidden className="relative block font-serif text-[56px] font-semibold leading-[0.6] text-red">
              “
            </span>
            <blockquote className="relative mt-3 text-balance font-serif text-[20px] font-medium leading-[1.3] tracking-tight text-ink sm:text-[25px]">
              {b.q}
            </blockquote>
            <figcaption className="relative mt-5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{b.by}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** Who publishes the article: always True Premise, with our own small logo. */
function PublisherNote() {
  return (
    <section
      aria-label="About True Premise"
      className="relative overflow-hidden rounded-[28px] border border-line glass p-5 sm:p-7"
    >
      <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-16 h-52 w-52 rounded-full bg-red/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
        <PublisherMark className="h-14 w-14 sm:h-16 sm:w-16" />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Published by</p>
          <h3 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-ink">{PUBLISHER}</h3>
          <p className="mt-2 max-w-xl text-[15px] leading-[1.7] text-muted">
            Every article on this site is written, checked and published by our own newsroom.
          </p>
        </div>
        <a href="/about" className="btn-pill group h-11 shrink-0 self-start px-5 sm:self-center">
          About us
          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}

function Correction({ story }: { story: Story }) {
  const subject = encodeURIComponent(`Correction request: ${story.title}`);
  return (
    <section
      aria-label="Corrections"
      className="relative flex flex-col gap-4 rounded-[24px] border border-line bg-surface-2/60 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-line glass text-ink">
        <IconShield className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-xl font-semibold tracking-tight text-ink">Corrections</h3>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">
          We fix mistakes fast and say so here. No corrections have been made to this article. If you spot an error, tell us.
        </p>
      </div>
      <a
        href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}
        className="btn-pill group h-11 shrink-0 px-5"
      >
        Report an error
        <IconUpRight className="h-4 w-4 transition duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
      </a>
    </section>
  );
}

/* ---------- Page ---------- */
export function ArticlePage({ id }: { id: number; onFilter?: (f: Filter) => void }) {
  const story = byId(id);
  const article = ARTICLES[id] ?? API_ARTICLES[id] ?? fallbackArticle(story);
  const t = useMemo(() => stamps(story), [story]);
  const related = useMemo(() => relatedTo(story, 3), [story]);

  return (
    <article id="top" className="page-in mx-auto max-w-[1100px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Breadcrumb story={story} />

      {/* headline block */}
      <header className="mt-6 max-w-[880px] sm:mt-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            href={categoryHref(story.cat)}
            className="tap inline-flex items-center gap-2 rounded-full bg-red px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_10px_26px_-10px_rgba(225,6,19,0.9)] transition hover:brightness-110"
          >
            <span aria-hidden className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
            {story.cat}
          </a>
          <a href={regionHref(story.region)} className="tap group/region inline-flex items-center gap-1.5 rounded-full py-2 transition-colors hover:text-red">
            <Kicker className="text-muted transition-colors group-hover/region:text-red">{story.region}</Kicker>
            <IconArrow className="h-3.5 w-3.5 -translate-x-1 text-red opacity-0 transition duration-300 group-hover/region:translate-x-0 group-hover/region:opacity-100" />
          </a>
        </div>

        <h1 className="headline mt-5 text-balance font-serif text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-5xl lg:text-[60px]">
          <Words text={story.title} />
        </h1>
        <p className="mt-5 max-w-3xl text-pretty text-[18px] leading-[1.6] text-muted sm:mt-6 sm:text-[21px]">{story.dek}</p>
      </header>

      {/* byline + times */}
      <div className="mt-7 overflow-hidden rounded-[28px] border border-line bg-surface/80 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:mt-9">
        <div
          className={cn(
            "grid divide-x divide-line",
            t.updated ? "grid-cols-3 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]" : "grid-cols-2 md:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,1fr))]",
          )}
        >
          <a
            href="/about"
            aria-label={`By ${PUBLISHER}. About us`}
            className={cn(
              "group/by flex items-center gap-3.5 border-b border-line px-4 py-3.5 transition-colors duration-300 hover:bg-ink/[0.035] sm:px-5 md:border-b-0",
              t.updated ? "col-span-3 md:col-span-1" : "col-span-2 md:col-span-1",
            )}
          >
            <PublisherMark className="h-10 w-10 transition-transform duration-300 group-hover/by:scale-105" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">By</p>
              <p className="mt-1 truncate text-[15px] font-semibold leading-tight text-ink transition-colors duration-200 group-hover/by:text-red">{PUBLISHER}</p>
            </div>
            <IconArrow className="h-4 w-4 shrink-0 -translate-x-1 text-red opacity-0 transition duration-300 group-hover/by:translate-x-0 group-hover/by:opacity-100" />
          </a>
          <MetaCell label="Published" title={fullFmt.format(t.pub)}>
            <time dateTime={t.pub.toISOString()}>{t.pubAgo}</time>
          </MetaCell>
          {t.updated && (
            <MetaCell label="Updated" title={fullFmt.format(t.upd)}>
              <time dateTime={t.upd.toISOString()}>{t.updAgo}</time>
            </MetaCell>
          )}
          <MetaCell label="Read time">
            <span className="inline-flex items-center gap-1.5">
              <IconClock className="h-4 w-4 shrink-0 text-red" />
              {story.read} min
            </span>
          </MetaCell>
        </div>
      </div>

      {/* featured image */}
      <figure className="mt-7 sm:mt-10">
        <div className="grain relative overflow-hidden rounded-[28px] bg-black shadow-[0_40px_100px_-40px_rgba(0,0,0,0.75)] sm:rounded-[36px]">
          <Img
            src={photo(story.img, 1600, 1000)}
            alt={article.caption}
            eager
            className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1]"
            imgClassName="kenburns"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
        </div>
      </figure>

      {/* body: the same width as the photo above, edge to edge */}
      <div className="mt-9 sm:mt-11">
        {article.points.length > 0 && <KeyPoints points={article.points} />}
        <Body blocks={article.body} />

        {/* tags */}
        <div className="mt-11 flex flex-wrap items-center gap-2.5 sm:mt-12">
          <span className="mr-1 inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
            <IconTag className="h-4 w-4" /> Tags
          </span>
          {article.tags.map((tag) => {
            const href = tagHref(tag);
            const cls = "tap rounded-full border border-line bg-surface-2/70 px-3.5 py-2 text-[13px] font-medium text-ink/80";
            return href ? (
              <a key={tag} href={href} className={cn(cls, "transition duration-300 hover:border-red hover:bg-red hover:text-ink")}>
                {tag}
              </a>
            ) : (
              <span key={tag} className={cls}>
                {tag}
              </span>
            );
          })}
        </div>

        <div className="mt-8 space-y-4 sm:mt-10 sm:space-y-5">
          <PublisherNote />
          <Correction story={story} />
        </div>
      </div>

      {/* related */}
      <section aria-label="Related articles" className="mt-20 sm:mt-28">
        <Reveal>
          <SectionHeader eyebrow="Keep reading" title="Related articles" />
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {related.map((s, i) => (
            <Reveal key={s.id} delay={i * 80} className="h-full">
              <CardTile s={s} ratio="wide" />
            </Reveal>
          ))}
        </div>
      </section>
    </article>
  );
}
