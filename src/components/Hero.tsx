import { useEffect, useState } from "react";
import { STORIES, newestFirst, photo, timeAgo, type Story } from "../data";
import { articleHref, categoryHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import { AuthorLink, Img, Chip, IconArrow, IconClock, Reveal, StoryRow } from "./ui";
import { EmptyOrLoading } from "./EmptyState";
import { Words } from "./Words";

/** How many top stories sit next to the hero. */
const TOP_COUNT = 4;
/** The hero turns into a three slide carousel only when there are enough articles to fill it without repeating. */
const CAROUSEL_MIN = 1 + 2 + TOP_COUNT;

/**
 * What the hero and Top stories show. Real published articles only, newest first.
 *  - Hero top story: the newest breaking article, else the newest article.
 *  - Top stories: the next newest articles.
 *  - With enough articles the hero also rotates through the two after the top story. Otherwise it is
 *    a single story, so nothing is shown twice on the first screen.
 */
function homePlan(): { hero: Story[]; top: Story[] } {
  const published = STORIES.filter((s) => s.api).sort(newestFirst);
  const lead = published.find((s) => s.breaking) ?? published[0];
  if (!lead) return { hero: [], top: [] };
  const next = published.filter((s) => s !== lead);
  const carousel = published.length >= CAROUSEL_MIN;
  const hero = carousel ? [lead, ...next.slice(0, 2)] : [lead];
  const top = (carousel ? next.slice(2) : next).slice(0, TOP_COUNT);
  return { hero, top };
}

export function Hero() {
  // Cheap to compute, and the page remounts whenever published articles change, so it is always current.
  const { hero, top } = homePlan();
  if (hero.length === 0) {
    return (
      <section id="top" className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <EmptyOrLoading
          minHeight="min-h-[420px] sm:min-h-[560px]"
          title="The first stories are on their way"
          text="True Premise is getting ready to publish. New reports appear here the moment they go live."
          action={{ label: "About True Premise", href: "/about" }}
          className="flex min-h-[420px] flex-col items-center justify-center sm:min-h-[560px]"
        />
      </section>
    );
  }
  return <HeroView hero={hero} top={top} />;
}

function HeroView({ hero, top }: { hero: Story[]; top: Story[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  /** Slides whose photo may load: the first one now, the next one only when it is about to show. */
  const [ready, setReady] = useState<number[]>([0]);
  useEffect(() => {
    setReady((r) => {
      const next = (i + 1) % hero.length;
      return r.includes(i) && r.includes(next) ? r : [...new Set([...r, i, next])];
    });
  }, [i, hero.length]);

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
            {hero.map((s, idx) => {
              const active = idx === i;
              return (
                <article
                  key={s.id}
                  aria-hidden={!active}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-1000",
                    active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
                  )}
                >
                  {ready.includes(idx) ? (
                    <Img
                      src={photo(s.img, 1400, 1000)}
                      phoneSrc={photo(s.img, 720, 1120)}
                      sizes="(min-width: 1024px) 66vw, 100vw"
                      alt={s.title}
                      eager={idx === 0}
                      className="absolute inset-0 origin-center transition-transform duration-[1600ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] will-change-transform md:group-hover:scale-[1.08]"
                      imgClassName={active ? "kenburns" : ""}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[#0c0c0f]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/5" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-5 pb-24 sm:p-9 sm:pb-28 lg:p-12 lg:pb-28">
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <Chip solid>
                        <span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
                        {idx === 0 ? (s.breaking ? "Breaking" : "Top story") : "Featured"}
                      </Chip>
                      <Chip to={categoryHref(s.cat)}>{s.cat}</Chip>
                      <Chip to={regionHref(s.region)}>{s.region}</Chip>
                    </div>
                    <a href={articleHref(s.id)} className="group block max-w-3xl">
                      <h1 className="headline font-serif text-[30px] font-semibold leading-[1.06] tracking-[-0.02em] text-white text-balance sm:text-5xl lg:text-[58px]">
                        <Words text={s.title} />
                      </h1>
                    </a>
                    <p className="mt-4 hidden max-w-2xl text-base leading-relaxed text-white/75 sm:block sm:text-lg">{s.dek}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/70">
                      <AuthorLink name={s.author} className="text-sm" />
                      <span className="flex items-center gap-1.5">
                        <IconClock className="h-4 w-4" />
                        {timeAgo(s.mins)} · {s.read} min read
                      </span>
                      <a href={articleHref(s.id)} className="btn-pill btn-pill-light group ml-auto px-5 py-3">
                        Read now
                        <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* slide controls */}
            {hero.length > 1 && (
            <div className="absolute inset-x-5 bottom-5 z-20 flex gap-2 max-sm:bottom-0 sm:inset-x-9 sm:bottom-8 lg:inset-x-12">
              {hero.map((h, idx) => (
                <button
                  key={h.id}
                  onClick={() => setI(idx)}
                  aria-label={`Show story ${idx + 1}`}
                  className="group/bar flex-1 text-left max-sm:py-5"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/25">
                    <span
                      key={`${idx}-${i}`}
                      onAnimationEnd={() => idx === i && setI((v) => (v + 1) % hero.length)}
                      className={cn("absolute inset-y-0 left-0 rounded-full bg-white", idx < i && "w-full", idx > i && "w-0")}
                      style={
                        idx === i
                          ? { animation: "bar 7s linear forwards", animationPlayState: paused ? "paused" : "running" }
                          : undefined
                      }
                    />
                  </span>
                  <span className="mt-2 hidden truncate font-mono text-[10px] uppercase tracking-[0.12em] text-white/60 transition group-hover/bar:text-white sm:block">
                    0{idx + 1} · {h.cat}
                  </span>
                </button>
              ))}
            </div>
            )}
            <style>{`@keyframes bar{from{width:0}to{width:100%}}`}</style>
          </div>
        </Reveal>

        {/* top stories */}
        <Reveal delay={120} className="lg:col-span-4">
          <div className="flex h-full flex-col rounded-[28px] border border-line glass p-4 sm:rounded-[36px] sm:p-6">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="font-serif text-2xl font-semibold tracking-tight">Top stories</h2>
              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                <span className="live-dot-red h-2 w-2 rounded-full bg-red" /> Live
              </span>
            </div>
            {top.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
                <p className="font-serif text-xl font-semibold tracking-tight">More top stories soon</p>
                <p className="mt-2 max-w-[16rem] text-[14.5px] leading-relaxed text-muted">The next reports will appear here as soon as they are published.</p>
              </div>
            ) : (
              <ol className="flex flex-1 flex-col divide-y divide-line">
                {top.map((s) => (
                  <li key={s.id} className="flex flex-1 items-center">
                    <StoryRow s={s} className="w-full py-3.5" />
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
