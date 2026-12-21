import { useMemo } from "react";
import { articleCountLabel, getAuthor } from "../authors";
import { STORIES, newestFirst, timeAgo } from "../data";
import { categoryHref } from "../router";
import { Crumbs } from "./ListingPage";
import { Masthead, Stat, StoryList } from "./StoryList";
import { Avatar, Kicker, Reveal, SectionHeader } from "./ui";

/** One page design for every author on the site. Initials in a circle, never a photo. */
export function AuthorPage({ name }: { name: string }) {
  const author = useMemo(() => getAuthor(name), [name]);
  const { stories, topics } = author;

  // An author with only a few articles gets a short "keep reading" list, so the page feels complete.
  const more = useMemo(() => {
    if (stories.length >= 3) return [];
    const cats = new Set(stories.map((s) => s.cat));
    return STORIES.filter((s) => s.author !== name)
      .sort((a, b) => Number(cats.has(b.cat)) - Number(cats.has(a.cat)) || (b.views ?? 0) - (a.views ?? 0) || newestFirst(a, b))
      .slice(0, 3);
  }, [stories, name]);

  return (
    <div id="top" className="page-in mx-auto max-w-[1100px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Crumbs name={author.name} />

      <Masthead
        decor={
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-12 -right-2 -z-10 select-none font-serif text-[230px] font-semibold uppercase leading-none text-transparent sm:-bottom-24 sm:right-6 sm:text-[340px]"
            style={{ WebkitTextStroke: "1.5px rgba(225,6,19,0.3)" }}
          >
            {author.name.replace(/^(Dr|Col|Captain)\.?\s+/i, "").charAt(0)}
          </span>
        }
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-end lg:gap-12">
          <div className="min-w-0">
            <div className="flex items-center gap-4 sm:gap-6">
              <Avatar name={author.name} className="h-[72px] w-[72px] text-2xl sm:h-28 sm:w-28 sm:text-4xl" />
              <div className="min-w-0">
                <Kicker className="flex items-center gap-2.5">
                  <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
                  Author
                </Kicker>
                <p className="mt-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted sm:mt-3 sm:text-[13px]">{author.role}</p>
              </div>
            </div>

            <h1 className="mt-6 text-balance font-serif text-[38px] font-semibold leading-[1] tracking-[-0.03em] text-ink min-[400px]:text-[44px] sm:mt-8 sm:text-6xl lg:text-[72px]">
              {author.name}
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-[16.5px] leading-[1.65] text-muted sm:mt-5 sm:text-xl">{author.bio}</p>

            {topics.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-7">
                <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Writes about</span>
                {topics.map(([c, n]) => (
                  <a
                    key={c}
                    href={categoryHref(c)}
                    className="group inline-flex items-center gap-2 min-h-11 rounded-full border border-line bg-surface/60 py-1.5 pl-3.5 pr-2.5 text-[13px] font-medium text-ink backdrop-blur-xl transition duration-300 hover:-translate-y-px hover:border-red/50"
                  >
                    {c}
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink/[0.07] px-1 font-mono text-[10px] font-semibold text-muted transition-colors group-hover:bg-red group-hover:text-white">
                      {n}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <Stat label="Articles" value={String(stories.length)} />
            <Stat label="Topics" value={String(topics.length)} />
            <Stat label="Latest" value={timeAgo(stories[0].mins).replace(" ago", "")} />
          </div>
        </div>
      </Masthead>

      <section aria-label={`Articles by ${author.name}`} className="mt-14 sm:mt-20">
        <Reveal>
          <SectionHeader eyebrow={`${articleCountLabel(stories.length)}, newest first`} title={`Articles by ${author.name}`} />
        </Reveal>
        <StoryList items={stories} />
      </section>

      {more.length > 0 && (
        <section aria-label="Keep reading" className="mt-14 sm:mt-20">
          <Reveal>
            <SectionHeader eyebrow="More top stories" title="Keep reading" />
          </Reveal>
          <StoryList items={more} />
        </section>
      )}
    </div>
  );
}
