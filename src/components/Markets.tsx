import { MARKETS } from "../data";
import { cn } from "../utils/cn";
import { Reveal } from "./ui";

function Spark({ pts, up }: { pts: number[]; up: boolean }) {
  const w = 96;
  const h = 34;
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const d = pts
    .map((p, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - 3 - ((p - min) / (max - min || 1)) * (h - 6);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const color = up ? "#22c55e" : "#e10613";
  const id = `sp${pts.join("")}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-24" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Markets() {
  return (
    <section className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 lg:px-8" aria-label="Markets">
      <Reveal>
        <div className="flex items-stretch gap-3 overflow-hidden rounded-[24px] border border-line bg-surface p-2 sm:p-3">
          <div className="hidden shrink-0 flex-col justify-center rounded-2xl bg-ink px-5 text-bg md:flex">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-60">Markets</span>
            <span className="font-serif text-xl font-semibold">Live prices</span>
          </div>
          <div className="no-scrollbar -mx-1 flex flex-1 snap-x gap-2 overflow-x-auto px-1">
            {MARKETS.map((m) => {
              const up = m.chg >= 0;
              return (
                <div
                  key={m.sym}
                  className="flex min-w-[210px] shrink-0 snap-start items-center justify-between gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-surface-2"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{m.sym}</p>
                    <p className="font-serif text-lg font-semibold tabular-nums">{m.val}</p>
                    <p className={cn("font-mono text-[11px] font-medium tabular-nums", up ? "text-emerald-500" : "text-red")}>
                      {up ? "▲" : "▼"} {Math.abs(m.chg).toFixed(2)}%
                    </p>
                  </div>
                  <Spark pts={m.pts} up={up} />
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
