import { Kicker, IconArrow } from "./ui";
import { LatestTop5 } from "./LatestTop5";

/** 404 page. Same glass masthead as the topic and region pages, a button home, and the Latest Top 5. */
export function NotFound() {
  return (
    <div id="top" className="page-in">
      <div className="mx-auto max-w-[1400px] px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <header className="grain relative isolate mt-1 overflow-hidden rounded-[30px] border border-line glass p-5 shadow-[0_40px_100px_-60px_rgba(0,0,0,0.6)] sm:mt-3 sm:rounded-[40px] sm:p-10 lg:p-14">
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
          className="pointer-events-none absolute -bottom-10 -right-2 -z-10 select-none font-serif text-[200px] font-semibold leading-none text-transparent sm:-bottom-20 sm:right-6 sm:text-[320px] lg:-bottom-28 lg:text-[400px]"
          style={{ WebkitTextStroke: "1.5px rgba(225,6,19,0.3)" }}
        >
          404
        </span>

        <div className="min-w-0 max-w-2xl">
          <Kicker className="flex items-center gap-2.5">
            <span aria-hidden className="live-dot-red h-2 w-2 rounded-full bg-red" />
            Error 404
          </Kicker>
          <h1 className="mt-4 text-balance font-serif text-[40px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink min-[400px]:text-[48px] sm:mt-5 sm:text-7xl lg:text-[88px]">
            Page not found
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-[16.5px] leading-[1.6] text-muted sm:mt-5 sm:text-xl">
            The page you are looking for may have moved or the link may be wrong. Go back to the home page or read the newest stories below.
          </p>
          <a href="/" className="btn-pill group mt-7 gap-2.5 px-5 py-3 sm:mt-8">
            <IconArrow className="h-4 w-4 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to home
          </a>
        </div>
      </header>
      </div>

      <div className="mt-2 sm:mt-4">
        <LatestTop5 />
      </div>
    </div>
  );
}
