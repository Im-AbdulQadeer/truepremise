import { useEffect, useMemo, useRef, useState, type ReactNode, type SVGProps } from "react";
import { relatedTo, bioFor } from "../articles";
import { photo, timeAgo } from "../data";
import { LIVE, liveStory, type LiveData } from "../liveblog";
import type { Story } from "../data";
import { LIVE_HREF, articleHref, articlePath, authorHref, categoryHref, regionHref } from "../router";
import { SITE_URL } from "../seo";
import { cn } from "../utils/cn";
import { AuthorLink, Avatar, Chip, IconArrow, IconCheck, IconChevron, IconClock, Img, NewsCard, Reveal, SectionHeader } from "./ui";
import { Words } from "./Words";

/* ---------- Icons ---------- */
type IP = SVGProps<SVGSVGElement>;
const fill = (p: IP): IP => ({ width: 20, height: 20, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true, ...p });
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

const IconWhatsApp = (p: IP) => (
  <svg {...fill(p)}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);
const IconX = (p: IP) => (
  <svg {...fill(p)}>
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
);
const IconFacebook = (p: IP) => (
  <svg {...fill(p)}>
    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.931-1.956 1.887v2.263h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
  </svg>
);
const IconLinkedIn = (p: IP) => (
  <svg {...fill(p)}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);
const IconLink = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);
const IconShare = (p: IP) => (
  <svg {...stroke(p)}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
  </svg>
);
const IconBolt = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" />
  </svg>
);
const IconPulse = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
  </svg>
);

/* ---------- Time helpers ---------- */
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const agoLabel = (ms: number) => {
  const m = Math.max(0, Math.floor(ms / 60_000));
  return m < 1 ? "Just now" : timeAgo(m);
};
const stamp = (d: Date, now: number) => {
  const today = new Date(now);
  const yesterday = new Date(now - 86_400_000);
  return sameDay(d, today) ? "Today" : sameDay(d, yesterday) ? "Yesterday" : dateFmt.format(d);
};

function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };
  return { copied, copy };
}

/* ---------- Share ---------- */
function ShareButtons({ headline, path }: { headline: string; path: string }) {
  const { copied, copy } = useCopy();
  const url = `${SITE_URL}${path}`;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(`Live: ${headline}`);
  const items = [
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: <IconWhatsApp className="h-[18px] w-[18px]" /> },
    { key: "x", label: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, icon: <IconX className="h-[16px] w-[16px]" /> },
    { key: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <IconFacebook className="h-[18px] w-[18px]" /> },
    { key: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <IconLinkedIn className="h-[17px] w-[17px]" /> },
  ];
  const base = "btn-pill group h-11 w-11 px-0 text-[13.5px] font-medium sm:w-auto sm:px-4";
  return (
    <div role="group" aria-label="Share this live blog" className="flex flex-wrap gap-2">
      {items.map((it) => (
        <a
          key={it.key}
          href={it.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${it.label}`}
          title={`Share on ${it.label}`}
          className={base}
        >
          {it.icon}
          <span className="hidden sm:inline">{it.label}</span>
        </a>
      ))}
      <button
        type="button"
        onClick={() => copy(url)}
        aria-label={copied ? "Link copied" : "Copy link"}
        title="Copy link"
        className={cn(base, copied && "border-red bg-red")}
      >
        {copied ? <IconCheck className="h-[18px] w-[18px]" /> : <IconLink className="h-[18px] w-[18px]" />}
        <span className="hidden sm:inline">{copied ? "Copied" : "Copy link"}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}

/* ---------- Pieces ---------- */
function LiveBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/55 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_10px_30px_-10px_rgba(225,6,19,0.8)] backdrop-blur-xl",
        className,
      )}
    >
      <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red shadow-[0_0_10px_rgba(255,40,55,0.9)]" />
      Live
    </span>
  );
}

function Breadcrumb() {
  const link = "tap rounded-full px-2.5 py-2 font-medium text-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:text-ink";
  return (
    <nav aria-label="Breadcrumb" className="max-w-full">
      <ol className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-line bg-glass px-2 py-1 text-[12.5px] backdrop-blur-xl sm:text-[13px]">
        <li className="shrink-0">
          <a href="/" className={link}>
            Home
          </a>
        </li>
        <li aria-hidden className="shrink-0">
          <IconChevron className="h-3.5 w-3.5 shrink-0 -rotate-90 text-muted/60" />
        </li>
        <li className="min-w-0">
          <span aria-current="page" className="flex items-center gap-2 px-2.5 py-1.5 font-semibold text-ink">
            <span aria-hidden className="live-dot-red h-1.5 w-1.5 rounded-full bg-red" />
            Live
          </span>
        </li>
      </ol>
    </nav>
  );
}

function MetaCell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 px-3.5 py-3.5 sm:px-5", className)}>
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">{label}</p>
      <div className="mt-1.5 text-[14px] font-semibold leading-tight text-ink sm:text-[15px]">{children}</div>
    </div>
  );
}

function KeyPoints({ points }: { points: string[] }) {
  return (
    <aside
      aria-label="Key points"
      className="relative overflow-hidden rounded-[28px] border border-line glass p-5 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.5)] sm:p-6"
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
          <li key={i} className="flex gap-3.5">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red font-mono text-[10.5px] font-semibold text-white">
              {i + 1}
            </span>
            <span className="text-[15.5px] font-medium leading-[1.55] text-ink">{p}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

/* ---------- Page ---------- */
/**
 * Without props this is the /live page. A live article from the publishing API passes its own
 * story and data, and the page opens at the address of that article.
 */
export function LiveBlogPage({ data = LIVE, story: ownStory }: { data?: LiveData; story?: Story } = {}) {
  const story = ownStory ?? liveStory();
  const live = data;
  const sharePath = ownStory ? articlePath(ownStory) : LIVE_HREF;
  const latest = useMemo(() => live.updates.reduce((a, b) => (b.mins < a.mins ? b : a)), [live]);
  const bio = bioFor(latest.author);
  const base = useMemo(() => Date.now(), []);
  const [now, setNow] = useState(base);
  const related = useMemo(() => relatedTo(story, 3), [story]);

  // Keeps every "min ago" label fresh while the page stays open.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const when = (mins: number) => new Date(base - mins * 60_000);
  const latestAt = when(latest.mins);
  const liveFor = Math.max(...live.updates.map((u) => u.mins));
  const liveForLabel = liveFor >= 60 ? `${Math.round(liveFor / 60)} hours` : `${liveFor} min`;

  return (
    <article id="top" className="page-in mx-auto max-w-[1200px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Breadcrumb />

      {/* headline block */}
      <header className="grain relative mt-5 overflow-hidden rounded-[28px] bg-black text-white shadow-[0_40px_100px_-40px_rgba(0,0,0,0.75)] sm:mt-6 sm:rounded-[36px]">
        <Img src={photo(story.img, 1600, 1000)} alt={story.title} eager className="absolute inset-0" imgClassName="kenburns" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/25" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-red/30 blur-3xl" />

        <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-5 pt-24 sm:min-h-[500px] sm:p-10 lg:min-h-[560px] lg:p-14">
          <div className="flex flex-wrap items-center gap-2.5">
            <LiveBadge />
            <Chip to={categoryHref(story.cat)}>{story.cat}</Chip>
            <Chip to={regionHref(story.region)}>{story.region}</Chip>
            <span className="ml-1 hidden items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/70 sm:inline-flex">
              <IconPulse className="h-4 w-4 text-red" />
              Updating now
            </span>
          </div>

          <h1 className="headline mt-5 max-w-4xl text-balance font-serif text-[32px] font-semibold leading-[1.06] tracking-[-0.022em] sm:text-5xl lg:text-[58px]">
            <Words text={live.headline} />
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[16.5px] leading-[1.6] text-white/75 sm:mt-5 sm:text-[19px]">{live.summary}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href="#updates" className="btn-pill btn-pill-light group h-11 px-5">
              Jump to updates
              <IconArrow className="h-4 w-4 rotate-90 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            {!ownStory && (
              <a href={articleHref(story.id)} className="btn-pill btn-pill-light group h-11 px-5">
                Read the full report
                <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* author, updated time and counters: follow the newest update */}
      <div className="mt-5 overflow-hidden rounded-[28px] border border-line glass shadow-[0_24px_60px_-40px_rgba(0,0,0,0.5)] sm:mt-6">
        <div className="grid grid-cols-3 divide-x divide-line md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <a
            href={authorHref(latest.author)}
            aria-label={`${latest.author}, ${bio.role}. See all articles by this author`}
            className="group/by col-span-3 flex items-center gap-3.5 border-b border-line px-4 py-3.5 transition-colors duration-300 hover:bg-ink/[0.035] sm:px-5 md:col-span-1 md:border-b-0"
          >
            <Avatar name={latest.author} className="h-11 w-11 text-[13px] transition-transform duration-300 group-hover/by:scale-105" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Latest update by</p>
              <p className="mt-1 truncate text-[15px] font-semibold leading-tight text-ink transition-colors duration-200 group-hover/by:text-red">
                {latest.author}
              </p>
              <p className="mt-0.5 truncate text-[12px] text-muted">{bio.role}</p>
            </div>
            <IconArrow className="h-4 w-4 shrink-0 -translate-x-1 text-red opacity-0 transition duration-300 group-hover/by:translate-x-0 group-hover/by:opacity-100" />
          </a>
          <MetaCell label="Updated">
            <time key={latest.id} dateTime={latestAt.toISOString()} className="tick-in block" title={`${stamp(latestAt, now)}, ${timeFmt.format(latestAt)}`}>
              <span className="block">{timeFmt.format(latestAt)}</span>
              <span className="mt-0.5 block text-[12px] font-medium text-muted">{agoLabel(now - latestAt.getTime())}</span>
            </time>
          </MetaCell>
          <MetaCell label="Updates">
            <span className="block">{live.updates.length}</span>
            <span className="mt-0.5 block text-[12px] font-medium text-muted">posts so far</span>
          </MetaCell>
          <MetaCell label="Live for">
            <span className="inline-flex items-center gap-1.5">
              <IconClock className="h-4 w-4 shrink-0 text-red" />
              {liveForLabel}
            </span>
            <span className="mt-0.5 block text-[12px] font-medium text-muted">and counting</span>
          </MetaCell>
        </div>
      </div>

      {/* share (top) */}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
          <IconShare className="h-4 w-4" /> Share
        </span>
        <ShareButtons headline={live.headline} path={sharePath} />
      </div>

      {/* key points + timeline */}
      <div className="mt-10 grid gap-8 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:gap-12">
        {/* key points stay at the top: first on phones, pinned beside the timeline on large screens */}
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <div className="space-y-4 lg:sticky lg:top-28">
            <KeyPoints points={live.points} />
            <p className="rounded-[22px] border border-line bg-surface-2/50 px-5 py-4 text-[13.5px] leading-relaxed text-muted">
              Newest updates come first. Times are shown in your local time, and each one is checked before it is posted.
            </p>
          </div>
        </div>

        <section id="updates" aria-label="Live updates" className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Live updates</h2>
            <span className="inline-flex items-center gap-2 rounded-full border border-line glass px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
              Newest first
            </span>
          </div>

          <ol className="relative">
            <span aria-hidden className="live-rail absolute bottom-2 left-[11px] top-3 w-px sm:left-[13px]" />
            {live.updates.map((u, i) => {
              const at = when(u.mins);
              const isLatest = i === 0;
              return (
                <Reveal as="li" key={u.id} delay={Math.min(i, 3) * 60} className="relative pb-5 pl-9 last:pb-0 sm:pb-6 sm:pl-12">
                  {/* dot on the line */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-0 top-6 grid h-6 w-6 place-items-center rounded-full border sm:h-7 sm:w-7",
                      isLatest ? "border-red/60 bg-red/15" : "border-line-strong bg-bg",
                    )}
                  >
                    <span className={cn("h-2 w-2 rounded-full", isLatest ? "live-dot-red bg-red" : "bg-muted/70")} />
                  </span>

                  <div
                    id={`update-${u.id}`}
                    className={cn(
                      "relative overflow-hidden rounded-[24px] border glass p-5 transition-colors duration-300 sm:rounded-[28px] sm:p-6",
                      isLatest
                        ? "border-red/40 shadow-[0_24px_60px_-34px_rgba(225,6,19,0.55)]"
                        : "border-line hover:border-line-strong",
                    )}
                  >
                    {isLatest && <div aria-hidden className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full bg-red/15 blur-3xl" />}
                    <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2">
                      <time dateTime={at.toISOString()} className="font-mono text-[14px] font-semibold tabular-nums text-ink">
                        {timeFmt.format(at)}
                      </time>
                      <span className="text-[12.5px] font-medium text-muted">
                        {agoLabel(now - at.getTime())}
                        {!sameDay(at, new Date(now)) && ` · ${stamp(at, now)}`}
                      </span>
                      <span className="rounded-full border border-line bg-ink/[0.04] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                        {u.tag}
                      </span>
                      {isLatest && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                          Latest
                        </span>
                      )}
                    </div>
                    <h3 className="relative mt-3.5 text-balance font-serif text-[21px] font-semibold leading-[1.2] tracking-tight text-ink sm:text-[25px]">
                      {u.heading}
                    </h3>
                    {u.text && <p className="relative mt-2.5 text-pretty text-[15.5px] leading-[1.7] text-ink/80 sm:text-[16.5px]">{u.text}</p>}
                    <div className="relative mt-4 flex items-center">
                      <AuthorLink name={u.author} tone="page" />
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </section>
      </div>

      {/* share (end) */}
      <div className="mt-12 rounded-[28px] border border-line glass p-5 sm:mt-16 sm:p-6">
        <p className="font-serif text-xl font-semibold tracking-tight text-ink">Share this live blog</p>
        <p className="mt-1 text-sm text-muted">Send it to someone who wants to follow along.</p>
        <div className="mt-4">
          <ShareButtons headline={live.headline} path={sharePath} />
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
              <NewsCard s={s} variant="tile" dek byline cta className="h-full min-h-[360px]" />
            </Reveal>
          ))}
        </div>
      </section>
    </article>
  );
}
