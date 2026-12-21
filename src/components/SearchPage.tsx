import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES } from "../data";
import { searchStories, searchSuggestions } from "../search";
import { authorHref, categoryHref, navigate, regionHref, searchHref } from "../router";
import { Crumbs } from "./ListingPage";
import { LatestTop5 } from "./LatestTop5";
import { Masthead, Stat, StoryList } from "./StoryList";
import { IconArrow, IconClose, IconSearch, Kicker } from "./ui";

const chip =
  "group inline-flex items-center gap-2 min-h-11 rounded-full border border-line bg-surface/60 py-1.5 pl-3.5 pr-3 text-[13px] font-medium text-ink backdrop-blur-xl transition duration-300 hover:-translate-y-px hover:border-red/50";

/** The page opened by pressing Enter in the search box, or by /search?q=word. */
export function SearchPage({ q }: { q: string }) {
  const [draft, setDraft] = useState(q);
  const inputRef = useRef<HTMLInputElement>(null);
  /** The last text written to the address bar by this page, so typing is never overwritten. */
  const pushed = useRef(q.trim());

  // The address changed from outside (for example, a new search from the popup).
  useEffect(() => {
    if (q.trim() !== pushed.current) {
      pushed.current = q.trim();
      setDraft(q);
    }
  }, [q]);

  // Keep the address in step with the box, a moment after typing stops.
  useEffect(() => {
    const t = draft.trim();
    if (t === pushed.current) return;
    const id = window.setTimeout(() => {
      pushed.current = t;
      navigate(searchHref(t), { replace: true });
    }, 350);
    return () => window.clearTimeout(id);
  }, [draft]);

  useEffect(() => {
    if (!q.trim()) inputRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const term = draft.trim();
  const results = useMemo(() => searchStories(term), [term]);
  const suggest = useMemo(() => searchSuggestions(term), [term]);
  const topics = useMemo(() => new Set(results.map((s) => s.cat)).size, [results]);
  const reporters = useMemo(() => new Set(results.map((s) => s.author)).size, [results]);
  const hasSuggest = suggest.authors.length + suggest.categories.length + suggest.regions.length > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    pushed.current = term;
    navigate(searchHref(term), { replace: true });
    inputRef.current?.blur();
  };

  return (
    <div id="top" className="page-in">
    <div className="mx-auto max-w-[1100px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Crumbs name="Search" />

      <Masthead
        decor={
          <IconSearch
            aria-hidden
            strokeWidth={0.5}
            className="pointer-events-none absolute -bottom-10 -right-6 -z-10 h-[260px] w-[260px] text-red/40 sm:-bottom-16 sm:right-4 sm:h-[380px] sm:w-[380px]"
          />
        }
      >
        <Kicker className="flex items-center gap-2.5">
          <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
          Search
        </Kicker>
        <h1 className="mt-4 text-balance font-serif text-[36px] font-semibold leading-[1] tracking-[-0.03em] text-ink min-[400px]:text-[42px] sm:mt-5 sm:text-6xl">
          {term ? (
            <>
              Results for <span className="break-words text-red">“{term.length > 48 ? `${term.slice(0, 48)}...` : term}”</span>
            </>
          ) : (
            "Search True Premise"
          )}
        </h1>
        <p className="mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-muted sm:mt-5 sm:text-lg" aria-live="polite">
          {!term
            ? "Type a headline, a topic, a region or a reporter name."
            : results.length === 0
              ? "No articles match these words."
              : `${results.length} ${results.length === 1 ? "article matches" : "articles match"} your search, best match first.`}
        </p>

        <form onSubmit={submit} role="search" className="mt-6 max-w-2xl sm:mt-8">
          <div className="flex items-center gap-2 rounded-full border border-line-strong bg-surface/70 py-1.5 pl-4 pr-1.5 backdrop-blur-xl transition-colors duration-300 focus-within:border-red sm:gap-3 sm:py-2 sm:pl-5 sm:pr-2">
            <IconSearch className="h-5 w-5 shrink-0 text-red" />
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={120}
              placeholder="Search headlines, topics, regions or reporters"
              aria-label="Search True Premise"
              enterKeyHint="search"
              autoComplete="off"
              className="bare-input min-w-0 flex-1 appearance-none border-0 bg-transparent py-2.5 text-base text-ink placeholder:text-muted sm:text-lg"
            />
            {draft && (
              <button
                type="button"
                onClick={() => {
                  setDraft("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-transparent text-muted transition active:bg-red active:text-white md:hover:bg-red md:hover:text-white"
              >
                <IconClose className="h-4 w-4" />
              </button>
            )}
            <button type="submit" className="btn-pill group h-10 shrink-0 px-4 sm:px-5">
              <span className="hidden min-[380px]:inline">Search</span>
              <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          </div>
        </form>

        {term && hasSuggest && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Go to</span>
            {suggest.authors.map((a) => (
              <a key={a.slug} href={authorHref(a.name)} className={chip}>
                {a.name}
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Reporter</span>
              </a>
            ))}
            {suggest.categories.map((c) => (
              <a key={c} href={categoryHref(c)} className={chip}>
                {c}
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Topic</span>
              </a>
            ))}
            {suggest.regions.map((r) => (
              <a key={r} href={regionHref(r)} className={chip}>
                {r}
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">Region</span>
              </a>
            ))}
          </div>
        )}

        {results.length > 0 && (
          <div className="mt-7 grid max-w-xl grid-cols-3 gap-2.5 sm:mt-9 sm:gap-3">
            <Stat label="Articles" value={String(results.length)} />
            <Stat label="Topics" value={String(topics)} />
            <Stat label="Reporters" value={String(reporters)} />
          </div>
        )}
      </Masthead>

      {results.length > 0 && (
        <section aria-label="Search results" className="mt-8 sm:mt-10">
          <StoryList items={results} q={term} />
        </section>
      )}

      {results.length === 0 && (
        <section
          aria-label={term ? "No results" : "Start a search"}
          className="relative mt-4 overflow-hidden rounded-[28px] border border-line glass p-6 text-center shadow-[0_30px_80px_-50px_rgba(0,0,0,0.5)] sm:mt-5 sm:rounded-[36px] sm:p-12"
        >
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-52 w-72 rounded-full bg-red/10 blur-3xl" />
          <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full border border-line-strong text-red">
            <IconSearch className="h-6 w-6" />
          </span>
          <h2 className="relative mt-5 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {term ? "No results found" : "What are you looking for?"}
          </h2>
          <p className="relative mx-auto mt-2.5 max-w-md text-pretty text-[15.5px] leading-relaxed text-muted">
            {term
              ? "Check the spelling or try a shorter word. You can also search by topic, region or reporter name."
              : "Search by headline, topic, region or reporter name. Or pick a topic below."}
          </p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-2">
            {CATEGORIES.slice(0, 8).map((c) => (
              <a key={c} href={categoryHref(c)} className={chip}>
                {c}
              </a>
            ))}
          </div>
          <a href="/" className="btn-pill group relative mt-6 gap-2.5 px-5 py-3">
            <IconArrow className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to home
          </a>
        </section>
      )}

    </div>

      {results.length === 0 && (
        <div className="mt-2 sm:mt-4">
          <LatestTop5 />
        </div>
      )}
    </div>
  );
}
