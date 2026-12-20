import { useEffect, useRef, useState, type ReactNode, type SVGProps } from "react";
import { cn } from "../utils/cn";
import { LogoMark } from "./Logo";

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
export function Img({
  src,
  alt,
  className,
  eager = false,
  imgClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  imgClassName?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <div className={cn("skeleton relative overflow-hidden bg-[#0c0c0f]", className)}>
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(225,6,19,0.35),transparent_55%),#0a0a0c]">
          <LogoMark className="h-1/3 max-h-24 opacity-70" />
        </div>
      ) : (
        <img
          ref={ref}
          src={src}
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
export function Chip({ children, className, solid = false }: { children: ReactNode; className?: string; solid?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
        solid ? "bg-red text-white" : "border border-white/20 bg-black/40 text-white backdrop-blur-md",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-red", className)}>
      <span className="h-px w-5 bg-red" />
      {children}
    </span>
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
    <div className={cn("mb-6 flex items-end justify-between gap-4 sm:mb-8", className)}>
      <div>
        {eyebrow && <Kicker className="mb-2">{eyebrow}</Kicker>}
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</h2>
      </div>
      {action && (
        <button
          onClick={onAction}
          className="group hidden shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:border-red/60 sm:inline-flex"
        >
          {action}
          <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      )}
    </div>
  );
}

/* ---------- Ad slots ---------- */
export function AdSlot({
  variant = "leaderboard",
  className,
}: {
  variant?: "leaderboard" | "rect" | "tall";
  className?: string;
}) {
  const dims = { leaderboard: "728 × 90", rect: "300 × 250", tall: "300 × 600" }[variant];
  return (
    <aside
      aria-label="Advertisement"
      className={cn(
        "group relative isolate overflow-hidden rounded-2xl border border-line bg-surface",
        variant === "leaderboard" && "min-h-[110px] sm:min-h-[120px]",
        variant === "rect" && "min-h-[250px]",
        variant === "tall" && "min-h-[420px]",
        className,
      )}
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_140%_at_100%_0%,rgba(225,6,19,0.22),transparent_55%),radial-gradient(90%_90%_at_0%_100%,rgba(184,188,196,0.18),transparent_60%)] transition-transform duration-700 group-hover:scale-105" />
      <div
        className="absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(70% 70% at 50% 50%, #000, transparent)",
          WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, #000, transparent)",
        }}
      />
      <div className="flex items-center justify-between px-4 pt-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted">
        <span>Advertisement</span>
        <span>{dims}</span>
      </div>
      <div
        className={cn(
          "flex px-5 pb-5",
          variant === "leaderboard"
            ? "flex-col items-start justify-between gap-3 pt-2 sm:flex-row sm:items-center"
            : "h-[calc(100%-2rem)] flex-col items-center justify-center gap-3 pt-6 text-center",
        )}
      >
        <div className={cn(variant !== "leaderboard" && "max-w-[230px]")}>
          <p className="font-serif text-xl font-semibold leading-tight tracking-tight text-ink sm:text-2xl">
            Put your brand in front of <span className="text-red">12 million</span> global readers.
          </p>
          {variant !== "leaderboard" && (
            <p className="mt-2 text-sm text-muted">Premium placements across web, newsletters and live coverage.</p>
          )}
        </div>
        <a
          href="mailto:ads@truepremise.tech"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-bg transition hover:bg-red hover:text-white"
        >
          ads@truepremise.tech
          <IconUpRight className="h-4 w-4" />
        </a>
      </div>
    </aside>
  );
}
