import { inCat, newestFirst, type Category, type Story } from "../data";
import { EmptyState } from "./EmptyState";
import type { Filter } from "./Header";
import { RailButtons, RailTrack, useRail } from "./Rail";
import { CardTile, IconArrow, Kicker, NewsCard, Reveal, SectionHeader, StoryRow } from "./ui";

type OnFilter = (f: Filter) => void;
/** Real published articles of these categories, newest first. Nothing else ever appears in a section. */
const newestIn = (...cats: Category[]): Story[] => inCat(...cats).sort(newestFirst);

/* Every category section uses the same clean two column layout:
   one big story (photo, white headline) on one side, a list of stories on the other.
   Each list row has the category and time above the full headline and a small photo on the side. */

/** The big story: the photo fills the box and is cropped (never stretched). */
function Lead({ s, className }: { s: Story; className?: string }) {
  return <NewsCard s={s} variant="feature" cta className={className ?? "h-[420px] sm:h-[520px] lg:h-full lg:min-h-[520px]"} />;
}

/** Matte, slightly transparent glass box that holds the list of stories. */
function ListBox({ rows, children, tone = "page" }: { rows: Story[]; children?: React.ReactNode; tone?: "page" | "dark" }) {
  return (
    <div
      className={
        tone === "dark"
          ? "flex h-full flex-col rounded-[28px] border border-white/10 bg-white/[0.05] px-5 py-2 backdrop-blur-xl sm:px-7"
          : "card-box card-static flex h-full flex-col rounded-[28px] px-5 py-2 sm:px-7"
      }
    >
      <div className={tone === "dark" ? "flex flex-1 flex-col divide-y divide-white/10" : "flex flex-1 flex-col divide-y divide-line"}>
        {rows.map((s) => (
          <StoryRow key={s.id} s={s} tone={tone} className="flex-1" />
        ))}
      </div>
      {children}
    </div>
  );
}

/** Big story on one side, list on the other. */
function Split({
  lead,
  rows,
  flip = false,
  tone = "page",
  footer,
}: {
  lead: Story;
  rows: Story[];
  flip?: boolean;
  tone?: "page" | "dark";
  footer?: React.ReactNode;
}) {
  if (rows.length === 0) {
    return (
      <Reveal>
        <Lead s={lead} className="h-[420px] sm:h-[520px]" />
        {footer && <div className="mt-4">{footer}</div>}
      </Reveal>
    );
  }
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
      <Reveal className={flip ? "order-1 lg:order-2 lg:col-span-7" : "lg:col-span-7"}>
        <Lead s={lead} />
      </Reveal>
      <Reveal delay={100} className={flip ? "order-2 lg:order-1 lg:col-span-5" : "lg:col-span-5"}>
        <ListBox rows={rows} tone={tone}>
          {footer}
        </ListBox>
      </Reveal>
    </div>
  );
}

const SECTION = "mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8";

/* ---------- 1. Politics & World ---------- */
export function PoliticsSection({ onFilter }: { onFilter: OnFilter }) {
  const [lead, ...rest] = newestIn("Politics", "World").slice(0, 5);
  if (!lead) return null;
  return (
    <section id="sec-politics" className={SECTION}>
      <SectionHeader
        eyebrow="Politics & World"
        title="Who holds power, and what they do with it"
        action="All politics"
        onAction={() => onFilter({ kind: "cat", value: "Politics" })}
      />
      <Split lead={lead} rows={rest} />
    </section>
  );
}

/* ---------- 2. Business & Economy: two columns, one per topic ---------- */
function DuoPanel({ cat, stories, onFilter }: { cat: Category; stories: Story[]; onFilter: OnFilter }) {
  const [lead, ...more] = stories.slice(0, 3);
  return (
    <div className="card-box card-static flex h-full flex-col rounded-[28px] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3 px-1">
        <h3 className="font-serif text-2xl font-semibold tracking-tight">{cat}</h3>
        <button onClick={() => onFilter({ kind: "cat", value: cat })} className="btn-pill group px-4 py-2.5">
          See all <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
      {lead ? (
        <NewsCard s={lead} variant="tile" className="h-[300px] sm:h-[340px]" />
      ) : (
        <EmptyState compact title={`No ${cat} articles yet`} text="The first report in this topic will appear here." className="flex flex-1 flex-col items-center justify-center" />
      )}
      <div className="mt-2 flex flex-1 flex-col divide-y divide-line px-1">
        {more.map((s) => (
          <StoryRow key={s.id} s={s} className="flex-1" />
        ))}
      </div>
    </div>
  );
}

export function EconomySection({ onFilter }: { onFilter: OnFilter }) {
  const business = newestIn("Business");
  const economy = newestIn("Economy");
  if (business.length === 0 && economy.length === 0) return null;
  return (
    <section id="sec-business" className={SECTION}>
      <SectionHeader eyebrow="Business & Economy" title="Where the money is going" />
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Reveal>
          <DuoPanel cat="Business" stories={business} onFilter={onFilter} />
        </Reveal>
        <Reveal delay={100}>
          <DuoPanel cat="Economy" stories={economy} onFilter={onFilter} />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 3. Technology & Science (dark panel): staggered cards, up and down ----------
   The first card is the tallest. The others sit at different heights: some pushed down, some
   held up, and every photo has its own height, so the row reads like a skyline, not a straight line.
   Phones show one column (no offset); tablets show two columns with the right one dropped;
   desktops show all four staggered. */
const STAGGER = [
  { wrap: "", photo: "aspect-[4/3] sm:aspect-[4/5] lg:aspect-[10/14]" },
  { wrap: "sm:mt-12 lg:mt-16", photo: "aspect-[4/3] sm:aspect-[4/4.4] lg:aspect-[10/11]" },
  { wrap: "lg:mt-5", photo: "aspect-[4/3] sm:aspect-[4/5] lg:aspect-[10/12.6]" },
  { wrap: "sm:mt-12 lg:mt-24", photo: "aspect-[4/3] sm:aspect-[4/4.4] lg:aspect-[10/10]" },
];

export function FrontierSection({ onFilter }: { onFilter: OnFilter }) {
  const items = newestIn("Technology", "Science").slice(0, 4);
  if (items.length === 0) return null;
  return (
    <section id="sec-technology" className={SECTION}>
      <Reveal>
        <div className="light-host relative isolate overflow-hidden rounded-[32px] bg-[#050506]/90 p-4 text-white backdrop-blur-xl sm:rounded-[40px] sm:p-8 lg:p-12">
          {/* the light behind the panel appears only on hover */}
          <div aria-hidden className="light-spot absolute -left-32 -top-32 -z-10 h-[420px] w-[420px] rounded-full bg-red/25 blur-[120px]" />
          <div aria-hidden className="light-spot absolute -bottom-40 right-0 -z-10 h-[420px] w-[520px] rounded-full bg-white/10 blur-[140px]" />
          <div className="mb-8 flex flex-col justify-between gap-5 px-1 sm:flex-row sm:items-end lg:mb-10">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-5xl">
                What's <span className="italic text-silver-grad">new</span> in tech and science
              </h2>
              <Kicker className="mt-3.5 sm:mt-4">Technology & Science</Kicker>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onFilter({ kind: "cat", value: "Technology" })} className="btn-pill btn-pill-light px-5 py-2.5">
                Technology
              </button>
              <button onClick={() => onFilter({ kind: "cat", value: "Science" })} className="btn-pill btn-pill-light px-5 py-2.5">
                Science
              </button>
            </div>
          </div>
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {items.map((s, i) => (
              <Reveal key={s.id} delay={i * 80} className={STAGGER[i % STAGGER.length].wrap}>
                <CardTile s={s} ratio="tall" tone="dark" photoClassName={STAGGER[i % STAGGER.length].photo} />
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- 4. Security & Defence (list first, big story second) ---------- */
export function SecuritySection({ onFilter }: { onFilter: OnFilter }) {
  const [lead, ...rest] = newestIn("Security", "Defence").slice(0, 5);
  if (!lead) return null;
  return (
    <section id="sec-security" className={SECTION}>
      <SectionHeader
        eyebrow="Security & Defence"
        title="Conflict, cyber attacks and defence"
        action="All Security News"
        onAction={() => onFilter({ kind: "cat", value: "Security" })}
      />
      <Split
        lead={lead}
        rows={rest}
        flip
        footer={
          <div className="pb-4 pt-1">
            <button onClick={() => onFilter({ kind: "cat", value: "Defence" })} className="btn-pill group px-5 py-2.5">
              More from Defence <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        }
      />
    </section>
  );
}

/* ---------- 5. Health & Environment: one row of cards that scrolls sideways ----------
   Round left and right arrows sit at the top right of the section and scroll the row.
   The photos are only a little shorter than before. */
export function RailSection({ onFilter }: { onFilter: OnFilter }) {
  const rail = useRail();
  const items = newestIn("Health", "Environment").slice(0, 8);
  if (items.length === 0) return null;
  return (
    <section id="sec-health" className={SECTION}>
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Health and the planet</h2>
          <Kicker className="mt-3 sm:mt-3.5">Health & Environment</Kicker>
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end sm:gap-4">
          <div className="flex items-center gap-2">
            <button onClick={() => onFilter({ kind: "cat", value: "Health" })} className="btn-pill px-4 py-2.5">
              Health
            </button>
            <button onClick={() => onFilter({ kind: "cat", value: "Environment" })} className="btn-pill px-4 py-2.5">
              Environment
            </button>
          </div>
          <RailButtons rail={rail} label="Health and Environment stories" />
        </div>
      </div>
      <Reveal>
        <RailTrack rail={rail} label="Health and Environment stories" itemClassName="w-[80%] sm:w-[46%] lg:w-[23.5%]">
          {items.map((s) => (
            <CardTile key={s.id} s={s} ratio="wide" dek photoClassName="aspect-[16/9]" />
          ))}
        </RailTrack>
      </Reveal>
    </section>
  );
}

/* ---------- 6. Society, Culture & More: one big card and four smaller cards ---------- */
export function CultureSection({ onFilter }: { onFilter: OnFilter }) {
  const [lead, ...rest] = newestIn("Society", "Culture", "Sports", "Others").slice(0, 5);
  if (!lead) return null;
  return (
    <section id="sec-culture" className={SECTION}>
      <SectionHeader
        eyebrow="Society, Culture & More"
        title="How people live today"
        action="All culture"
        onAction={() => onFilter({ kind: "cat", value: "Culture" })}
      />
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <Reveal className={rest.length > 0 ? "h-full lg:col-span-6" : "h-full lg:col-span-12"}>
          <CardTile s={lead} ratio="fill" size="lg" dek />
        </Reveal>
        {rest.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6 lg:gap-5">
            {rest.map((s, i) => (
              <Reveal key={s.id} delay={(i + 1) * 80} className="h-full">
                <CardTile s={s} ratio="wide" size="sm" />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
