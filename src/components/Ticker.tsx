import { apiBreaking } from "../apiArticles";
import { BREAKING } from "../data";
import { LIVE_HREF } from "../router";
import { IconArrow } from "./ui";

/**
 * The sample breaking headlines open the live blog page. Articles published through the API with
 * breaking set to true come first, and each one opens its own article.
 */
export function Ticker() {
  const once = [...apiBreaking(), ...BREAKING.map((text) => ({ text, href: LIVE_HREF }))];
  const items = [...once, ...once];
  return (
    <div className="mx-auto max-w-[1400px] px-3 pt-2 sm:px-6 lg:px-8">
      {/* Full pill: both ends are perfect semicircles */}
      <div
        role="region"
        aria-label="Breaking news"
        className="relative flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#9c000e] via-red to-[#ff2a3a] p-1.5 text-white shadow-[0_18px_44px_-18px_rgba(225,6,19,0.85),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.25)] ring-1 ring-inset ring-white/10 sm:gap-3"
      >
        {/* soft top sheen */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/[0.14] to-transparent"
        />

        {/* Left: round label pill with a RED live dot */}
        <div className="relative z-10 flex h-11 shrink-0 items-center gap-2.5 rounded-full bg-[#0a0a0c] pl-3.5 pr-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_6px_16px_-6px_rgba(0,0,0,0.7)] ring-1 ring-white/10 sm:h-10 sm:pl-4 sm:pr-5">
          <span className="live-dot-red relative h-2.5 w-2.5 shrink-0 rounded-full bg-red shadow-[0_0_10px_rgba(255,40,55,0.9)]" />
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.22em] text-white sm:text-[11px]">
            Breaking
          </span>
        </div>

        {/* Scrolling headlines (soft faded edges) */}
        <div
          className="marquee ticker-fade relative min-w-0 flex-1 overflow-hidden"
          aria-label="Breaking news headlines"
        >
          <div className="marquee-track flex items-center">
            {items.map((t, i) => (
              <a
                key={i}
                href={t.href}
                title={t.href === LIVE_HREF ? "Follow the live blog" : "Read the story"}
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
          className="group relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/25 text-white ring-1 ring-inset ring-white/20 backdrop-blur transition duration-300 active:bg-white active:text-red md:hover:bg-white md:hover:text-red sm:h-10 sm:w-10"
        >
          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </a>
      </div>
    </div>
  );
}
