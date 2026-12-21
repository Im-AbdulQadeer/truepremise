import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { CATEGORIES, REGIONS } from "../data";
import { categoryHref, regionHref, type TrustSlug } from "../router";
import { CONTACT_EMAIL, TRUST_ORDER, TRUST_PAGES, mailto, type Block, type TrustPageData, type TrustSection } from "../trustContent";
import { cn } from "../utils/cn";
import { IconArrow, IconCheck, IconChevron, IconUpRight, Kicker, Reveal } from "./ui";

/** Soft glass box. The same recipe as the three boxes in the footer. */
const GLASS =
  "relative overflow-hidden rounded-[26px] border border-line bg-white/45 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_18px_40px_-28px_rgba(9,9,11,0.25)] dark:bg-white/[0.05] dark:shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_24px_50px_-30px_rgba(0,0,0,0.9)]";

const isExternal = (href: string) => /^https?:/.test(href);

function Glow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-red/[0.10] blur-3xl dark:bg-red/[0.14]",
        className,
      )}
    />
  );
}

/* ---------- Breadcrumb: Home > Page ---------- */
function Crumbs({ name }: { name: string }) {
  return (
    <nav aria-label="Breadcrumb" className="max-w-full">
      <ol className="inline-flex max-w-full items-center gap-0.5 rounded-full border border-line bg-glass px-2 py-1 text-[12.5px] backdrop-blur-xl sm:text-[13px]">
        <li className="shrink-0">
          <a
            href="/"
            className="tap rounded-full px-2.5 py-2 font-medium text-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:text-ink"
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

/* ---------- Pill link / button (transparent, hover turns red) ---------- */
function PillLink({ href, children, arrow = "right" }: { href: string; children: ReactNode; arrow?: "right" | "up" | "back" }) {
  const ext = isExternal(href);
  return (
    <a
      href={href}
      {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="btn-pill group max-w-full gap-2.5 px-5 py-3"
    >
      {arrow === "back" && <IconArrow className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />}
      <span className="truncate">{children}</span>
      {arrow === "right" && <IconArrow className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />}
      {arrow === "up" && (
        <IconUpRight className="h-3.5 w-3.5 shrink-0 transition duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
      )}
    </a>
  );
}

/** The circular email pill, identical to the one in the footer. */
function EmailPill({ subject }: { subject?: string }) {
  return (
    <a href={mailto(subject)} className="btn-pill group max-w-full gap-2.5 py-2.5 pl-4 pr-3.5 text-[14px] font-medium">
      <span aria-hidden className="live-dot-red h-2 w-2 shrink-0 rounded-full bg-red" />
      <span className="truncate">{CONTACT_EMAIL}</span>
      <IconUpRight className="h-3.5 w-3.5 shrink-0 transition duration-300 group-hover:-translate-y-px group-hover:translate-x-px" />
    </a>
  );
}

/* ---------- Masthead ---------- */
function Masthead({ page }: { page: TrustPageData }) {
  const cta = page.cta;
  return (
    <header className="grain glass relative isolate mt-5 overflow-hidden rounded-[30px] border border-line p-5 shadow-[0_40px_100px_-60px_rgba(0,0,0,0.6)] sm:mt-7 sm:rounded-[40px] sm:p-10 lg:p-14">
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-28 -z-10 h-72 w-96 rounded-full bg-red/20 blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-72 w-96 rounded-full bg-silver/20 blur-[120px]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] dark:opacity-30"
        style={{
          backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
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
        {page.title.charAt(0)}
      </span>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-end lg:gap-14">
        <div className="min-w-0">
          <Kicker className="flex items-center gap-2.5">
            <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
            True Premise
          </Kicker>
          <h1 className="mt-4 text-balance font-serif text-[38px] font-semibold leading-[1] tracking-[-0.03em] text-ink min-[400px]:text-[46px] sm:mt-5 sm:text-7xl lg:text-[88px]">
            {page.title}
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-[16.5px] leading-[1.6] text-muted sm:mt-5 sm:text-xl">{page.tagline}</p>

          {cta && (
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <PillLink href={cta.href} arrow={cta.href.startsWith("mailto:") ? "up" : "right"}>
                {cta.label}
              </PillLink>
            </div>
          )}
        </div>

        {/* At a glance */}
        <dl className={cn(GLASS, "divide-y divide-line rounded-[24px] px-4 py-1.5 sm:px-5")} aria-label="At a glance">
          {page.glance.map((g) => (
            <div key={g.label} className="flex items-baseline justify-between gap-4 py-3.5">
              <dt className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">{g.label}</dt>
              <dd className="min-w-0 truncate text-right font-serif text-[17px] font-semibold tracking-tight text-ink sm:text-xl">{g.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

/* ---------- Table of contents with active section ---------- */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    setActive(ids[0]);
    const els = ids.map((id) => document.getElementById(`s-${id}`)).filter(Boolean) as HTMLElement[];
    if (!els.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id.replace(/^s-/, ""));
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join("|")]);
  return active;
}

function Toc({ sections, active }: { sections: TrustSection[]; active: string }) {
  return (
    <>
      {/* Phones and tablets: one scrolling row of pills */}
      <nav
        aria-label="On this page"
        className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-32px),transparent)] sm:-mx-6 sm:px-6 lg:hidden"
      >
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#s-${s.id}`}
            aria-current={active === s.id ? "true" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center rounded-full px-4 text-[13px] sm:h-9 font-medium ring-1 ring-inset backdrop-blur-xl transition-all duration-300 active:scale-[0.97]",
              active === s.id ? "bg-ink text-bg ring-ink" : "bg-surface-2/70 text-muted ring-line hover:text-ink hover:ring-red/40",
            )}
          >
            {s.title}
          </a>
        ))}
      </nav>

      {/* Desktop: sticky glass box */}
      <nav aria-label="On this page" className={cn(GLASS, "hidden p-5 lg:sticky lg:top-24 lg:block")}>
        <Glow />
        <p className="relative mb-3 border-b border-line pb-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-red">On this page</p>
        <ul className="relative">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#s-${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={cn(
                  "group/row -mx-2 flex min-h-11 items-center gap-2.5 rounded-xl px-2 py-[7px] sm:min-h-0 text-[14px] font-medium transition-colors duration-200 hover:bg-ink/[0.05] hover:text-ink focus-visible:text-ink",
                  active === s.id ? "bg-ink/[0.05] text-ink" : "text-muted",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full bg-red transition duration-200 group-hover/row:scale-100 group-hover/row:opacity-100",
                    active === s.id ? "scale-100 opacity-100" : "scale-50 opacity-0",
                  )}
                />
                <span className="w-5 shrink-0 font-mono text-[10px] tabular-nums tracking-widest text-muted/80">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate">{s.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

/* ---------- Contact form: opens the reader's email app, never sends by itself ---------- */
const TOPICS = [
  { label: "General", subject: "General question" },
  { label: "Report an error", subject: "Correction request" },
  { label: "Privacy", subject: "Privacy question" },
  { label: "Advertising", subject: "Advertising enquiry" },
];

const fieldClass =
  "w-full rounded-2xl border border-line-strong/60 bg-white/40 px-4 py-3.5 text-base text-ink placeholder:text-muted/70 outline-none transition duration-300 hover:border-line-strong focus:border-red/70 focus:shadow-[0_0_0_4px_rgba(225,6,19,0.12)] dark:bg-white/[0.04] sm:text-[15px]";

function ContactForm() {
  const [topic, setTopic] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "error" | "opened">("idle");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3) {
      setState("error");
      return;
    }
    const details: string[] = [];
    if (name.trim()) details.push(`Name: ${name.trim()}`);
    if (email.trim()) details.push(`Reply to: ${email.trim()}`);
    const body = [message.trim(), ...(details.length ? ["", ...details] : [])].join("\r\n");
    window.location.href = `${mailto(TOPICS[topic].subject)}&body=${encodeURIComponent(body)}`;
    setState("opened");
  };

  return (
    <form onSubmit={submit} noValidate className="mt-1 space-y-5" aria-label="Contact form">
      <fieldset>
        <legend className="mb-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">Topic</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {TOPICS.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="radio"
              aria-checked={topic === i}
              onClick={() => setTopic(i)}
              className={cn(
                "inline-flex h-10 items-center rounded-full px-4 text-[13.5px] font-medium ring-1 ring-inset transition-all duration-300 active:scale-[0.97]",
                topic === i ? "bg-ink text-bg ring-ink" : "bg-transparent text-muted ring-line-strong/60 hover:text-ink hover:ring-red/50",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Optional" className={fieldClass} />
        </label>
        <label className="block">
          <span className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">Your email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="Optional, so we can reply"
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">Message</span>
        <textarea
          rows={6}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="Write your message here"
          aria-invalid={state === "error"}
          className={cn(fieldClass, "resize-y", state === "error" && "border-red/70")}
        />
      </label>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" className="btn-pill group px-6 py-3.5">
          Prepare my email
          <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
        <p role="status" className={cn("flex min-w-0 items-center gap-2 text-[13.5px] leading-snug", state === "error" ? "text-red" : "text-muted")}>
          {state === "opened" && <IconCheck className="h-4 w-4 shrink-0 text-red" />}
          {state === "error"
            ? "Please write a short message first."
            : state === "opened"
              ? `Your email app should open now. If it does not, write to ${CONTACT_EMAIL}.`
              : "This form does not send anything by itself."}
        </p>
      </div>

      <p className="rounded-2xl border border-line bg-ink/[0.03] px-4 py-3 text-[13.5px] leading-relaxed text-muted">
        When you press the button, your email app opens with your message ready to send to {CONTACT_EMAIL}. Nothing is sent until you press send in your
        email app.
      </p>
    </form>
  );
}

/* ---------- Block renderer ---------- */
function Chips({ kind }: { kind: "cat" | "region" }) {
  const items = kind === "cat" ? CATEGORIES : REGIONS;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((v) => (
        <li key={v}>
          <a
            href={kind === "cat" ? categoryHref(v as (typeof CATEGORIES)[number]) : regionHref(v as (typeof REGIONS)[number])}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface/60 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur-xl transition duration-300 hover:-translate-y-px hover:border-red/50 focus-visible:border-red/50"
          >
            {v}
          </a>
        </li>
      ))}
    </ul>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "p":
      return <p className="max-w-[68ch] text-pretty text-[16px] leading-[1.8] text-ink/80 sm:text-[17px]">{b.text}</p>;

    case "h3":
      return <h3 className="pt-2 font-serif text-[19px] font-semibold tracking-tight text-ink sm:text-[21px]">{b.text}</h3>;

    case "list":
      return (
        <ul className="max-w-[68ch] space-y-2.5">
          {b.items.map((it) => (
            <li key={it} className="flex items-start gap-3 text-[16px] leading-[1.7] text-ink/80 sm:text-[17px]">
              <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-red" />
              <span className="min-w-0">{it}</span>
            </li>
          ))}
        </ul>
      );

    case "cards":
      return (
        <ul className={cn("grid gap-3", b.cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {b.items.map((c) => {
            const inner = (
              <>
                <h3 className="font-serif text-[19px] font-semibold tracking-tight text-ink">{c.title}</h3>
                <p className="mt-1.5 text-[15px] leading-[1.65] text-muted">{c.text}</p>
                {c.href && (
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                    {c.cta}
                    <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                )}
              </>
            );
            const cls = "group relative block h-full rounded-[20px] border border-line bg-surface/50 p-5 backdrop-blur-xl";
            return (
              <li key={c.title}>
                {c.href ? (
                  <a href={c.href} className={cn(cls, "card-glow")}>
                    {inner}
                  </a>
                ) : (
                  <div className={cn(cls, "transition-colors duration-300 hover:border-red/30")}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      );

    case "steps":
      return (
        <ol className="grid gap-3 sm:grid-cols-2">
          {b.items.map((s, i) => (
            <li key={s.title} className="relative overflow-hidden rounded-[20px] border border-line bg-surface/50 p-5 backdrop-blur-xl transition-colors duration-300 hover:border-red/30">
              <span aria-hidden className="outline-num pointer-events-none absolute -right-1 -top-3 select-none font-serif text-[84px] font-semibold leading-none opacity-60">
                {i + 1}
              </span>
              <h3 className="relative font-serif text-[19px] font-semibold tracking-tight text-ink">{s.title}</h3>
              <p className="relative mt-1.5 max-w-[34ch] text-[15px] leading-[1.65] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      );

    case "chips":
      return <Chips kind={b.kind} />;

    case "email":
      return (
        <div>
          <EmailPill subject={b.subject} />
        </div>
      );

    case "links":
      return (
        <div className="flex flex-wrap gap-3">
          {b.items.map((l) => (
            <PillLink key={l.href} href={l.href} arrow={l.external ? "up" : "right"}>
              {l.label}
            </PillLink>
          ))}
        </div>
      );

    case "note":
      return (
        <p className="flex max-w-[68ch] items-start gap-3 rounded-2xl border border-line bg-ink/[0.03] px-4 py-3.5 text-[14.5px] leading-relaxed text-muted">
          <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-red" />
          {b.text}
        </p>
      );

    case "form":
      return <ContactForm />;
  }
}

function SectionCard({ s, index }: { s: TrustSection; index: number }) {
  return (
    <Reveal>
      <section id={`s-${s.id}`} aria-labelledby={`h-${s.id}`} className={cn(GLASS, "scroll-mt-24 p-5 sm:p-8")}>
        <Glow />
        <header className="relative mb-5 flex items-center gap-3.5 border-b border-line pb-4 sm:mb-6">
          <span className="font-mono text-[11px] font-semibold tabular-nums tracking-[0.2em] text-red">{String(index + 1).padStart(2, "0")}</span>
          <h2 id={`h-${s.id}`} className="min-w-0 text-balance font-serif text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[32px]">
            {s.title}
          </h2>
        </header>
        <div className="relative space-y-5">
          {s.blocks.map((b, i) => (
            <BlockView key={i} b={b} />
          ))}
        </div>
      </section>
    </Reveal>
  );
}

/* ---------- Other trust pages + back to home ---------- */
function More({ current }: { current: TrustSlug }) {
  const others = TRUST_ORDER.filter((s) => s !== current);
  return (
    <Reveal>
      <section aria-label="More from True Premise" className="mt-12 sm:mt-16">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Kicker>More from True Premise</Kicker>
            <h2 className="mt-3 font-serif text-[26px] font-semibold tracking-tight text-ink sm:text-[34px]">Other pages</h2>
          </div>
          <PillLink href="/" arrow="back">
            Back to home
          </PillLink>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((slug) => {
            const p = TRUST_PAGES[slug];
            return (
              <li key={slug} className="sm:last:col-span-2 lg:last:col-span-1">
                <a href={`/${slug}`} className={cn(GLASS, "card-glow group block h-full p-5")}>
                  <Glow className="-right-20 -top-20 h-36 w-36" />
                  <h3 className="relative flex items-center justify-between gap-2 font-serif text-[19px] font-semibold tracking-tight text-ink">
                    <span className="truncate">{p.title}</span>
                    <IconArrow className="h-4 w-4 shrink-0 text-muted transition duration-300 group-hover:translate-x-1 group-hover:text-red" />
                  </h3>
                  <p className="relative mt-2 text-[14px] leading-[1.6] text-muted">{p.tagline}</p>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </Reveal>
  );
}

/** One page design for About, Contact, Privacy Policy, Terms, Corrections Policy and Advertise With Us. */
export function TrustPage({ slug }: { slug: TrustSlug }) {
  const page = TRUST_PAGES[slug];
  const active = useActiveSection(page.sections.map((s) => s.id));

  return (
    <div id="top" className="page-in mx-auto max-w-[1400px] px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Crumbs name={page.title} />
      <Masthead page={page} />

      <div className="mx-auto mt-6 grid max-w-[1180px] grid-cols-[minmax(0,1fr)] gap-5 sm:mt-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <aside className="min-w-0">
          <Toc sections={page.sections} active={active} />
        </aside>
        <div className="min-w-0 space-y-4 sm:space-y-5">
          {page.sections.map((s, i) => (
            <SectionCard key={s.id} s={s} index={i} />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1180px]">
        <More current={slug} />
      </div>
    </div>
  );
}
