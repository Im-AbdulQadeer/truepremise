import { useEffect, useMemo, useRef, useState } from "react";
import { useApiState } from "../apiArticles";
import { STORIES, newestFirst, photo, timeAgo } from "../data";
import { articleHref, authorHref, categoryHref, navigate, regionHref, searchHref } from "../router";
import { searchStories, searchSuggestions } from "../search";
import { cn } from "../utils/cn";
import { IconArrow, IconClose, IconSearch, NewsCard } from "./ui";
import { Words } from "./Words";

const SUGGEST_CHIP =
  "inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 min-h-10 py-2 pl-3.5 pr-3.5 text-[13px] font-medium text-ink transition duration-300 hover:border-red/50";


/** How many matches the popup lists before "See all results". */
const POPUP_RESULTS = 6;

export default function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [closing, setClosing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /** Fade and lift out, then unmount. */
  const close = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, 170);
  };

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  /** Live matches: headline, category, region and author name. */
  const { version } = useApiState();
  const all = useMemo(() => searchStories(q), [q, version]);
  const results = all.slice(0, POPUP_RESULTS);
  const suggest = useMemo(() => searchSuggestions(q), [q, version]);
  const hasSuggest = suggest.authors.length + suggest.categories.length + suggest.regions.length > 0;

  /** Enter (or "See all results") opens the full results page. */
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const t = q.trim();
    if (!t) return;
    navigate(searchHref(t));
    close();
  };

  /** The two newest published articles. */
  const latest = useMemo(() => [...STORIES].sort(newestFirst).slice(0, 2), [version]);

  return (
    <div
      className={cn(
        "search-backdrop fixed inset-0 z-[100] flex items-start justify-center bg-black/55 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-6 lg:pt-8",
        closing && "is-closing",
      )}
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onClick={(e) => e.stopPropagation()}
        className="search-panel relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[680px] flex-col overflow-hidden rounded-[28px] border border-line bg-bg shadow-[0_40px_120px_-30px_rgba(0,0,0,0.75)]"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-52 w-72 rounded-full bg-red/10 blur-3xl"
        />

        {/* search box */}
        <form onSubmit={submit} role="search" className="relative shrink-0 p-3 sm:p-4">
          <div className="group flex items-center gap-3 rounded-full border border-line-strong bg-transparent px-4 py-2.5 transition-colors duration-300 focus-within:border-red sm:px-5 sm:py-3.5">
            <IconSearch className="h-5 w-5 shrink-0 text-red" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search headlines, topics, regions or reporters"
              aria-label="Search True Premise"
              enterKeyHint="search"
              className="bare-input min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-base text-ink placeholder:text-muted sm:text-lg"
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/10 text-ink transition md:hover:bg-red md:hover:text-white active:bg-red active:text-white"
              >
                <IconClose className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>

        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 sm:px-4 sm:pb-4" onClickCapture={(e) => (e.target as Element).closest("a,[role=link]") && close()}>
          {q.trim() === "" ? (
            <div className="px-1 pb-1">
              <div className="mb-3 flex items-center gap-2.5 px-1">
                <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
                <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">Latest articles</p>
              </div>
              {latest.length === 0 && (
                <p className="px-1 py-6 text-[14.5px] leading-relaxed text-muted">No articles are published yet. Search will list them here as soon as they are live.</p>
              )}
              <ul className="grid gap-3 sm:grid-cols-2">
                {latest.map((s) => (
                  <li key={s.id}>
                    <NewsCard s={s} variant="tile" className="h-[188px] sm:h-[210px]" />
                  </li>
                ))}
              </ul>
            </div>
          ) : results.length === 0 && !hasSuggest ? (
            <div className="px-4 py-8 text-center">
              <p className="font-serif text-xl font-semibold text-ink">No results found</p>
              <p className="mx-auto mt-2 max-w-sm text-[14.5px] leading-relaxed text-muted">Nothing matches “{q.trim()}”. Press Enter to see the latest stories instead.</p>
              <button type="button" onClick={() => submit()} className="btn-pill group mt-5 px-5 py-3">
                Open search page
                <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </div>
          ) : (
            <>
            {hasSuggest && (
              <div className="mb-2 flex flex-wrap items-center gap-2 px-1 pt-1">
                <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Go to</span>
                {suggest.authors.map((a) => (
                  <a key={a.slug} href={authorHref(a.name)} className={SUGGEST_CHIP}>
                    {a.name}
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">Reporter</span>
                  </a>
                ))}
                {suggest.categories.map((c) => (
                  <a key={c} href={categoryHref(c)} className={SUGGEST_CHIP}>
                    {c}
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">Topic</span>
                  </a>
                ))}
                {suggest.regions.map((r) => (
                  <a key={r} href={regionHref(r)} className={SUGGEST_CHIP}>
                    {r}
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">Region</span>
                  </a>
                ))}
              </div>
            )}
            <ul className="space-y-1">
              {results.map((s) => (
                <li key={s.id}>
                  <a
                    href={articleHref(s.id)}
                    className="story-link flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left transition hover:bg-surface active:bg-surface sm:gap-4"
                  >
                    <img src={photo(s.img, 160, 120)} alt="" width={80} height={56} loading="lazy" decoding="async" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-red">
                        {s.cat} · {s.region} · {timeAgo(s.mins)}
                      </span>
                      <span className="headline mt-0.5 line-clamp-2 block font-serif text-[17px] font-medium leading-snug text-ink">
                        <Words text={s.title} />
                      </span>
                      <span className="mt-1 block truncate text-[12.5px] text-muted">By {s.author}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {all.length > 0 && (
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line px-1 pt-3">
                <p className="min-w-0 truncate text-[13px] text-muted">
                  {all.length} {all.length === 1 ? "article" : "articles"} found
                </p>
                <button type="button" onClick={() => submit()} className="btn-pill group shrink-0 px-4 py-2.5">
                  See all results
                  <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </button>
              </div>
            )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
