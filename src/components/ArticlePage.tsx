import { useEffect, useMemo, useRef, useState, type ReactNode, type SVGProps } from "react";
import { ARTICLES, PHOTO_CREDIT, bioFor, initials, nextAfter, relatedTo, type Article, type Block } from "../articles";
import { CATEGORIES, REGIONS, byId, photo, timeAgo, type Story } from "../data";
import { articleHref, categoryHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { GoLink, IconArrow, IconChevron, IconClock, IconUpRight, Img, Kicker, Reveal, SectionHeader } from "./ui";

const CONTACT_EMAIL = "contact@truepremise.tech";

/* ---------- Icons (brand marks are filled, utility icons are stroked) ---------- */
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
const IconCheck = (p: IP) => (
  <svg {...stroke(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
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
const IconShare = (p: IP) => (
  <svg {...stroke(p)}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
  </svg>
);

/* ---------- Helpers ---------- */
const fallbackArticle = (s: Story): Article => ({
  points: [s.dek, `Reported from ${s.region} by ${s.author}.`, "This story is being updated."],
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

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

function stamps(s: Story) {
  const now = Date.now();
  const updatedMins = Math.max(1, Math.floor(s.mins / 3));
  const pub = new Date(now - s.mins * 60_000);
  const upd = new Date(now - updatedMins * 60_000);
  return {
    pub,
    upd,
    pubAgo: `Published ${timeAgo(s.mins)}`,
    updAgo: `Updated ${timeAgo(updatedMins)}`,
  };
}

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
function ShareButtons({ story, layout }: { story: Story; layout: "row" | "rail" }) {
  const { copied, copy } = useCopy();
  const url = `${window.location.href.split("#")[0]}${articleHref(story.id)}`;
  const text = story.title;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);

  const items = [
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: <IconWhatsApp className="h-[18px] w-[18px]" /> },
    { key: "x", label: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, icon: <IconX className="h-[16px] w-[16px]" /> },
    { key: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <IconFacebook className="h-[18px] w-[18px]" /> },
    { key: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <IconLinkedIn className="h-[17px] w-[17px]" /> },
  ];

  const rail = layout === "rail";
  const base = rail
    ? "grid h-11 w-11 place-items-center rounded-full text-ink transition duration-300 hover:bg-red hover:text-white active:scale-95"
    : "group inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 text-[13.5px] font-medium text-ink transition duration-300 hover:-translate-y-0.5 hover:border-red hover:bg-red hover:text-white hover:shadow-[0_14px_30px_-14px_rgba(225,6,19,0.7)] active:scale-95 sm:px-4";

  return (
    <div
      role="group"
      aria-label="Share this story"
      className={cn(
        rail
          ? "flex flex-col gap-1 rounded-full border border-line bg-glass p-1.5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          : "flex flex-wrap gap-2",
      )}
    >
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
          {!rail && <span className="hidden sm:inline">{it.label}</span>}
        </a>
      ))}
      <button
        type="button"
        onClick={() => copy(url)}
        aria-label={copied ? "Link copied" : "Copy link"}
        title="Copy link"
        className={cn(
          base,
          rail
            ? copied
              ? "bg-red text-white"
              : "bg-ink text-bg hover:bg-red hover:text-white"
            : copied
              ? "border-red bg-red text-white"
              : "border-ink bg-ink text-bg hover:border-red",
        )}
      >
        {copied ? <IconCheck className="h-[18px] w-[18px]" /> : <IconLink className="h-[18px] w-[18px]" />}
        {!rail && <span className="sm:inline">{copied ? "Copied" : "Copy link"}</span>}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}

/* ---------- Pieces ---------- */
function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#ff2b38] via-red to-[#5a0008] font-mono font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_24px_-10px_rgba(225,6,19,0.8)]",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

function Breadcrumb({ story, onFilter }: { story: Story; onFilter: (f: Filter) => void }) {
  const sep = <IconChevron className="h-3.5 w-3.5 shrink-0 -rotate-90 text-muted/60" />;
  const link =
    "rounded-full px-2.5 py-1.5 font-medium text-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:text-ink";
  return (
    <nav aria-label="Breadcrumb" className="max-w-full">
      <ol className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-line bg-glass px-2 py-1 text-[12.5px] backdrop-blur-xl sm:text-[13px]">
        <li className="shrink-0">
          <a href="#/" className={link}>
            Home
          </a>
        </li>
        <li aria-hidden className="shrink-0">
          {sep}
        </li>
        <li className="shrink-0">
          <button type="button" onClick={() => onFilter({ kind: "cat", value: story.cat })} className={link}>
            {story.cat}
          </button>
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
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red to-transparent" />
      <div className="relative flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-red text-white shadow-[0_10px_24px_-10px_rgba(225,6,19,0.9)]">
          <IconBolt className="h-[18px] w-[18px]" />
        </span>
        <h2 className="font-serif text-[22px] font-semibold tracking-tight sm:text-2xl">Key points</h2>
      </div>
      <ol className="relative mt-5 space-y-4">
        {points.map((p, i) => (
          <li key={i} className="flex gap-4">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red/10 font-mono text-[11px] font-semibold text-red ring-1 ring-inset ring-red/25">
              {i + 1}
            </span>
            <span className="text-[16px] font-medium leading-[1.55] text-ink sm:text-[17px]">{p}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function Body({ blocks }: { blocks: Block[] }) {
  let firstPara = true;
  return (
    <div className="mt-10">
      {blocks.map((b, i) => {
        if (typeof b === "string") {
          const lead = firstPara;
          firstPara = false;
          const afterHead = i > 0 && typeof blocks[i - 1] === "object" && "h" in (blocks[i - 1] as object);
          return (
            <p
              key={i}
              className={cn(
                "text-pretty font-sans text-[17.5px] leading-[1.85] text-ink/85 sm:text-[19px] sm:leading-[1.85]",
                lead ? "article-lead dropcap mt-0 text-[19.5px] font-medium text-ink sm:text-[21px]" : afterHead ? "mt-4" : "mt-6",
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
              className="mt-12 text-balance font-serif text-[26px] font-semibold leading-tight tracking-tight text-ink sm:mt-14 sm:text-[32px]"
            >
              {b.h}
            </h2>
          );
        }
        return (
          <figure
            key={i}
            className="relative my-10 overflow-hidden rounded-[28px] border border-line glass p-6 sm:my-12 sm:p-9"
          >
            <div aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-red/15 blur-3xl" />
            <span aria-hidden className="relative block font-serif text-[64px] font-semibold leading-[0.6] text-red">
              “
            </span>
            <blockquote className="relative mt-3 text-balance font-serif text-[22px] font-medium leading-[1.3] tracking-tight text-ink sm:text-[28px]">
              {b.q}
            </blockquote>
            <figcaption className="relative mt-5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{b.by}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function AuthorBio({ story }: { story: Story }) {
  const bio = bioFor(story.author);
  return (
    <section
      aria-label="About the author"
      className="relative overflow-hidden rounded-[28px] border border-line glass p-5 sm:p-7"
    >
      <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-16 h-52 w-52 rounded-full bg-red/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
        <Avatar name={story.author} className="h-16 w-16 text-lg sm:h-[72px] sm:w-[72px] sm:text-xl" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">About the author</p>
          <h3 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-ink">{story.author}</h3>
          <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.12em] text-red">{bio.role}</p>
          <p className="mt-3 max-w-xl text-[15.5px] leading-[1.7] text-muted">{bio.text}</p>
        </div>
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
        className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line glass px-5 text-sm font-semibold text-ink transition hover:border-red/60"
      >
        Report an error
        <IconUpRight className="h-4 w-4 text-muted transition group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-red" />
      </a>
    </section>
  );
}

function UpNext({ story }: { story: Story }) {
  const n = nextAfter(story);
  return (
    <div className="xl:sticky xl:top-28">
      <p className="mb-3 flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">
        <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
        Up next
      </p>
      <a
        href={articleHref(n.id)}
        className="story-link group block overflow-hidden rounded-[28px] border border-line glass p-3 transition duration-500 hover:-translate-y-1 hover:border-red/40 hover:shadow-[0_24px_60px_-28px_rgba(225,6,19,0.45)]"
      >
        <Img
          src={photo(n.img, 640, 480)}
          alt=""
          className="aspect-[4/3] rounded-[20px]"
          imgClassName="transition-transform duration-[1000ms] group-hover:scale-110"
        />
        <div className="p-3 pt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-red">
            <GoLink to={categoryHref(n.cat)} className="hover:underline hover:underline-offset-4">
              {n.cat}
            </GoLink>{" "}
            <span className="text-muted">· {timeAgo(n.mins)}</span>
          </p>
          <h3 className="headline mt-2 font-serif text-[19px] font-medium leading-snug tracking-tight text-ink">{n.title}</h3>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ink">
            Read next
            <IconArrow className="h-4 w-4 text-red transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </a>
    </div>
  );
}

function RelatedCard({ s }: { s: Story }) {
  return (
    <a
      href={articleHref(s.id)}
      className="story-link group flex h-full flex-col overflow-hidden rounded-[28px] border border-line glass p-3 transition duration-500 hover:-translate-y-1 hover:border-red/40 hover:shadow-[0_24px_60px_-28px_rgba(225,6,19,0.4)]"
    >
      <div className="relative">
        <Img
          src={photo(s.img, 700, 500)}
          alt=""
          className="aspect-[4/3] rounded-[20px]"
          imgClassName="transition-transform duration-[1000ms] group-hover:scale-110"
        />
        <GoLink
          to={categoryHref(s.cat)}
          className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/20 bg-black/40 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md hover:border-white/50 hover:bg-black/60"
        >
          {s.cat}
        </GoLink>
      </div>
      <div className="flex flex-1 flex-col p-3 pt-4">
        <h3 className="headline font-serif text-[19px] font-medium leading-snug tracking-tight text-ink sm:text-[20px]">{s.title}</h3>
        <p className="mt-auto flex items-center gap-1.5 pt-4 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
          <IconClock className="h-3.5 w-3.5" /> {timeAgo(s.mins)} · {s.read} min read
        </p>
      </div>
    </a>
  );
}

/* ---------- Page ---------- */
export function ArticlePage({ id, onFilter }: { id: number; onFilter: (f: Filter) => void }) {
  const story = byId(id);
  const article = ARTICLES[id] ?? fallbackArticle(story);
  const t = useMemo(() => stamps(story), [story]);
  const related = useMemo(() => relatedTo(story, 3), [story]);
  const bio = bioFor(story.author);

  return (
    <article id="top" className="page-in mx-auto max-w-[1100px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Breadcrumb story={story} onFilter={onFilter} />

      {/* headline block */}
      <header className="mt-6 max-w-[880px] sm:mt-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            onClick={() => onFilter({ kind: "cat", value: story.cat })}
            className="inline-flex items-center gap-2 rounded-full bg-red px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_10px_26px_-10px_rgba(225,6,19,0.9)] transition hover:brightness-110"
          >
            <span aria-hidden className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
            {story.cat}
          </button>
          <a href={regionHref(story.region)} className="group/region inline-flex items-center gap-1.5 rounded-full transition-colors hover:text-red">
            <Kicker className="text-muted transition-colors group-hover/region:text-red">{story.region}</Kicker>
            <IconArrow className="h-3.5 w-3.5 -translate-x-1 text-red opacity-0 transition duration-300 group-hover/region:translate-x-0 group-hover/region:opacity-100" />
          </a>
        </div>

        <h1 className="mt-5 text-balance font-serif text-[34px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-5xl lg:text-[60px]">
          {story.title}
        </h1>
        <p className="mt-5 max-w-3xl text-pretty text-[18px] leading-[1.6] text-muted sm:mt-6 sm:text-[21px]">{story.dek}</p>
      </header>

      {/* byline + times */}
      <div className="mt-7 overflow-hidden rounded-[28px] border border-line bg-surface/80 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:mt-9">
        <div className="grid grid-cols-3 divide-x divide-line md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-3 flex items-center gap-3.5 border-b border-line px-4 py-3.5 sm:px-5 md:col-span-1 md:border-b-0">
            <Avatar name={story.author} className="h-11 w-11 text-[13px]" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">By</p>
              <p className="mt-1 truncate text-[15px] font-semibold leading-tight text-ink">{story.author}</p>
              <p className="mt-0.5 truncate text-[12px] text-muted">{bio.role}</p>
            </div>
          </div>
          <MetaCell label="Published" title={t.pubAgo}>
            <time dateTime={t.pub.toISOString()}>
              <span className="block">{timeFmt.format(t.pub)}</span>
              <span className="mt-0.5 block text-[12px] font-medium text-muted">{dateFmt.format(t.pub)}</span>
            </time>
          </MetaCell>
          <MetaCell label="Updated" title={t.updAgo}>
            <time dateTime={t.upd.toISOString()}>
              <span className="block">{timeFmt.format(t.upd)}</span>
              <span className="mt-0.5 block text-[12px] font-medium text-muted">{dateFmt.format(t.upd)}</span>
            </time>
          </MetaCell>
          <MetaCell label="Read time">
            <span className="inline-flex items-center gap-1.5">
              <IconClock className="h-4 w-4 shrink-0 text-red" />
              {story.read} min
            </span>
            <span className="mt-0.5 block text-[12px] font-medium text-muted">to read</span>
          </MetaCell>
        </div>
      </div>

      {/* share (top) */}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 xl:hidden">
        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
          <IconShare className="h-4 w-4" /> Share
        </span>
        <ShareButtons story={story} layout="row" />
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
        <figcaption className="mt-4 flex flex-col gap-1.5 px-1 text-[13.5px] leading-relaxed text-muted sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <span className="max-w-2xl">{article.caption}</span>
          <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted/90 sm:pt-0.5">
            Photo: {PHOTO_CREDIT}
          </span>
        </figcaption>
      </figure>

      {/* body */}
      <div className="relative mt-10 grid gap-12 sm:mt-12 xl:grid-cols-[minmax(0,720px)_minmax(0,1fr)] xl:gap-16">
        {/* sticky share rail (desktop) */}
        <div className="pointer-events-none absolute inset-y-0 -left-[84px] hidden w-14 xl:block" aria-hidden={false}>
          <div className="pointer-events-auto sticky top-32 flex flex-col items-center gap-3">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted [writing-mode:vertical-rl] rotate-180">
              Share
            </span>
            <ShareButtons story={story} layout="rail" />
          </div>
        </div>

        <div className="min-w-0">
          <KeyPoints points={article.points} />
          <Body blocks={article.body} />

          {/* tags */}
          <div className="mt-12 flex flex-wrap items-center gap-2.5 sm:mt-14">
            <span className="mr-1 inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
              <IconTag className="h-4 w-4" /> Tags
            </span>
            {article.tags.map((tag) => {
              const href = tagHref(tag);
              const cls = "rounded-full border border-line bg-surface-2/70 px-3.5 py-1.5 text-[13px] font-medium text-ink/80";
              return href ? (
                <a key={tag} href={href} className={cn(cls, "transition duration-300 hover:border-red/50 hover:bg-red/10 hover:text-ink")}>
                  {tag}
                </a>
              ) : (
                <span key={tag} className={cls}>
                  {tag}
                </span>
              );
            })}
          </div>

          {/* share (end) */}
          <div className="mt-8 rounded-[28px] border border-line glass p-5 sm:p-6">
            <p className="font-serif text-xl font-semibold tracking-tight text-ink">Share this story</p>
            <p className="mt-1 text-sm text-muted">Send it to someone who should read it.</p>
            <div className="mt-4">
              <ShareButtons story={story} layout="row" />
            </div>
          </div>

          <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
            <AuthorBio story={story} />
            <Correction story={story} />
          </div>
        </div>

        <aside className="hidden xl:block" aria-label="Up next">
          <UpNext story={story} />
        </aside>
      </div>

      {/* related */}
      <section aria-label="Related articles" className="mt-20 sm:mt-28">
        <Reveal>
          <SectionHeader eyebrow="Keep reading" title="Related articles" />
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {related.map((s, i) => (
            <Reveal key={s.id} delay={i * 80} className="h-full">
              <RelatedCard s={s} />
            </Reveal>
          ))}
        </div>
      </section>
    </article>
  );
}
