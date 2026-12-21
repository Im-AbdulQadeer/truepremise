import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { IconArrow } from "./ui";

/**
 * Sideways card row with working arrows.
 *
 *   const rail = useRail();
 *   <RailButtons rail={rail} />             the left and right arrow buttons (top right of a section)
 *   <RailTrack rail={rail}>...</RailTrack>  the scrolling row; every child is one card
 *
 * The arrows scroll by the cards that are visible, stay in step with touch scrolling and the
 * keyboard, and switch off (dimmed) when there is nothing more to scroll in that direction.
 */
export function useRail() {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 4, end: max <= 4 || el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = "ResizeObserver" in window ? new ResizeObserver(update) : null;
    ro?.observe(el);
    Array.from(el.children).forEach((c) => ro?.observe(c));
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro?.disconnect();
    };
  }, [update]);

  const go = useCallback((dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const style = getComputedStyle(el);
    const gap = parseFloat(style.columnGap) || 0;
    const pad = parseFloat(style.paddingLeft) || 0;
    const step = (first?.getBoundingClientRect().width ?? el.clientWidth * 0.8) + gap;
    const visible = Math.max(1, Math.floor((el.clientWidth - pad * 2 + gap) / step));
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step * visible, behavior: reduce ? "auto" : "smooth" });
  }, []);

  return { ref, edge, go };
}

type RailApi = ReturnType<typeof useRail>;

/** Two round arrow buttons: transparent, thin outline, red background on hover. */
export function RailButtons({ rail, className, label }: { rail: RailApi; className?: string; label: string }) {
  const base = "btn-pill h-11 w-11 shrink-0 px-0 disabled:pointer-events-none disabled:opacity-35";
  return (
    <div role="group" aria-label={`${label} scroll controls`} className={cn("flex items-center gap-2", className)}>
      <button type="button" onClick={() => rail.go(-1)} disabled={rail.edge.start} aria-label={`Scroll ${label} left`} className={base}>
        <IconArrow className="h-[18px] w-[18px] rotate-180" />
      </button>
      <button type="button" onClick={() => rail.go(1)} disabled={rail.edge.end} aria-label={`Scroll ${label} right`} className={base}>
        <IconArrow className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}

/**
 * The scrolling row. It bleeds to the screen edge so the next card peeks in, and it keeps a little
 * room above and below so the hover light of a card is never cut off.
 * `itemClassName` sets the width of one card.
 */
export function RailTrack({
  rail,
  label,
  children,
  itemClassName,
}: {
  rail: RailApi;
  label: string;
  children: ReactNode[];
  itemClassName: string;
}) {
  return (
    <div
      ref={rail.ref}
      role="region"
      aria-label={label}
      className="rail-track no-scrollbar -mx-3 -my-6 flex gap-4 overflow-x-auto scroll-smooth px-3 py-6 scroll-px-3 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:-mx-8 lg:gap-5 lg:px-8 lg:scroll-px-8"
    >
      {children.map((child, i) => (
        <div key={i} className={cn("min-w-0 shrink-0 snap-start", itemClassName)}>
          {child}
        </div>
      ))}
    </div>
  );
}
