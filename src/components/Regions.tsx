import { useState } from "react";
import { REGIONS, REGION_META, STORIES, photo } from "../data";
import { cn } from "../utils/cn";
import type { Filter } from "./Header";
import { IconArrow, Reveal, SectionHeader } from "./ui";

/** True while the panels are stacked vertically (below the lg breakpoint, phones and small screens). */
const isStacked = () => typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;

export function Regions({ onFilter }: { onFilter: (f: Filter) => void }) {
  const [active, setActive] = useState(3);
  return (
    <section id="regions" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <SectionHeader eyebrow="Where we report from" title="News from every region" />
      <Reveal>
        <div className="flex flex-col gap-3 lg:h-[480px] lg:flex-row lg:gap-4">
          {REGIONS.map((r, i) => {
            const meta = REGION_META[r];
            const count = STORIES.filter((s) => s.region === r).length;
            const on = active === i;
            const countLabel = count === 0 ? "No stories yet" : `${count} ${count === 1 ? "story" : "stories"}`;
            return (
              <button
                key={r}
                // Desktop: hover or keyboard focus expands the panel, click opens the region page.
                // Stacked (mobile): a tap fires mouseenter and focus first, so they are ignored here.
                // First tap expands the panel, a second tap on the open panel opens the region page.
                onMouseEnter={() => { if (!isStacked()) setActive(i); }}
                onFocus={() => { if (!isStacked()) setActive(i); }}
                onClick={() => {
                  if (isStacked() && !on) {
                    setActive(i);
                    return;
                  }
                  onFilter({ kind: "region", value: r });
                }}
                className={cn(
                  "group relative overflow-hidden rounded-[26px] bg-[#0c0c0f] text-left text-white transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)] lg:h-auto lg:min-w-0 lg:basis-0",
                  on ? "h-56 lg:grow-[4]" : "h-[72px] lg:grow-[1]",
                )}
                aria-label={`${r} news`}
              >
                <img
                  src={photo(meta.img, 640, 768)}
                  srcSet={[320, 480, 640, 800].map((w) => `${photo(meta.img, w, Math.round(w * 1.2))} ${w}w`).join(", ")}
                  sizes="(min-width: 1024px) 40vw, 50vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition duration-[1200ms]",
                    on ? "lg:scale-105" : "lg:scale-100 lg:brightness-[0.6] lg:saturate-50",
                  )}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />
                <span
                  className={cn(
                    "absolute inset-0 bg-gradient-to-b from-red/0 to-red/40 opacity-0 transition-opacity duration-500",
                    on && "lg:opacity-100",
                  )}
                />
                <span className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
                  0{i + 1}
                </span>
                <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/30 backdrop-blur transition group-hover:bg-red">
                  <IconArrow className="h-4 w-4 -rotate-45" />
                </span>
                <span className="absolute inset-x-4 bottom-4 block">
                  <span
                    className={cn(
                      "block font-serif text-2xl font-semibold leading-none tracking-tight sm:text-3xl",
                      !on && "lg:absolute lg:bottom-0 lg:left-0 lg:text-2xl lg:[writing-mode:vertical-rl] lg:rotate-180",
                    )}
                  >
                    {r}
                  </span>
                  <span className={cn("mt-2 block overflow-hidden transition-all duration-500", on ? "max-h-24 opacity-100" : "max-h-0 opacity-0")}>
                    <span className="block text-sm leading-snug text-white/75">{meta.blurb}</span>
                    <span className="mt-2 inline-block font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/90">
                      {countLabel} →
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
