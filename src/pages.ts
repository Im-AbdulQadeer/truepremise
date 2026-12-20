import type { Category, Region } from "./data";

/** The short line shown under the headline of each category page. */
export const CATEGORY_BLURB: Record<Category, string> = {
  World: "Diplomacy, summits and the stories that connect nations.",
  Politics: "Elections, laws and the people who hold power.",
  Business: "Companies, markets, trade and the deals that move money.",
  Economy: "Jobs, prices and interest rates, and how they shape daily life.",
  Technology: "Chips, AI, software and the rules that govern them.",
  Science: "Space, research and the discoveries that change what we know.",
  Health: "Medicine, public health and the systems that care for us.",
  Environment: "Climate, energy and the fight to protect the planet.",
  Security: "Protests, cyber threats and the work of keeping people safe.",
  Defence: "Armed forces, alliances and the hardware behind them.",
  Society: "Work, education and how communities are changing.",
  Culture: "Art, ideas and the creative work shaping how we live.",
  Sports: "Results, tournaments and the stories behind the scores.",
  Others: "Stories that do not fit a single topic, but are worth your time.",
};

/** The short line shown under the headline of each region page. */
export const REGION_BLURB: Record<Region, string> = {
  Africa: "Trade, technology and change across 54 nations.",
  Americas: "From Washington to São Paulo, news from North and South America.",
  Asia: "Home to many of the world's biggest economies and fastest changes.",
  Europe: "Politics, power and the single market.",
  "Middle East": "Energy, diplomacy and security at the crossroads of three continents.",
  Oceania: "Pacific voices, rising seas and the economies of the south.",
};
