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
  "group/row -mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center gap-2.5 rounded-xl px-2 py-[7px] text-left text-[14.5px] font-medium text-muted transition-colors duration-200 hover:bg-ink/[0.05] hover:text-ink focus-visible:text-ink";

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
  children,
}: {
  title: string;
  count: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[26px] border border-line bg-white/45 p-5 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_18px_40px_-28px_rgba(9,9,11,0.25)] dark:bg-white/[0.05] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_50px_-30px_rgba(0,0,0,0.9)] sm:p-6",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-red/[0.10] blur-3xl dark:bg-red/[0.14]"
      />
      <header className="relative mb-3 flex items-center justify-between gap-3 border-b border-line pb-3">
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
      {/* ambient glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 hidden h-72 w-[700px] sm:block max-w-full -translate-x-1/2 rounded-full bg-red/[0.10] blur-[120px] dark:bg-red/20" />

      <div className="relative mx-auto max-w-[1400px] px-4 pb-6 pt-12 sm:px-8 sm:pt-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: logo, short about text, email pill */}
          <div className="relative z-10 flex flex-col items-start gap-5 lg:col-span-4 lg:gap-6">
            <a href="#top" aria-label="True Premise International News, back to top" className="block">
              <BrandLogo sizes="(min-width: 1024px) 320px, (min-width: 640px) 280px, 200px" className="h-12 sm:h-14 lg:h-16" />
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
          <div className="relative z-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[1.7fr_1fr_1fr] lg:col-span-8">
            <Box title="Categories" count={CATEGORIES.length} className="col-span-2 md:col-span-1">
              <ul className="grid flex-1 grid-cols-2 content-between gap-x-4">
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <button type="button" onClick={() => onFilter({ kind: "cat", value: c })} className={rowClass}>
                      <RowDot />
                      <span className="truncate">{c}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Box>

            <Box title="Regions" count={REGIONS.length}>
              <ul className="flex flex-1 flex-col justify-between">
                {REGIONS.map((r) => (
                  <li key={r}>
                    <button type="button" onClick={() => onFilter({ kind: "region", value: r })} className={rowClass}>
                      <RowDot />
                      <span className="truncate">{r}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Box>

            <Box title="True Premise" count={TRUST_ORDER.length}>
              <ul className="flex flex-1 flex-col justify-between">
                {TRUST_ORDER.map((slug) => (
                  <li key={slug}>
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

        {/* Big red outline wordmark: pulled up so about half of it sits behind the glass boxes (background layer) */}
        <div
          aria-hidden
          className="pointer-events-none relative z-0 -mb-[0.04em] -mt-[0.46em] select-none text-center font-serif text-[17vw] font-semibold uppercase leading-[0.82] tracking-tighter text-transparent sm:text-[13vw] min-[1500px]:text-[195px]"
          style={{ WebkitTextStroke: "1.5px rgba(225,6,19,0.7)" }}
        >
          True Premise
        </div>

        {/* Line + legal row */}
        <div className="relative z-10 mt-2 flex flex-col gap-4 border-t border-line pt-4 text-sm text-muted sm:mt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] leading-relaxed sm:text-sm">
            © 2026 True Premise International News | truepremise.tech | All rights reserved.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-0 sm:gap-y-1">
            <a href="/about" className="inline-flex min-h-11 items-center transition hover:text-ink">About</a>
            <a href="/privacy" className="inline-flex min-h-11 items-center transition hover:text-ink">Privacy</a>
            <a href="/contact" className="inline-flex min-h-11 items-center transition hover:text-ink">Contact</a>
            <a href="/terms" className="inline-flex min-h-11 items-center transition hover:text-ink">Terms</a>
            <a href="/corrections" className="inline-flex min-h-11 items-center transition hover:text-ink">Corrections Policy</a>
            <a href="/advertise" className="inline-flex min-h-11 items-center transition hover:text-ink">Advertise With Us</a>
            <a
              href="#top"
              className="btn-pill group px-4 py-2 font-medium"
            >
              Back to top
              <IconArrow className="h-4 w-4 -rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
