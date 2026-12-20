import { useState } from "react";
import { cn } from "../utils/cn";
import { IconCheck, IconMail, Reveal } from "./ui";

const LISTS = [
  { id: "morning", name: "The Morning Briefing", desc: "Seven stories in five minutes, at 6am GMT" },
  { id: "markets", name: "Markets Weekly", desc: "Every Friday: what moved and why" },
  { id: "frontier", name: "Frontier", desc: "Tech, AI and science, twice a week" },
];

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [picked, setPicked] = useState<string[]>(["morning"]);
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email) || picked.length === 0) {
      setState("error");
      return;
    }
    setState("done");
  };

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
                Independent, fact-checked reporting from six regions, in a briefing short enough to finish. It's free.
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
                  <h3 className="font-serif text-3xl font-semibold">You're on the list.</h3>
                  <p className="mt-2 max-w-xs text-white/65">
                    Check <strong className="text-white">{email}</strong> and confirm your subscription. Your first briefing arrives tomorrow.
                  </p>
                  <button
                    onClick={() => {
                      setState("idle");
                      setEmail("");
                    }}
                    className="mt-6 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/70 transition duration-300 hover:border-white/35 hover:bg-white/10 hover:text-white"
                  >
                    Use a different email
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <p className="mb-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/50">Pick your briefings</p>
                  <div className="space-y-2.5">
                    {LISTS.map((l) => {
                      const on = picked.includes(l.id);
                      return (
                        <button
                          type="button"
                          key={l.id}
                          onClick={() => setPicked((p) => (on ? p.filter((x) => x !== l.id) : [...p, l.id]))}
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
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setState("idle");
                      }}
                      placeholder="you@email.com"
                      className={cn(
                        "min-w-0 flex-1 rounded-full border bg-black/40 px-5 py-4 text-white outline-none transition placeholder:text-white/35 focus:border-white/60",
                        state === "error" ? "border-red" : "border-white/15",
                      )}
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-red px-7 py-4 font-semibold text-white shadow-[0_10px_30px_-8px_rgba(225,6,19,0.9)] transition hover:brightness-110 active:scale-[0.98]"
                    >
                      Subscribe
                    </button>
                  </div>
                  <p className={cn("mt-3 text-sm", state === "error" ? "text-[#ff6b73]" : "text-white/40")} role="status">
                    {state === "error"
                      ? "Enter a valid email address and pick at least one briefing."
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
