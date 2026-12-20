import { BREAKING } from "../data";

export function Ticker() {
  const items = [...BREAKING, ...BREAKING];
  return (
    <div className="mx-auto max-w-[1400px] px-3 pt-2 sm:px-6 lg:px-8">
      <div className="relative flex items-stretch overflow-hidden rounded-2xl bg-gradient-to-r from-[#b30010] via-red to-[#ff2a3a] text-white shadow-[0_14px_40px_-16px_rgba(225,6,19,0.8)]">
        <div className="relative z-10 flex shrink-0 items-center gap-2.5 bg-black px-4 py-3 sm:px-5">
          <span className="live-dot relative h-2.5 w-2.5 rounded-full bg-white" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]">Breaking</span>
          <span className="absolute -right-3 top-0 h-full w-6 skew-x-[-18deg] bg-black" aria-hidden />
        </div>
        <div className="marquee relative flex-1 overflow-hidden py-3 pl-6" aria-label="Breaking news headlines">
          <div className="marquee-track flex items-center">
            {items.map((t, i) => (
              <a key={i} href="#latest" className="flex shrink-0 items-center whitespace-nowrap text-[13.5px] font-medium hover:underline">
                {t}
                <span className="mx-6 inline-block h-1.5 w-1.5 rotate-45 bg-white/70" aria-hidden />
              </a>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#ff2a3a] to-transparent" />
        </div>
      </div>
    </div>
  );
}
