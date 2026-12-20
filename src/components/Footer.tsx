import { CATEGORIES, FOOTER_LINKS, REGIONS } from "../data";
import type { Filter } from "./Header";
import { Logo } from "./Logo";
import { IconArrow, IconUpRight } from "./ui";

export function Footer({ onFilter }: { onFilter: (f: Filter) => void }) {
  return (
    <footer id="footer" className="relative mt-24 overflow-hidden bg-[#030304] text-white sm:mt-32">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red to-transparent" />
      <div className="absolute -top-40 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-red/20 blur-[120px]" />

      <div className="relative mx-auto max-w-[1400px] px-5 pb-10 pt-16 sm:px-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div style={{ "--ink": "#ffffff" } as React.CSSProperties}>
              <Logo size="lg" stacked className="origin-left scale-[0.8] sm:scale-100" />
            </div>
            <p className="mt-6 max-w-sm leading-relaxed text-white/60">
              Independent international journalism, built on verified facts and a simple promise: start from the true premise.
            </p>
            <div className="mt-6 space-y-2 text-sm">
              <a href="mailto:support@truepremise.tech" className="group flex items-center gap-2 text-white/80 transition hover:text-white">
                <span className="w-20 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Support</span>
                support@truepremise.tech
                <IconUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </a>
              <a href="mailto:ads@truepremise.tech" className="group flex items-center gap-2 text-white/80 transition hover:text-white">
                <span className="w-20 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">Advertising</span>
                ads@truepremise.tech
                <IconUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </a>
            </div>
            <div className="mt-8 flex gap-2">
              {["X", "Fb", "In", "Yt", "Ig"].map((s) => (
                <a
                  key={s}
                  href="#top"
                  aria-label={s}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/15 font-mono text-xs text-white/70 transition hover:border-red hover:bg-red hover:text-white"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8 lg:pl-10">
            <div>
              <h4 className="mb-5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-red">Topics</h4>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <button onClick={() => onFilter({ kind: "cat", value: c })} className="transition hover:text-white hover:underline">
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-red">Regions</h4>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                {REGIONS.map((r) => (
                  <li key={r}>
                    <button onClick={() => onFilter({ kind: "region", value: r })} className="transition hover:text-white hover:underline">
                      {r}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h4 className="mb-5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-red">True Premise</h4>
              <ul className="space-y-2.5 text-[15px] text-white/70">
                {FOOTER_LINKS.map((l) => (
                  <li key={l}>
                    <a href="#footer" className="transition hover:text-white hover:underline">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="pointer-events-none mt-16 select-none text-center font-serif text-[17vw] font-semibold uppercase leading-[0.8] tracking-tighter text-transparent sm:text-[13vw]"
          style={{ WebkitTextStroke: "1px rgba(255,255,255,0.12)" }}
        >
          True Premise
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} True Premise — International News · truepremise.tech · All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#footer" className="hover:text-white">Privacy</a>
            <a href="#footer" className="hover:text-white">Terms</a>
            <a href="#footer" className="hover:text-white">Corrections</a>
            <a href="#top" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-white/80 transition hover:border-red hover:bg-red hover:text-white">
              Back to top <IconArrow className="h-4 w-4 -rotate-90" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
