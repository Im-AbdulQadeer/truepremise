import { useState } from "react";
import { cn } from "../utils/cn";
import { IconArrow, IconCheck, IconMail, Reveal } from "./ui";

const LISTS = [
  { id: "morning", name: "The Morning Briefing", desc: "Seven stories in five minutes, at 6am GMT" },
  { id: "markets", name: "Markets Weekly", desc: "Every Friday: what moved and why" },
  { id: "frontier", name: "Frontier", desc: "Tech, AI and science, twice a week" },
];

/** Quick check in the browser. The server checks again and has the final say. */
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FormState = "idle" | "sending" | "error" | "unavailable" | "done";

const MSG_UNAVAILABLE = "Subscriptions are not open yet. Nothing was saved. Please try again soon.";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [picked, setPicked] = useState<string[]>(["morning"]);
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const [again, setAgain] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  /** Hidden field that real readers never fill. Bots do. */
  const [trap, setTrap] = useState("");

  const fail = (kind: "error" | "unavailable", text: string) => {
    setState(kind);
    setMessage(text);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const value = email.trim();
    if (!value) return fail("error", "Enter your email address to subscribe.");
    if (value.length > 254 || !EMAIL_OK.test(value)) return fail("error", "That email address does not look right. Check it and try again.");
    if (picked.length === 0) return fail("error", "Pick at least one briefing.");

    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, lists: picked, website: trap }),
      });
      let data: { ok?: boolean; status?: string; message?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (res.ok && data?.ok === true) {
        setEmail(value);
        setSaved(picked);
        setAgain(data.status === "updated");
        setState("done");
        return;
      }
      // Wrong email or lists: tell the reader what to fix. Anything else means storage is not ready.
      if (data && typeof data.message === "string" && res.status >= 400 && res.status < 500 && res.status !== 404) {
        return fail("error", data.message);
      }
      if (data && typeof data.message === "string" && res.status === 500) return fail("error", data.message);
      fail("unavailable", MSG_UNAVAILABLE);
    } catch {
      fail("unavailable", MSG_UNAVAILABLE);
    }
  };

  const savedNames = LISTS.filter((l) => saved.includes(l.id)).map((l) => l.name);
  const sending = state === "sending";
  const hasProblem = state === "error" || state === "unavailable";

  return (
    <section id="newsletter" className="mx-auto max-w-[1400px] px-3 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <Reveal>
        <div className="grain relative isolate overflow-hidden rounded-[32px] bg-[#070708]/90 backdrop-blur-xl p-6 text-white sm:rounded-[44px] sm:p-12 lg:p-16">
          <div className="absolute -right-24 -top-24 -z-10 h-[460px] w-[460px] rounded-full bg-red/50 blur-[130px]" />
          <div className="absolute -bottom-32 -left-20 -z-10 h-[380px] w-[380px] rounded-full bg-white/10 blur-[120px]" />
          <svg className="absolute -right-10 -top-10 -z-10 h-[520px] w-[520px] opacity-30" viewBox="0 0 200 200" fill="none" aria-hidden>
            {[30, 50, 70, 90].map((r) => (
              <circle key={r} cx="100" cy="100" r={r} stroke="white" strokeOpacity="0.25" strokeWidth="0.4" />
            ))}
            <path d="M100 10v180M10 100h180" stroke="white" strokeOpacity="0.2" strokeWidth="0.4" />
            <path d="M20 140C60 40 140 40 180 140" stroke="#e10613" strokeWidth="2" />
          </svg>

          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="mb-4 inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-red">
                <IconMail className="h-4 w-4" /> Newsletters
              </span>
              <h2 className="font-serif text-4xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl">
                Start your day with the <span className="italic text-silver-grad">true premise.</span>
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/65">
                Clear, fact-checked reporting from six regions, in a briefing short enough to finish. It's free.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <div className="flex -space-x-3">
                  {["EM", "AO", "ML", "JR"].map((n, i) => (
                    <span
                      key={n}
                      className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#070708] font-mono text-[11px] font-semibold"
                      style={{ background: ["#e10613", "#3b3b44", "#b8bcc4", "#1f1f25"][i], color: i === 2 ? "#000" : "#fff" }}
                    >
                      {n}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-white/60">
                  <strong className="text-white">1.2 million</strong> readers subscribe
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-8">
              {state === "done" ? (
                <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
                  <span className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-red shadow-[0_0_40px_rgba(225,6,19,0.6)]">
                    <IconCheck className="h-8 w-8" />
                  </span>
                  <h3 className="font-serif text-3xl font-semibold">{again ? "You are already subscribed." : "You're subscribed."}</h3>
                  <p className="mt-2 max-w-xs text-white/65" role="status">
                    {again ? "We added your new picks to " : "We saved "}
                    <strong className="text-white">{email}</strong>
                    {savedNames.length > 0 ? ` for ${savedNames.join(", ")}.` : "."} Thank you for reading True Premise.
                  </p>
                  <button
                    onClick={() => {
                      setState("idle");
                      setMessage("");
                      setEmail("");
                    }}
                    className="btn-pill btn-pill-light mt-6 px-5 py-2.5"
                  >
                    Use a different email
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate aria-busy={sending}>
                  <p className="mb-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/50">Pick your briefings</p>
                  <div className="space-y-2.5">
                    {LISTS.map((l) => {
                      const on = picked.includes(l.id);
                      return (
                        <button
                          type="button"
                          key={l.id}
                          onClick={() => {
                            setPicked((p) => (on ? p.filter((x) => x !== l.id) : [...p, l.id]));
                            if (state !== "sending") setState("idle");
                          }}
                          aria-pressed={on}
                          className={cn(
                            "flex w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition",
                            on ? "border-red/70 bg-red/15" : "border-white/10 hover:border-white/30",
                          )}
                        >
                          <span
                            className={cn(
                              "grid h-6 w-6 shrink-0 place-items-center rounded-full border transition",
                              on ? "border-red bg-red" : "border-white/30",
                            )}
                          >
                            {on && <IconCheck className="h-3.5 w-3.5" />}
                          </span>
                          <span>
                            <span className="block font-medium">{l.name}</span>
                            <span className="block text-sm text-white/55">{l.desc}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <label htmlFor="nl-email" className="sr-only">
                    Email address
                  </label>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <input
                      id="nl-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (state !== "sending") setState("idle");
                      }}
                      aria-invalid={state === "error"}
                      aria-describedby="nl-status"
                      disabled={sending}
                      placeholder="you@email.com"
                      className={cn(
                        "min-w-0 flex-1 rounded-full border bg-black/40 px-5 py-4 text-white outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-white/35 focus:border-red focus:shadow-[0_0_28px_-8px_rgba(225,6,19,0.75)]",
                        state === "error" ? "border-red" : "border-white/15",
                        "disabled:opacity-70",
                      )}
                    />
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-pill btn-pill-light group px-7 py-4 disabled:cursor-wait disabled:opacity-70"
                    >
                      {sending ? "Subscribing" : "Subscribe"}
                      <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </div>
                  {/* Hidden from readers and screen readers. Only bots fill it. */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Website
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                    </label>
                  </div>
                  <p
                    id="nl-status"
                    role={hasProblem ? "alert" : "status"}
                    aria-live="polite"
                    className={cn(
                      "mt-3 text-sm",
                      state === "error" ? "text-red" : state === "unavailable" ? "text-white/80" : "text-white/40",
                    )}
                  >
                    {hasProblem
                      ? message
                      : sending
                        ? "Saving your subscription..."
                        : "No spam. Unsubscribe with one click. Read our Privacy policy."}
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
