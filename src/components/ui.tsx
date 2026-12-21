import { useEffect, useRef, useState, type ReactNode, type SVGProps } from "react";
import { photo, timeAgo, type Story } from "../data";
import { initials } from "../utils/initials";
import { articleHref, authorHref, categoryHref, navigate } from "../router";
import { cn } from "../utils/cn";
import { LogoMark } from "./Logo";
import { Words } from "./Words";

/* ---------- Icons ---------- */
type IP = SVGProps<SVGSVGElement>;
const base = (p: IP) => ({
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});
export const IconSearch = (p: IP) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
export const IconSun = (p: IP) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const IconMoon = (p: IP) => (
  <svg {...base(p)}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
);
export const IconMenu = (p: IP) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);
export const IconClose = (p: IP) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IconArrow = (p: IP) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IconUpRight = (p: IP) => (
  <svg {...base(p)}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const IconChevron = (p: IP) => (
  <svg {...base(p)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
export const IconClock = (p: IP) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const IconMail = (p: IP) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
export const IconPlay = (p: IP) => (
  <svg {...base({ fill: "currentColor", stroke: "none", ...p })}>
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
  </svg>
);
export const IconBookmark = (p: IP) => (
  <svg {...base(p)}>
    <path d="M6 4h12v17l-6-4-6 4Z" />
  </svg>
);
export const IconGlobe = (p: IP) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
  </svg>
);
export const IconCheck = (p: IP) => (
  <svg {...base(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

/* ---------- Progressive image ---------- */

/**
 * Builds a responsive srcset from one of our photo() URLs (the width and height are in the URL),
 * so a phone downloads a small file and a desktop downloads a large one. The crop ratio never changes.
 */
function responsive(src: string): { src: string; srcSet?: string } {
  const m = src.match(/^(.*[?&])w=(\d+)&h=(\d+)(.*)$/);
  if (!m) return { src };
  const [, head, ws, hs, tail] = m;
  const w = Number(ws);
  const h = Number(hs);
  const widths = [0.4, 0.6, 0.8, 1].map((f) => Math.round(w * f)).filter((x) => x >= 160);
  if (widths.length < 2) return { src };
  const set = widths.map((x) => `${head}w=${x}&h=${Math.round((x * h) / w)}${tail} ${x}w`).join(", ");
  return { src, srcSet: set };
}

export function Img({
  src,
  alt,
  className,
  eager = false,
  imgClassName,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  phoneSrc,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  imgClassName?: string;
  /** Tells the browser how wide the photo is shown, so it can pick the right file. */
  sizes?: string;
  /** Optional portrait crop used on phones (below 640px), for tall boxes. */
  phoneSrc?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const main = responsive(src);
  const phone = phoneSrc ? responsive(phoneSrc) : null;

  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  const img = (
    <img
      ref={ref}
      src={main.src}
      srcSet={phone ? undefined : main.srcSet}
      sizes={phone || !main.srcSet ? undefined : sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn(
        "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out",
        loaded ? "opacity-100" : "opacity-0",
        imgClassName,
      )}
    />
  );

  return (
    <div className={cn("skeleton relative overflow-hidden bg-[#0c0c0f]", loaded && "is-loaded", className)}>
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(225,6,19,0.35),transparent_55%),#0a0a0c]">
          <LogoMark className="h-1/3 max-h-24 opacity-70" />
        </div>
      ) : phone ? (
        <picture>
          <source media="(max-width: 639px)" srcSet={phone.srcSet ?? phone.src} sizes="100vw" />
          <source srcSet={main.srcSet ?? main.src} sizes={sizes} />
          {img}
        </picture>
      ) : (
        img
      )}
    </div>
  );
}

/* ---------- Reveal on scroll ---------- */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const T = Tag as "div";
  return (
    <T
      ref={ref as React.RefObject<HTMLDivElement>}
      className={cn("reveal", shown && "in", className)}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </T>
  );
}

/* ---------- Small atoms ---------- */

/**
 * A label that opens a category or region page. It is safe to place inside a story card
 * (which is itself a link): the click is caught here, so the card does not open the article.
 */
export function GoLink({
  to,
  className,
  children,
  label,
}: {
  to: string;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  const go = () => navigate(to);
  return (
    <span
      role="link"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        go();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          go();
        }
      }}
      className={cn("cursor-pointer transition-colors duration-200", className)}
    >
      {children}
    </span>
  );
}

/** Initials in a circle. Used for every author, so no photos are ever needed. */
export function Avatar({ name, className }: { name: string; className?: string }) {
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

/**
 * An author name that opens the author page. Safe inside a story card (the card is a link too).
 * "tone" picks the colours: "photo" for text on photos, "page" for text on the page background.
 */
export function AuthorLink({ name, tone = "photo", className }: { name: string; tone?: "photo" | "page"; className?: string }) {
  return (
    <GoLink
      to={authorHref(name)}
      label={`Articles by ${name}`}
      className={cn(
        "group/author inline-flex max-w-full items-center gap-2 rounded-full text-[13px] font-medium",
        tone === "photo" ? "text-white/75 hover:text-white" : "text-muted hover:text-ink",
        className,
      )}
    >
      <span
        className={cn(
          "grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[9px] font-semibold transition-colors duration-300 group-hover/author:bg-red group-hover/author:text-white",
          tone === "photo" ? "bg-white/15 text-white backdrop-blur" : "bg-ink/[0.08] text-ink",
        )}
      >
        {initials(name)}
      </span>
      <span className="truncate">{name}</span>
    </GoLink>
  );
}

export function Chip({
  children,
  className,
  solid = false,
  to,
}: {
  children: ReactNode;
  className?: string;
  solid?: boolean;
  /** When set, the chip opens this page (a category or region path). */
  to?: string;
}) {
  const cls = cn(
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
    solid ? "bg-red text-white" : "border border-white/20 bg-black/40 text-white backdrop-blur-md",
    to && (solid ? "hover:brightness-110" : "hover:border-white/50 hover:bg-black/60"),
    className,
  );
  if (to) {
    return (
      <GoLink to={to} className={cls}>
        {children}
      </GoLink>
    );
  }
  return <span className={cls}>{children}</span>;
}

/** Section label: sits under the headline. No rules or dashes, just clean type. */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "font-sans text-[12px] font-semibold uppercase leading-none tracking-[0.2em] text-red sm:text-[13px]",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  action,
  onAction,
  className,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4", className)}>
      <div>
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
        {eyebrow && <Kicker className="mt-3 sm:mt-3.5">{eyebrow}</Kicker>}
      </div>
      {action && (
        <button onClick={onAction} className="btn-pill group shrink-0 self-start sm:self-auto">
          {action}
          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      )}
    </div>
  );
}

/* ---------- News card: the news photo is the background ---------- */

/**
 * One card for every news item on the site. The photo fills the box, a dark gradient keeps the
 * text readable, and the information always follows the same pattern:
 *   1. ONE meta row: category chip, then the time
 *   2. headline
 *   3. optional summary and a "Read now" pill
 *
 *  variant "row"     compact, for lists
 *  variant "tile"    medium, the height is set by the caller (aspect ratio or fixed height)
 *  variant "feature" large, with summary
 */
export function NewsCard({
  s,
  variant = "tile",
  className,
  dek = false,
  cta = false,
  eager = false,
  compact = false,
  byline = false,
}: {
  s: Story;
  variant?: "row" | "tile" | "feature";
  className?: string;
  dek?: boolean;
  cta?: boolean;
  eager?: boolean;
  /** Tighter time label, for narrow columns, so the category and time always stay on one row. */
  compact?: boolean;
  /** Show the author name (opens the author page) under the summary. */
  byline?: boolean;
}) {
  const row = variant === "row";
  const feature = variant === "feature";
  return (
    <a
      href={articleHref(s.id)}
      className={cn(
        "story-link group relative isolate block overflow-hidden bg-black text-white",
        row ? "min-h-[116px] rounded-[22px]" : "rounded-[28px]",
        className,
      )}
    >
      <Img
        src={photo(s.img, feature ? 1100 : row ? 640 : 760, feature ? 900 : row ? 360 : 640)}
        alt=""
        eager={eager}
        sizes={feature ? "(min-width: 1024px) 66vw, 100vw" : row ? "(min-width: 1024px) 420px, 100vw" : "(min-width: 1024px) 50vw, 100vw"}
        className="absolute inset-0"
        imgClassName="transition-transform duration-[1200ms] ease-out md:group-hover:scale-[1.07]"
      />
      <div
        aria-hidden
        className={cn(
          "absolute inset-0",
          row
            ? "bg-gradient-to-t from-black/90 via-black/55 to-black/25"
            : "bg-gradient-to-t from-black/95 via-black/40 to-black/5",
        )}
      />
      <div
        className={cn(
          "relative z-10 flex h-full flex-col justify-end",
          row ? "gap-2 p-4 sm:p-5" : feature ? "gap-3 p-5 sm:p-7" : "gap-2.5 p-4 sm:p-5",
        )}
      >
        <div className={cn("flex min-w-0 items-center whitespace-nowrap", compact ? "gap-2" : "gap-2.5")}>
          <Chip solid to={categoryHref(s.cat)} className="shrink-0">
            {s.cat}
          </Chip>
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/70">
            {!compact && <IconClock className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">{compact ? timeAgo(s.mins).replace(" min ago", "m ago") : timeAgo(s.mins)}</span>
          </span>
        </div>
        <h3
          className={cn(
            "headline font-serif font-semibold leading-[1.12] tracking-tight text-white text-balance",
            row
              ? "line-clamp-3 text-[17px] sm:text-[18px]"
              : feature
                ? "text-2xl sm:text-4xl"
                : "text-[20px] sm:text-[22px]",
          )}
        >
          <Words text={s.title} />
        </h3>
        {feature && <p className="hidden max-w-xl text-white/70 sm:line-clamp-2 sm:block">{s.dek}</p>}
        {!feature && dek && <p className="line-clamp-2 text-[14px] leading-relaxed text-white/70">{s.dek}</p>}
        {byline && <AuthorLink name={s.author} />}
        {cta && (
          <span className="btn-pill btn-pill-light mt-1 self-start px-5 py-2.5">
            Read now
            <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        )}
      </div>
    </a>
  );
}

/* ---------- Clean list row and small card (no numbers on photos) ---------- */

/**
 * List row: category and time above the headline, small photo on the right.
 * The headline is never clamped, so it always reads in full.
 * tone "dark" is for rows that sit on a dark panel.
 */
export function StoryRow({ s, tone = "page", className }: { s: Story; tone?: "page" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <a href={articleHref(s.id)} className={cn("story-link group flex items-center gap-4 py-4", className)}>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
          <GoLink to={categoryHref(s.cat)} className="font-semibold text-red">
            {s.cat}
          </GoLink>
          <span className={dark ? "text-white/55" : "text-muted"}>{timeAgo(s.mins)}</span>
        </div>
        <h3
          className={cn(
            "headline font-serif text-[17px] font-semibold leading-snug tracking-tight sm:text-[18px]",
            dark ? "text-white" : "text-ink",
          )}
        >
          <Words text={s.title} />
        </h3>
      </div>
      <Img
        src={photo(s.img, 260, 200)}
        alt=""
        sizes="110px"
        className="h-[76px] w-[92px] shrink-0 rounded-2xl sm:h-[84px] sm:w-[112px]"
        imgClassName="transition-transform duration-700 md:group-hover:scale-105"
      />
    </a>
  );
}

/**
 * Small story card for the Latest Top 5 strip. Photo on the left on phones and tablets,
 * photo on top on wide screens. Category and time above the full headline.
 */
export function StoryCard({ s, className }: { s: Story; className?: string }) {
  return (
    <a
      href={articleHref(s.id)}
      className={cn(
        "story-link group flex h-full gap-4 rounded-[22px] border border-line bg-bg/40 p-3 transition-colors duration-300 hover:bg-bg/70 xl:flex-col xl:gap-3.5",
        className,
      )}
    >
      <Img
        src={photo(s.img, 480, 300)}
        alt=""
        sizes="(min-width: 1280px) 240px, 130px"
        className="h-[96px] w-[116px] shrink-0 rounded-2xl sm:h-[108px] sm:w-[136px] xl:aspect-[16/10] xl:h-auto xl:w-full"
        imgClassName="transition-transform duration-700 md:group-hover:scale-105"
      />
      <div className="min-w-0 flex-1 xl:px-1 xl:pb-1.5">
        <div className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
          <GoLink to={categoryHref(s.cat)} className="font-semibold text-red">
            {s.cat}
          </GoLink>
          <span className="text-muted">{timeAgo(s.mins)}</span>
        </div>
        <h3 className="headline font-serif text-[16px] font-semibold leading-snug tracking-tight text-ink sm:text-[17px]">
          <Words text={s.title} />
        </h3>
      </div>
    </a>
  );
}
