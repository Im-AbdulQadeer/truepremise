import { useCallback, useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Header, type Filter } from "./components/Header";
import { Hero } from "./components/Hero";
import { Latest } from "./components/Latest";
import { Markets } from "./components/Markets";
import { Newsletter } from "./components/Newsletter";
import { Regions } from "./components/Regions";
import {
  CultureSection,
  EconomySection,
  FrontierSection,
  PoliticsSection,
  RailSection,
  SecuritySection,
} from "./components/Sections";
import { Ticker } from "./components/Ticker";
import { AdSlot } from "./components/ui";

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [filter, setFilter] = useState<Filter>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#050506" : "#f4f4f5");
    try {
      localStorage.setItem("tp-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const applyFilter = useCallback((f: Filter) => {
    setFilter(f);
    requestAnimationFrame(() => {
      document.getElementById("latest")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  return (
    <div className="relative min-h-screen">
      <div className="ambient" aria-hidden />
      <Header dark={dark} onToggleTheme={() => setDark((d) => !d)} onFilter={applyFilter} filter={filter} />
      <main>
        <Ticker />
        <Hero />
        <Markets />
        <div className="mx-auto mt-6 max-w-[1400px] px-3 sm:px-6 lg:px-8">
          <AdSlot variant="leaderboard" />
        </div>
        <Latest filter={filter} onFilter={applyFilter} />
        <PoliticsSection onFilter={applyFilter} />
        <EconomySection onFilter={applyFilter} />
        <FrontierSection onFilter={applyFilter} />
        <SecuritySection onFilter={applyFilter} />
        <RailSection onFilter={applyFilter} />
        <Regions onFilter={applyFilter} />
        <CultureSection onFilter={applyFilter} />
        <Newsletter />
      </main>
      <Footer onFilter={applyFilter} />
    </div>
  );
}
