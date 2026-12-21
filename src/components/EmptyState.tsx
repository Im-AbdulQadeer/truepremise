import type { ComponentProps, ReactNode } from "react";
import { useApiState } from "../apiArticles";
import { cn } from "../utils/cn";
import { IconArrow, Kicker } from "./ui";

/**
 * Clean empty state, used wherever the site has no published article to show yet.
 * Soft glass box, a quiet pulse icon, a short honest message and pill buttons.
 * No sample content, no placeholder stories.
 */
export function EmptyState({
  title,
  text,
  action,
  compact = false,
  tone = "page",
  className,
  children,
}: {
  title: string;
  text?: string;
  /** A pill button. Leave out for no button. */
  action?: { label: string; href: string };
  compact?: boolean;
  tone?: "page" | "dark";
  className?: string;
  children?: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <div
      role="status"
      className={cn(
        "relative isolate overflow-hidden text-center",
        dark ? "rounded-[28px] border border-white/10 bg-white/[0.05] text-white backdrop-blur-xl" : "rounded-[28px] border border-line glass text-ink",
        compact ? "px-5 py-8 sm:px-8 sm:py-10" : "px-5 py-14 sm:rounded-[36px] sm:px-10 sm:py-20",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-56 w-80 -translate-x-1/2 rounded-full bg-red/15 blur-[90px]" />
      <span
        aria-hidden
        className={cn(
          "mx-auto grid place-items-center rounded-full border",
          dark ? "border-white/20" : "border-line-strong",
          compact ? "h-11 w-11" : "h-14 w-14",
        )}
      >
        <span className="live-dot-red h-2.5 w-2.5 rounded-full bg-red" />
      </span>
      <h3 className={cn("mx-auto mt-5 max-w-xl text-balance font-serif font-semibold tracking-tight", compact ? "text-xl sm:text-2xl" : "text-[26px] sm:text-4xl")}>{title}</h3>
      {text && (
        <p className={cn("mx-auto mt-3 max-w-md text-pretty leading-relaxed", dark ? "text-white/70" : "text-muted", compact ? "text-[14.5px]" : "text-[15.5px] sm:text-[17px]")}>
          {text}
        </p>
      )}
      {action && (
        <a href={action.href} className={cn("btn-pill group mt-6 px-5 py-3", dark && "btn-pill-light")}>
          {action.label}
          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </a>
      )}
      {children}
    </div>
  );
}

/**
 * Shows the empty state only after the publishing API has answered. While the first answer is still on
 * its way it shows a quiet glass placeholder, so a reader never sees "no articles" flash before the news appears.
 */
export function EmptyOrLoading({ minHeight = "min-h-[320px]", ...props }: ComponentProps<typeof EmptyState> & { minHeight?: string }) {
  const { settled } = useApiState();
  if (settled) return <EmptyState {...props} />;
  return (
    <div
      aria-busy="true"
      aria-label="Loading articles"
      className={cn("animate-pulse rounded-[28px] border border-line glass sm:rounded-[36px]", minHeight, props.className)}
    />
  );
}

/** The /live page when no live article is published. */
export function LiveEmptyPage() {
  return (
    <div id="top" className="page-in mx-auto max-w-[1400px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <header className="grain relative isolate mt-1 overflow-hidden rounded-[30px] border border-line glass p-5 shadow-[0_40px_100px_-60px_rgba(0,0,0,0.6)] sm:mt-3 sm:rounded-[40px] sm:p-10 lg:p-14">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-28 -z-10 h-72 w-96 rounded-full bg-red/20 blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-72 w-96 rounded-full bg-silver/20 blur-[120px]" />
        <div className="min-w-0 max-w-2xl">
          <Kicker className="flex items-center gap-2.5">
            <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
            Live
          </Kicker>
          <h1 className="mt-4 text-balance font-serif text-[40px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink min-[400px]:text-[48px] sm:mt-5 sm:text-7xl lg:text-[88px]">
            No live coverage right now
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-[16.5px] leading-[1.6] text-muted sm:mt-5 sm:text-xl">
            When a story is breaking, every update appears here as it happens. Until then, read the newest reports on the home page.
          </p>
          <a href="/" className="btn-pill group mt-7 gap-2.5 px-5 py-3 sm:mt-8">
            <IconArrow className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to home
          </a>
        </div>
      </header>
    </div>
  );
}
