import { useEffect, useId } from "react";
import { cn } from "../utils/cn";

export function LogoMark({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="-6 0 140 120" className={className} role="img" aria-label="True Premise logo mark">
      <defs>
        <radialGradient id={`g${uid}`} cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#4a4a52" />
          <stop offset="0.45" stopColor="#17171b" />
          <stop offset="1" stopColor="#030304" />
        </radialGradient>
        <linearGradient id={`r${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7d0008" />
          <stop offset="0.45" stopColor="#e10613" />
          <stop offset="1" stopColor="#ff3b3b" />
        </linearGradient>
        <clipPath id={`c${uid}`}>
          <circle cx="70" cy="60" r="46" />
        </clipPath>
      </defs>

      {/* globe */}
      <circle cx="70" cy="60" r="46" fill={`url(#g${uid})`} />
      <g clipPath={`url(#c${uid})`} fill="#c4c8d0" opacity="0.5">
        <path d="M34 38c6-10 22-12 31-6 5 6-1 12 1 18-6 8-14 10-18 20-4-4-6-12-12-18-4-4-6-8-2-14z" />
        <path d="M82 30c10-3 20 4 18 12-2 7-8 5-10 14 2 14-4 26-11 31-4-9-2-21-4-29-2-8 2-14 4-19z" />
        <path d="M98 26c9-2 17 6 15 13-6 0-9 6-14 4-3-4-6-12-1-17z" />
        <path d="M44 74c6-2 12 2 14 8-2 8-8 14-12 18-4-8-8-18-2-26z" opacity="0.7" />
      </g>
      <ellipse cx="54" cy="34" rx="26" ry="14" fill="#fff" opacity="0.06" transform="rotate(-24 54 34)" />

      {/* red orbit */}
      <path
        d="M44 110C6 96-2 48 34 20 62-2 106 6 124 42 104 22 70 16 46 34 20 54 20 90 44 110Z"
        fill={`url(#r${uid})`}
      />

      {/* TP */}
      <text
        x="70"
        y="80"
        textAnchor="middle"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="700"
        fontSize="52"
        letterSpacing="-3"
        fill="#fff"
        stroke="#000"
        strokeWidth="3"
        paintOrder="stroke"
      >
        TP
      </text>

      {/* swoosh */}
      <path d="M26 104C52 80 88 66 120 66 90 74 58 86 32 108Z" fill="#050506" />
      <path d="M28 103C54 80 88 68 118 67 88 76 58 87 33 106Z" fill={`url(#r${uid})`} />
      <path d="M29 102C55 80 88 69 117 68" stroke="#fff" strokeWidth="0.8" fill="none" opacity="0.9" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  stacked?: boolean;
}

export function Logo({ className, size = "md", stacked = false }: LogoProps) {
  const sizes = {
    sm: { icon: "h-9 w-10", title: "text-[17px]", sub: "text-[6.5px]", gap: "gap-2.5" },
    md: { icon: "h-11 w-12 sm:h-12 sm:w-14", title: "text-[19px] sm:text-[22px]", sub: "text-[7px] sm:text-[8px]", gap: "gap-3" },
    lg: { icon: "h-20 w-24", title: "text-4xl", sub: "text-[11px]", gap: "gap-5" },
  }[size];

  return (
    <div className={cn("flex items-center", sizes.gap, className)}>
      <LogoMark className={cn("shrink-0 drop-shadow-[0_0_18px_rgba(225,6,19,0.35)]", sizes.icon)} />
      <span className="h-9 w-px shrink-0 bg-ink/70 sm:h-11" aria-hidden />
      <div className="leading-none">
        {stacked ? (
          <div className={cn("font-serif font-semibold uppercase leading-[0.95] tracking-tight text-ink", sizes.title)}>
            True
            <br />
            Premise
          </div>
        ) : (
          <div className={cn("font-serif font-semibold uppercase tracking-[0.01em] text-ink whitespace-nowrap", sizes.title)}>
            True Premise
          </div>
        )}
        <div className={cn("mt-1.5 font-mono uppercase tracking-[0.34em] text-ink/80 whitespace-nowrap", sizes.sub)}>
          International News
        </div>
      </div>
    </div>
  );
}

/**
 * Original brand logo, used as-is (never redrawn or recoloured).
 * Two real transparent files, one per theme (white lettering on dark, black lettering on light).
 * They are the same artwork as logo-dark-transparent.png and logo-light-transparent.png, only
 * scaled down in proportion and saved as WebP (480 and 720 pixels wide), so the header logo is
 * about 25 KB instead of 330 KB and still sharp on 3x phone screens.
 * We only CROP the empty padding of the canvas; proportions stay exact.
 *
 * Only the logo of the active theme is downloaded. The other one is fetched quietly when the
 * browser is idle, so switching theme later is instant.
 */
const LOGO_BASE = "/";
const logoSet = (theme: "dark" | "light") =>
  `${LOGO_BASE}logo-${theme}-transparent-480.webp 480w, ${LOGO_BASE}logo-${theme}-transparent-720.webp 720w`;
/** Displayed width of the logo image at each screen size (header). */
const LOGO_SIZES = "(min-width: 1280px) 260px, (min-width: 768px) 220px, (min-width: 640px) 200px, 160px";

let warmed = false;
function warmOtherLogo() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const go = () => {
    const other = document.documentElement.classList.contains("dark") ? "light" : "dark";
    const im = new Image();
    im.sizes = LOGO_SIZES;
    im.srcset = logoSet(other);
    im.src = `${LOGO_BASE}logo-${other}-transparent-480.webp`;
  };
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 5000 });
  else window.setTimeout(go, 3000);
}

export function BrandLogo({ className, priority = false, sizes = LOGO_SIZES }: { className?: string; priority?: boolean; sizes?: string }) {
  useEffect(() => {
    warmOtherLogo();
  }, []);
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const crop = "pointer-events-none absolute left-[-7.643%] top-[-11.11%] w-[113%] max-w-none select-none";
  return (
    <span
      role="img"
      aria-label="True Premise International News"
      className={cn("relative block aspect-[1570/360] shrink-0 overflow-hidden bg-transparent", className)}
    >
      <img
        src={`${LOGO_BASE}logo-dark-transparent-480.webp`}
        srcSet={logoSet("dark")}
        sizes={sizes}
        alt=""
        width={1774}
        height={443}
        loading={priority && isDark ? "eager" : "lazy"}
        fetchPriority={priority && isDark ? "high" : "auto"}
        decoding="async"
        draggable={false}
        className={cn(crop, "hidden dark:block")}
      />
      <img
        src={`${LOGO_BASE}logo-light-transparent-480.webp`}
        srcSet={logoSet("light")}
        sizes={sizes}
        alt=""
        width={1774}
        height={444}
        loading={priority && !isDark ? "eager" : "lazy"}
        fetchPriority={priority && !isDark ? "high" : "auto"}
        decoding="async"
        draggable={false}
        className={cn(crop, "block dark:hidden")}
      />
    </span>
  );
}
