import { apiBreaking } from "../apiArticles";
import { STORIES, newestFirst } from "../data";
import { articlePath } from "../router";
import { IconArrow } from "./ui";

/**
 * The strip under the header. It shows real published articles only, and each headline opens its own article.
 *  - Articles published with breaking set to true come first, under the label "Breaking".
 *  - With no breaking article, the strip shows the newest headlines under the label "Latest".
 *  - With no published article at all, the strip is not shown.
 */
export function Ticker() {
  const breaking = apiBreaking();
  const isBreaking = breaking.length > 0;
  const once = isBreaking
    ? breaking
    : [...STORIES]
        .sort(newestFirst)
        .slice(0, 6)
        .map((s) => ({ text: s.title, href: articlePath(s) }));
  if (once.length === 0) return null;
  // A short list is repeated so the scrolling strip never shows a gap.
  const filled = Array.from({ length: Math.ceil(4 / once.length) }, () => once).flat();
  const items = [...filled, ...filled];
  return (
    <div className="mx-auto max-w-[1400px] px-3 pt-2 sm:px-6 lg:px-8">
      {/* Full pill: both ends are perfect semicircles */}
      <div
        role="region"
        aria-label={isBreaking ? "Breaking news" : "Latest news"}
        className="relative flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#9c000e] via-red to-[#ff2a3a] p-1 text-white sm:p-1.5 shadow-[0_18px_44px_-18px_rgba(225,6,19,0.85),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.25)] ring-1 ring-inset ring-white/10 sm:gap-3"
      >
        {/* soft top sheen */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/[0.14] to-transparent"
        />

        {/* Left: round label pill with a RED live dot */}
        <div className="relative z-10 flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#0a0a0c] pl-2.5 pr-3 sm:h-11 sm:gap-2.5 sm:pl-3.5 sm:pr-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_6px_16px_-6px_rgba(0,0,0,0.7)] ring-1 ring-white/10 sm:h-10 sm:pl-4 sm:pr-5">
          <span className="live-dot-red relative h-2.5 w-2.5 shrink-0 rounded-full bg-red shadow-[0_0_10px_rgba(255,40,55,0.9)]" />
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white sm:tracking-[0.22em] sm:text-[11px]">
            {isBreaking ? "Breaking" : "Latest"}
          </span>
        </div>

        {/* Scrolling headlines (soft faded edges) */}
        <div
          className="marquee ticker-fade relative min-w-0 flex-1 overflow-hidden"
          aria-label={isBreaking ? "Breaking news headlines" : "Latest news headlines"}
        >
          <div className="marquee-track flex items-center">
            {items.map((t, i) => (
              <a
                key={i}
                href={t.href}
                title="Read now"
                className="flex min-h-11 shrink-0 items-center whitespace-nowrap text-[13px] font-medium tracking-[0.005em] text-white/90 transition duration-300 hover:text-white hover:[text-shadow:0_0_18px_rgba(255,255,255,0.65)] sm:text-[13.5px]"
              >
                {t.text}
                <span className="mx-5 inline-block h-1 w-1 rounded-full bg-white/60 sm:mx-7" aria-hidden />
              </a>
            ))}
          </div>
        </div>

        {/* Right: round cap button */}
        <a
          href="#latest"
          aria-label="Go to the latest news"
          className="group relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/25 text-white ring-1 ring-inset ring-white/20 backdrop-blur transition duration-300 active:bg-white active:text-red md:hover:bg-white md:hover:text-red sm:h-10 sm:w-10"
        >
          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}
