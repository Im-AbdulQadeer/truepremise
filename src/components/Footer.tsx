import type { ReactNode } from "react";
import { CATEGORIES, REGIONS } from "../data";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { BrandLogo } from "./Logo";
import { IconArrow, IconUpRight } from "./ui";
import { TRUST_ORDER, TRUST_PAGES } from "../trustContent";

const EMAIL = "contact@truepremise.tech";

/** Shared look for every link row inside the three boxes. */
const rowClass =
  "group/row -mx-2 flex shrink-0 min-h-11 w-[calc(100%+1rem)] items-center gap-2.5 rounded-xl px-2 py-1 max-md:min-h-[30px] max-md:py-0 max-md:text-[13.5px] [@media(pointer:fine)]:min-h-9 text-left text-[14.5px] font-medium text-muted transition-colors duration-200 hover:bg-ink/[0.05] hover:text-ink focus-visible:text-ink";

function RowDot() {
  return (
    <span
      aria-hidden
      className="h-1.5 w-1.5 shrink-0 scale-50 rounded-full bg-red opacity-0 transition duration-200 group-hover/row:scale-100 group-hover/row:opacity-100 group-focus-visible/row:scale-100 group-focus-visible/row:opacity-100"
    />
  );
}

function Box({
  title,
  count,
  className,
  flat,
  children,
}: {
  title: string;
  count: number;
  className?: string;
  flat?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "light-host relative flex flex-col overflow-hidden px-5 pb-2.5 pt-5 sm:px-6 sm:pb-3 sm:pt-6",
        // Desktop and tablet: each box has its own glass surface.
        // flat (phones): the box has no surface of its own, the shared wrapper supplies the one background.
        flat
          ? "md:rounded-[26px] md:border md:border-line md:bg-white/45 md:backdrop-blur-2xl md:backdrop-saturate-150 md:shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_18px_40px_-28px_rgba(9,9,11,0.25)] md:dark:bg-white/[0.05] md:dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_50px_-30px_rgba(0,0,0,0.9)]"
          : "rounded-[26px] border border-line bg-white/45 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_18px_40px_-28px_rgba(9,9,11,0.25)] dark:bg-white/[0.05] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_50px_-30px_rgba(0,0,0,0.9)]",
        className,
      )}
    >
      <div
        aria-hidden
        className="light-spot pointer-events-none absolute max-md:hidden -right-16 -top-16 h-40 w-40 rounded-full bg-red/[0.10] blur-3xl dark:bg-red/[0.14]"
      />
      <header className="relative mb-2 flex items-center justify-between gap-3 border-b border-line pb-3 max-md:mb-1 max-md:pb-2">
        <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-red">{title}</h4>
        <span className="font-mono text-[10px] tabular-nums tracking-widest text-muted/80">
          {String(count).padStart(2, "0")}
        </span>
      </header>
      <div className="relative flex flex-1 flex-col">{children}</div>
    </section>
  );
}

export function Footer({ onFilter }: { onFilter: (f: Filter) => void }) {
  return (
    <footer
      id="footer"
      className="relative mt-20 overflow-hidden bg-[#fafafa]/80 text-ink backdrop-blur-xl dark:bg-[#030304]/80 sm:mt-28"
    >
      {/* Top line: a thin full width divider at the very start of the footer, with a soft red tint */}
      <div aria-hidden className="footer-line pointer-events-none absolute inset-x-0 top-0 z-20" />

      {/* ambient glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 hidden h-72 w-[700px] sm:block max-w-full -translate-x-1/2 rounded-full bg-red/[0.10] blur-[120px] dark:bg-red/20" />

      <div className="relative mx-auto max-w-[1400px] px-4 pb-3 pt-12 sm:px-8 sm:pt-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: logo, short about text, email pill */}
          <div className="relative z-10 flex flex-col items-start gap-5 lg:col-span-4 lg:gap-6">
            <a href="#top" aria-label="True Premise International News, back to top" className="block">
              <BrandLogo className="h-12 sm:h-14 lg:h-16" />
            </a>

            <p className="max-w-md text-[14.5px] leading-[1.75] text-muted sm:text-[15px]">
              True Premise is a news site that reports on the world as it is. We cover politics, business,
              technology, health, security and more from six regions. Every story is checked before we publish it. Our aim
              is simple: clear facts that you can trust.
            </p>

            <a
              href={`mailto:${EMAIL}`}
              className="btn-pill group max-w-full gap-2.5 py-2.5 pl-4 pr-3.5 text-[14px] font-medium"
            >
              <span aria-hidden className="live-dot-red h-2 w-2 shrink-0 rounded-full bg-red" />
              <span className="truncate">{EMAIL}</span>
              <IconUpRight className="h-3.5 w-3.5 shrink-0 transition duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
            </a>
          </div>

          {/* Right: three boxes */}
          <div className="relative z-10 grid grid-cols-2 gap-3 sm:gap-4 items-stretch md:grid-cols-[1.7fr_1fr_1fr] lg:col-span-8">
            <Box title="Categories" count={CATEGORIES.length} className="col-span-2 max-md:hidden md:col-span-1">
              <ul className="grid flex-1 auto-rows-fr grid-cols-2 gap-x-4">
                {CATEGORIES.map((c) => (
                  <li key={c} className="flex items-center">
                    <button type="button" onClick={() => onFilter({ kind: "cat", value: c })} className={rowClass}>
                      <RowDot />
                      <span className="truncate">{c}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Box>

            <div className="relative col-span-2 grid grid-cols-2 overflow-hidden rounded-[26px] border border-line bg-white/45 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_18px_40px_-28px_rgba(9,9,11,0.25)] dark:bg-white/[0.05] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_50px_-30px_rgba(0,0,0,0.9)] md:contents">
              <div aria-hidden className="absolute bottom-5 left-1/2 top-5 z-10 w-px bg-line md:hidden" />
            <Box title="Regions" count={REGIONS.length} flat>
              <ul className="flex flex-1 flex-col">
                {REGIONS.map((r) => (
                  <li key={r} className="flex flex-1 items-center">
                    <button type="button" onClick={() => onFilter({ kind: "region", value: r })} className={rowClass}>
                      <RowDot />
                      <span className="truncate">{r}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Box>

            <Box title="True Premise" count={TRUST_ORDER.length} flat>
              <ul className="flex flex-1 flex-col">
                {TRUST_ORDER.map((slug) => (
                  <li key={slug} className="flex flex-1 items-center">
                    <a href={`/${slug}`} aria-label={TRUST_PAGES[slug].title} className={rowClass}>
                      <RowDot />
                      <span className="truncate">{TRUST_PAGES[slug].short}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Box>
            </div>
          </div>
        </div>

        {/* Line + legal row: copyright on the left, Back to top on the right */}
        <div className="relative z-10 mt-8 flex flex-row items-center justify-between gap-3 border-t border-line pb-1 pt-4 text-sm text-muted sm:mt-10 sm:gap-4">
          <p className="max-w-[64%] text-[12px] leading-snug sm:max-w-none sm:text-sm sm:leading-relaxed">
            <span className="block sm:hidden">© 2026 True Premise International</span>
            <span className="block sm:hidden">News | All rights reserved.</span>
            <span className="hidden sm:inline">© 2026 True Premise International News | truepremise.tech | All rights reserved.</span>
          </p>
          <a href="#top" className="btn-pill group shrink-0 whitespace-nowrap px-3 py-2 text-[12px] font-medium sm:px-4 sm:text-sm">
            Back to top
            <IconArrow className="h-4 w-4 -rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
