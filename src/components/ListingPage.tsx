import { useEffect, useMemo, useRef } from "react";
import { initials } from "../articles";
import { CATEGORIES, REGIONS, STORIES, photo, timeAgo, type Category, type Region, type Story } from "../data";
import { CATEGORY_BLURB, REGION_BLURB } from "../pages";
import { articleHref, categoryHref, regionHref } from "../router";
import { cn } from "../utils/cn";
import { Chip, IconArrow, IconChevron, IconClock, Img, Kicker, Reveal, SectionHeader } from "./ui";

/** One page design, used for all 14 categories and all 6 regions. */
export type ListingTarget = { kind: "cat"; value: Category } | { kind: "region"; value: Region };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* ---------- Browse bar: every topic and every region, one tap away ---------- */
function NavPill({ href, active, tone = "ink", children }: { href: string; active: boolean; tone?: "ink" | "red"; children: React.ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);

  // Keep the current page visible inside the horizontally scrolling mobile rows.
  useEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!active || !el || !box || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2 });
  }, [active]);

  return (
    <a
      ref={ref}
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-flex h-9 shrink-0 select-none items-center gap-2 rounded-full px-4 text-[13px] font-medium tracking-[0.005em] ring-1 ring-inset transition-all duration-300 ease-out active:scale-[0.97] sm:h-[38px]",
        active
          ? tone === "red"
            ? "bg-gradient-to-b from-[#f01a28] to-[#b8000d] text-white shadow-[0_10px_24px_-10px_rgba(225,6,19,0.9),inset_0_1px_0_rgba(255,255,255,0.28)] ring-red/80"
            : "bg-ink text-bg shadow-[0_10px_24px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] ring-ink"
          : "bg-surface-2/70 text-muted ring-line hover:-translate-y-px hover:bg-surface-2 hover:text-ink hover:ring-red/40",
      )}
    >
      {active && tone === "ink" && <span className="live-dot-red h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden />}
      {children}
    </a>
  );
}

function PillRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:gap-5">
      <span className="shrink-0 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:w-[76px] sm:pt-[11px]">{label}</span>
      <div className="no-scrollbar relative -mx-3 flex min-w-0 flex-1 gap-2 overflow-x-auto px-3 [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-32px),transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:[mask-image:none]">
        {children}
      </div>
    </div>
  );
}

function BrowseBar({ target }: { target: ListingTarget }) {
  return (
    <nav
      aria-label="Browse topics and regions"
      className="space-y-4 rounded-[26px] border border-line bg-surface/70 p-3 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-4"
    >
      <PillRow label="Topics">
        {CATEGORIES.map((c) => (
          <NavPill key={c} href={categoryHref(c)} active={target.kind === "cat" && target.value === c}>
            {c}
          </NavPill>
        ))}
      </PillRow>
      <PillRow label="Regions">
        {REGIONS.map((r) => (
          <NavPill key={r} tone="red" href={regionHref(r)} active={target.kind === "region" && target.value === r}>
            {r}
          </NavPill>
        ))}
      </PillRow>
    </nav>
  );
}

/* ---------- Page header ---------- */
function Crumbs({ name }: { name: string }) {
  return (
    <nav aria-label="Breadcrumb" className="max-w-full">
      <ol className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-line bg-glass px-2 py-1 text-[12.5px] backdrop-blur-xl sm:text-[13px]">
        <li className="shrink-0">
          <a
            href="#/"
            className="rounded-full px-2.5 py-1.5 font-medium text-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:text-ink"
          >
            Home
          </a>
        </li>
        <li aria-hidden className="shrink-0">
          <IconChevron className="h-3.5 w-3.5 -rotate-90 text-muted/60" />
        </li>
        <li className="min-w-0">
          <span aria-current="page" className="block truncate px-2.5 py-1.5 font-semibold text-ink">
            {name}
          </span>
        </li>
      </ol>
    </nav>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-surface/60 px-3.5 py-3 backdrop-blur-xl sm:px-5 sm:py-4">
      <p className="truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-muted sm:text-[10px]">{label}</p>
      <p className="mt-1.5 truncate font-serif text-[22px] font-semibold leading-none tracking-tight text-ink sm:text-[28px]">{value}</p>
    </div>
  );
}

function Masthead({ target, stories }: { target: ListingTarget; stories: Story[] }) {
  const isCat = target.kind === "cat";
  const name = target.value;
  const blurb = isCat ? CATEGORY_BLURB[target.value] : REGION_BLURB[target.value];

  // The other side of the map: regions covered by a topic, or topics covered by a region.
  const spread = useMemo(() => {
    const m = new Map<string, number>();
    stories.forEach((s) => {
      const k = isCat ? s.region : s.cat;
      m.set(k, (m.get(k) ?? 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [stories, isCat]);

  return (
    <header className="grain relative isolate mt-5 overflow-hidden rounded-[30px] border border-line glass p-5 shadow-[0_40px_100px_-60px_rgba(0,0,0,0.6)] sm:mt-7 sm:rounded-[40px] sm:p-10 lg:p-14">
      {/* atmosphere */}
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-28 -z-10 h-72 w-96 rounded-full bg-red/20 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-72 w-96 rounded-full bg-silver/20 blur-[120px]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] dark:opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "linear-gradient(180deg, #000, transparent 85%)",
          WebkitMaskImage: "linear-gradient(180deg, #000, transparent 85%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-12 -right-2 -z-10 select-none font-serif text-[230px] font-semibold uppercase leading-none text-transparent sm:-bottom-24 sm:right-6 sm:text-[360px] lg:-bottom-32 lg:text-[460px]"
        style={{ WebkitTextStroke: "1.5px rgba(225,6,19,0.3)" }}
      >
        {name.charAt(0)}
      </span>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-end lg:gap-14">
        <div className="min-w-0">
          <Kicker className="flex items-center gap-2.5">
            <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
            {isCat ? "Topic" : "Region"}
          </Kicker>
          <h1 className="mt-4 text-balance font-serif text-[40px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink min-[400px]:text-[48px] sm:mt-5 sm:text-7xl lg:text-[96px]">
            {name}
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-[16.5px] leading-[1.6] text-muted sm:mt-5 sm:text-xl">{blurb}</p>

          {spread.length > 1 && (
            <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-7">
              <span className="mr-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">{isCat ? "Reported from" : "Covering"}</span>
              {spread.map(([k, n]) => (
                <a
                  key={k}
                  href={isCat ? regionHref(k as Region) : categoryHref(k as Category)}
                  className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 py-1.5 pl-3.5 pr-2.5 text-[13px] font-medium text-ink backdrop-blur-xl transition duration-300 hover:-translate-y-px hover:border-red/50"
                >
                  {k}
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink/[0.07] px-1 font-mono text-[10px] font-semibold text-muted transition-colors group-hover:bg-red group-hover:text-white">
                    {n}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <Stat label="Stories" value={String(stories.length)} />
          <Stat label="Latest" value={timeAgo(stories[0].mins).replace(" ago", "")} />
          <Stat label={isCat ? "Regions" : "Topics"} value={String(spread.length)} />
        </div>
      </div>
    </header>
  );
}

/* ---------- Lead story, big ---------- */
function LeadStory({ s, target }: { s: Story; target: ListingTarget }) {
  return (
    <article className="story-link group grain relative isolate h-[540px] overflow-hidden rounded-[30px] bg-black text-white shadow-[0_40px_100px_-40px_rgba(0,0,0,0.8)] sm:h-[620px] sm:rounded-[40px] lg:h-[700px]">
      <Img
        src={photo(s.img, 1600, 1100)}
        alt={s.title}
        eager
        className="absolute inset-0"
        imgClassName="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/5" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-transparent" />

      {/* whole card opens the article */}
      <a href={articleHref(s.id)} aria-label={`Read: ${s.title}`} className="absolute inset-0 z-10 rounded-[inherit]" />

      <div className="absolute left-5 top-5 z-20 sm:left-9 sm:top-8 lg:left-12">
        <Chip solid>
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />
          Lead story
        </Chip>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-9 lg:p-12">
        <div className="pointer-events-auto mb-4 flex flex-wrap items-center gap-2">
          <Chip to={categoryHref(s.cat)} solid={target.kind === "cat"}>
            {s.cat}
          </Chip>
          <Chip to={regionHref(s.region)} solid={target.kind === "region"}>
            {s.region}
          </Chip>
        </div>
        <h2 className="headline max-w-3xl text-balance font-serif text-[30px] font-semibold leading-[1.06] tracking-[-0.02em] sm:text-5xl lg:text-[58px]">
          {s.title}
        </h2>
        <p className="mt-4 hidden max-w-2xl text-base leading-relaxed text-white/75 sm:block sm:text-lg">{s.dek}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/70">
          <span className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15 font-mono text-[10px] text-white backdrop-blur">{initials(s.author)}</span>
            {s.author}
          </span>
          <span className="flex items-center gap-1.5">
            <IconClock className="h-4 w-4" />
            {timeAgo(s.mins)} · {s.read} min read
          </span>
          <span className="ml-auto inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-black transition group-hover:bg-red group-hover:text-white">
            Read story
            <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
}

/* ---------- Story grid ----------
   A 6-track grid. Cards are normally a third of the row. The last row is rebuilt so it never
   leaves a hole: one card left over becomes a wide card, two left over share the row evenly. */
function StoryCard({
  s,
  label,
  wideSm,
  wideLg,
}: {
  s: Story;
  label: "cat" | "region";
  wideSm: boolean;
  wideLg: boolean;
}) {
  const to = label === "cat" ? categoryHref(s.cat) : regionHref(s.region);
  const wide = wideSm || wideLg;
  return (
    <article
      className={cn(
        "story-link group relative isolate flex h-full flex-col overflow-hidden rounded-[28px] border border-line glass p-3 transition duration-500 hover:-translate-y-1 hover:border-red/40 hover:shadow-[0_24px_60px_-28px_rgba(225,6,19,0.4)]",
        wideSm && "sm:flex-row",
        wideSm && !wideLg && "lg:flex-col",
        wideLg && "lg:flex-row",
      )}
    >
      <div
        className={cn(
          "relative aspect-[4/3] w-full shrink-0",
          wideSm && "sm:aspect-auto sm:min-h-[250px] sm:w-[44%] sm:self-stretch",
          wideSm && !wideLg && "lg:aspect-[4/3] lg:min-h-0 lg:w-full lg:self-auto",
          !wideSm && wideLg && "lg:aspect-auto lg:min-h-[270px] lg:w-[44%] lg:self-stretch",
        )}
      >
        <Img
          src={photo(s.img, wide ? 900 : 700, wide ? 700 : 500)}
          alt=""
          className="absolute inset-0 rounded-[20px]"
          imgClassName="transition-transform duration-[1000ms] group-hover:scale-110"
        />
        <div className="absolute left-3 top-3 z-20">
          <Chip to={to}>{label === "cat" ? s.cat : s.region}</Chip>
        </div>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col p-3 pt-4",
          wideSm && "sm:justify-center sm:p-5 sm:pl-7",
          wideSm && !wideLg && "lg:justify-start lg:p-3 lg:pt-4",
          !wideSm && wideLg && "lg:justify-center lg:p-5 lg:pl-8",
        )}
      >
        <h3
          className={cn(
            "headline font-serif text-[20px] font-medium leading-snug tracking-tight text-ink",
            wideSm && "sm:text-[26px] sm:leading-[1.15]",
            wideSm && !wideLg && "lg:text-[20px] lg:leading-snug",
            !wideSm && wideLg && "lg:text-[28px] lg:leading-[1.15]",
          )}
        >
          <a href={articleHref(s.id)} className="after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:content-['']">
            {s.title}
          </a>
        </h3>
        <p className="mt-2.5 line-clamp-2 text-[14.5px] leading-relaxed text-muted">{s.dek}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
            <IconClock className="h-3.5 w-3.5" />
            {timeAgo(s.mins)} · {s.read} min read
          </p>
          <span
            aria-hidden
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-ink transition duration-300 group-hover:border-red group-hover:bg-red group-hover:text-white"
          >
            <IconArrow className="h-4 w-4 -rotate-45" />
          </span>
        </div>
      </div>
    </article>
  );
}

function StoryGrid({ items, label }: { items: Story[]; label: "cat" | "region" }) {
  const m = items.length;
  return (
    <div className="grid grid-cols-6 gap-4 lg:gap-5">
      {items.map((s, i) => {
        const last = i === m - 1;
        const wideSm = m % 2 === 1 && last; // two per row on tablets
        const rem = m % 3; // three per row on desktop
        const wideLg = rem === 1 && last;
        const halfLg = rem === 2 && i >= m - 2;
        return (
          <Reveal
            key={s.id}
            delay={Math.min(i % 3, 2) * 80}
            className={cn(
              "col-span-6 h-full",
              wideSm ? "sm:col-span-6" : "sm:col-span-3",
              wideLg ? "lg:col-span-6" : halfLg ? "lg:col-span-3" : "lg:col-span-2",
            )}
          >
            <StoryCard s={s} label={label} wideSm={wideSm} wideLg={wideLg} />
          </Reveal>
        );
      })}
    </div>
  );
}

/* ---------- Page ---------- */
export function ListingPage({ target }: { target: ListingTarget }) {
  const { kind, value } = target;
  const isCat = kind === "cat";

  const stories = useMemo(
    () =>
      STORIES.filter((s) => (kind === "cat" ? s.cat === value : s.region === value)).sort((a, b) => a.mins - b.mins),
    [kind, value],
  );
  const [lead, ...rest] = stories;

  // A very small topic gets a short "keep reading" row so the page still feels complete.
  const more = useMemo(() => {
    if (rest.length >= 2) return [];
    const used = new Set(stories.map((s) => s.id));
    const regions = new Set(stories.map((s) => s.region));
    return STORIES.filter((s) => !used.has(s.id))
      .sort(
        (a, b) => Number(regions.has(b.region)) - Number(regions.has(a.region)) || (b.views ?? 0) - (a.views ?? 0),
      )
      .slice(0, 3);
  }, [rest.length, stories]);

  if (!lead) return null;

  return (
    <div id="top" className="page-in mx-auto max-w-[1400px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Crumbs name={value} />
      <Masthead target={target} stories={stories} />

      <div className="mt-4 sm:mt-5">
        <BrowseBar target={target} />
      </div>

      <section aria-label={`Lead story in ${value}`} className="mt-4 sm:mt-5">
        <Reveal>
          <LeadStory s={lead} target={target} />
        </Reveal>
      </section>

      {rest.length > 0 && (
        <section aria-label={`More from ${value}`} className="mt-16 sm:mt-24">
          <Reveal>
            <SectionHeader eyebrow={`${plural(rest.length, "more story", "more stories")}, newest first`} title={`More from ${value}`} />
          </Reveal>
          <StoryGrid items={rest} label={isCat ? "region" : "cat"} />
        </section>
      )}

      {more.length > 0 && (
        <section aria-label="Keep reading" className="mt-16 sm:mt-24">
          <Reveal>
            <SectionHeader eyebrow="More top stories" title="Keep reading" />
          </Reveal>
          <StoryGrid items={more} label="cat" />
        </section>
      )}
    </div>
  );
}
