import { useState } from "react";
import { byId, photo, timeAgo } from "../data";
import { articleHref, categoryHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import { Img, Chip, GoLink, IconArrow, IconClock, Reveal } from "./ui";

const HERO_IDS = [1, 4, 7];
const TOP_IDS = [2, 3, 5, 6];

export function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  return (
    <section id="top" className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        {/* hero carousel */}
        <Reveal className="lg:col-span-8">
          <div
            className="grain group relative h-[560px] overflow-hidden rounded-[28px] bg-black text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] sm:h-[620px] sm:rounded-[36px] lg:h-[700px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {HERO_IDS.map((id, idx) => {
              const s = byId(id);
              const active = idx === i;
              return (
                <article
                  key={id}
                  aria-hidden={!active}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-1000",
                    active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
                  )}
                >
                  <Img
                    src={photo(s.img, 1400, 1000)}
                    alt={s.title}
                    eager={idx === 0}
                    className="absolute inset-0"
                    imgClassName={active ? "kenburns" : ""}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/5" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-5 pb-24 sm:p-9 sm:pb-28 lg:p-12 lg:pb-28">
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <Chip solid>
                        <span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
                        {idx === 0 ? "Top story" : "Featured"}
                      </Chip>
                      <Chip to={categoryHref(s.cat)}>{s.cat}</Chip>
                      <Chip to={regionHref(s.region)}>{s.region}</Chip>
                    </div>
                    <a href={articleHref(s.id)} className="story-link block max-w-3xl">
                      <h1 className="headline font-serif text-[30px] font-semibold leading-[1.06] tracking-[-0.02em] text-balance sm:text-5xl lg:text-[58px]">
                        {s.title}
                      </h1>
                    </a>
                    <p className="mt-4 hidden max-w-2xl text-base leading-relaxed text-white/75 sm:block sm:text-lg">{s.dek}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/70">
                      <span className="flex items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15 font-mono text-[10px] text-white backdrop-blur">
                          {s.author
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                        {s.author}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <IconClock className="h-4 w-4" />
                        {timeAgo(s.mins)} · {s.read} min read
                      </span>
                      <a
                        href={articleHref(s.id)}
                        className="group/btn ml-auto inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-black transition hover:bg-red hover:text-white"
                      >
                        Read story
                        <IconArrow className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* live readers pill */}
            <div className="absolute right-4 top-4 z-20 hidden items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] backdrop-blur-xl sm:flex">
              <span className="live-dot-red h-2 w-2 rounded-full bg-red" />
              {byId(HERO_IDS[i]).views?.toLocaleString("en-GB")} reading now
            </div>

            {/* slide controls */}
            <div className="absolute inset-x-5 bottom-5 z-20 flex gap-2 sm:inset-x-9 sm:bottom-8 lg:inset-x-12">
              {HERO_IDS.map((id, idx) => (
                <button
                  key={id}
                  onClick={() => setI(idx)}
                  aria-label={`Show story ${idx + 1}`}
                  className="group/bar flex-1 text-left"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/25">
                    <span
                      key={`${idx}-${i}`}
                      onAnimationEnd={() => idx === i && setI((v) => (v + 1) % HERO_IDS.length)}
                      className={cn("absolute inset-y-0 left-0 rounded-full bg-white", idx < i && "w-full", idx > i && "w-0")}
                      style={
                        idx === i
                          ? { animation: "bar 7s linear forwards", animationPlayState: paused ? "paused" : "running" }
                          : undefined
                      }
                    />
                  </span>
                  <span className="mt-2 hidden truncate font-mono text-[10px] uppercase tracking-[0.12em] text-white/60 transition group-hover/bar:text-white sm:block">
                    0{idx + 1} · {byId(id).cat}
                  </span>
                </button>
              ))}
            </div>
            <style>{`@keyframes bar{from{width:0}to{width:100%}}`}</style>
          </div>
        </Reveal>

        {/* top stories */}
        <Reveal delay={120} className="lg:col-span-4">
          <div className="flex h-full flex-col rounded-[28px] border border-line glass p-4 sm:rounded-[36px] sm:p-6">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="font-serif text-2xl font-semibold tracking-tight">Top stories</h2>
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                <span className="live-dot-red h-2 w-2 rounded-full bg-red" /> Live
              </span>
            </div>
            <ol className="flex flex-1 flex-col divide-y divide-line">
              {TOP_IDS.map((id, n) => {
                const s = byId(id);
                return (
                  <li key={id} className="flex-1">
                    <a href={articleHref(s.id)} className="story-link group flex h-full items-center gap-4 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                          <span className="text-red">0{n + 1}</span>
                          <span className="text-muted">
                            <GoLink to={categoryHref(s.cat)} className="hover:text-red">
                              {s.cat}
                            </GoLink>{" "}
                            · {timeAgo(s.mins)}
                          </span>
                        </div>
                        <h3 className="headline font-serif text-[17px] font-medium leading-snug tracking-tight text-ink sm:text-lg">
                          {s.title}
                        </h3>
                      </div>
                      <Img
                        src={photo(s.img, 240, 240)}
                        alt=""
                        className="h-20 w-20 shrink-0 rounded-2xl sm:h-[88px] sm:w-[88px]"
                        imgClassName="transition-transform duration-700 group-hover:scale-110"
                      />
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
