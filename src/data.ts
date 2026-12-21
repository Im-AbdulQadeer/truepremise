export const CATEGORIES = [
  "World",
  "Politics",
  "Business",
  "Economy",
  "Technology",
  "Science",
  "Health",
  "Environment",
  "Security",
  "Defence",
  "Society",
  "Culture",
  "Sports",
  "Others",
] as const;

export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Middle East", "Oceania"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Region = (typeof REGIONS)[number];

export interface Story {
  id: number;
  title: string;
  dek: string;
  cat: Category;
  region: Region;
  img: number;
  mins: number; // minutes ago
  author: string;
  read: number;
  views?: number;
  /** Set only on articles that come from the publishing API (see apiArticles.ts). */
  api?: boolean;
  slug?: string;
  publishedAt?: string;
  updatedAt?: string;
  breaking?: boolean;
  live?: boolean;
}

/** Photos of API articles: a full image address kept under a negative number, so story.img stays a number. */
const CUSTOM_PHOTOS = new Map<number, string>();
export const registerPhoto = (id: number, url: string) => CUSTOM_PHOTOS.set(id, url);

/** Build an optimised, cropped photo URL. */
export const photo = (id: number, w = 800, h = 520) =>
  CUSTOM_PHOTOS.get(id) ??
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

export const timeAgo = (mins: number) => {
  if (mins < 60) return `${mins} min ago`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export const STORIES: Story[] = [
  {
    id: 1,
    title: "Lawmakers pass electoral reform after 19-hour overnight session",
    dek: "The 312 to 284 vote ends seven months of deadlock. From 2028, citizens will elect their parliament under new rules. It's the biggest change to the constitution in a generation.",
    cat: "Politics",
    region: "Europe",
    img: 21358217,
    mins: 9,
    author: "Elena Marchetti",
    read: 8,
    views: 184200,
  },
  {
    id: 2,
    title: "Monsoon floods displace more than 400,000 as rescuers try to reach cut-off districts",
    dek: "Army helicopters and volunteer boat crews are carrying food and medicine to towns that have been isolated for four days.",
    cat: "Environment",
    region: "Asia",
    img: 33779919,
    mins: 22,
    author: "Arjun Mehta",
    read: 5,
    views: 156900,
  },
  {
    id: 3,
    title: "Global markets fall as bond yields hit a 15-year high",
    dek: "A surprise inflation reading forced investors to rethink interest rate expectations. Stocks dropped from New York to Tokyo.",
    cat: "Business",
    region: "Americas",
    img: 35118208,
    mins: 37,
    author: "Daniel Okafor",
    read: 4,
    views: 133400,
  },
  {
    id: 4,
    title: "Chipmakers launch first 1.4-nanometre processors, raising the stakes in the AI hardware race",
    dek: "The new chips are twice as efficient for data-centre work. They also add a fresh source of tension between governments.",
    cat: "Technology",
    region: "Asia",
    img: 28767589,
    mins: 54,
    author: "Mei Lin Tan",
    read: 6,
    views: 121800,
  },
  {
    id: 5,
    title: "Naval powers agree to joint patrols of key shipping lanes",
    dek: "Eleven navies will coordinate escorts through three of the world's busiest sea chokepoints.",
    cat: "Defence",
    region: "Europe",
    img: 18959229,
    mins: 71,
    author: "Captain (ret.) Hugh Lawson",
    read: 5,
    views: 98700,
  },
  {
    id: 6,
    title: "Private lunar lander passes final test as the window for the next crewed mission opens",
    dek: "Engineers say the descent engine worked without a fault in 40 simulated landings.",
    cat: "Science",
    region: "Americas",
    img: 586054,
    mins: 96,
    author: "Priya Raman",
    read: 7,
    views: 112300,
  },
  {
    id: 7,
    title: "Once-a-year malaria vaccine protects 82% of children in trial",
    dek: "Researchers tested it in five African countries. They call the result a 'turning point' against the world's deadliest parasitic disease.",
    cat: "Health",
    region: "Africa",
    img: 6129209,
    mins: 118,
    author: "Dr. Amara Nwosu",
    read: 6,
    views: 142500,
  },
  {
    id: 8,
    title: "Eurozone inflation falls to 2.1%, giving the central bank room to cut rates",
    dek: "Cheaper energy and softer services prices bring the 2% target within reach for the first time in three years.",
    cat: "Economy",
    region: "Europe",
    img: 17311127,
    mins: 140,
    author: "Sofia Lindqvist",
    read: 4,
    views: 77600,
  },
  {
    id: 9,
    title: "Inside the gallery rewriting the story of modern European sculpture",
    dek: "A full rehang puts forgotten women artists at the centre of 20th-century art.",
    cat: "Culture",
    region: "Europe",
    img: 31267774,
    mins: 165,
    author: "Clara Whitfield",
    read: 9,
    views: 61200,
  },
  {
    id: 10,
    title: "Why a generation of graduates is changing the rules of work",
    dek: "They want four-day weeks, several careers at once and AI assistants. Employers are struggling to keep up with Gen Z.",
    cat: "Society",
    region: "Europe",
    img: 7972324,
    mins: 190,
    author: "Tomás Herrera",
    read: 8,
    views: 88400,
  },
  {
    id: 11,
    title: "Authorities tighten security in the capital as mass protest enters third day",
    dek: "Transport is restricted around the central district. Organisers are calling for a general strike.",
    cat: "Security",
    region: "Asia",
    img: 13452186,
    mins: 210,
    author: "Nguyen Thi Hoa",
    read: 5,
    views: 94100,
  },
  {
    id: 12,
    title: "Nairobi hosts continental summit on the future of African trade",
    dek: "Heads of state are meeting to speed up a single market that could serve 1.4 billion consumers.",
    cat: "World",
    region: "Africa",
    img: 36202135,
    mins: 235,
    author: "Wanjiru Kamau",
    read: 6,
    views: 69800,
  },
  {
    id: 13,
    title: "Gulf states announce $60bn rail and port corridor linking three seas",
    dek: "The network aims to cut freight times between Asia and Europe by almost a week.",
    cat: "World",
    region: "Middle East",
    img: 30554306,
    mins: 260,
    author: "Layla Haddad",
    read: 5,
    views: 83900,
  },
  {
    id: 14,
    title: "Australia's largest solar and wind farm switches on, powering 1.2 million homes",
    dek: "Built in just 26 months, the project should cut the country's emissions by 6 million tonnes a year.",
    cat: "Environment",
    region: "Oceania",
    img: 9800092,
    mins: 290,
    author: "Jack Moreton",
    read: 5,
    views: 72100,
  },
  {
    id: 15,
    title: "Port congestion eases as shipping lines reroute cargo between Asia and Europe",
    dek: "Container rates have fallen for a fifth week in a row. That's welcome news for retailers before the peak season.",
    cat: "Business",
    region: "Asia",
    img: 6572432,
    mins: 320,
    author: "Hiroshi Tanabe",
    read: 4,
    views: 54300,
  },
  {
    id: 16,
    title: "Regulators open inquiry into use of news archives to train AI models",
    dek: "Publishers say millions of articles were used without permission. Developers say fair-use protections apply.",
    cat: "Technology",
    region: "Americas",
    img: 30547568,
    mins: 345,
    author: "Rachel Goldberg",
    read: 7,
    views: 104600,
  },
  {
    id: 17,
    title: "Europe's repair law takes effect, forcing phone makers to open up their hardware",
    dek: "Phone makers must now supply spare parts, manuals and software support for seven years after a sale.",
    cat: "Technology",
    region: "Europe",
    img: 9242891,
    mins: 380,
    author: "Jonas Bergmann",
    read: 4,
    views: 46700,
  },
  {
    id: 18,
    title: "Reusable heavy-lift rocket completes tenth flight in record turnaround",
    dek: "Only nine days passed between launches. Engineers say that makes regular cargo runs to deep space affordable.",
    cat: "Science",
    region: "Americas",
    img: 18015296,
    mins: 410,
    author: "Priya Raman",
    read: 5,
    views: 58800,
  },
  {
    id: 19,
    title: "Doctors warn of winter surge as new respiratory strain spreads through hospitals",
    dek: "Emergency wards report a 30% rise in admissions among people over 65 in just two weeks.",
    cat: "Health",
    region: "Americas",
    img: 6129444,
    mins: 440,
    author: "Dr. Marcus Reid",
    read: 5,
    views: 91300,
  },
  {
    id: 20,
    title: "Hospital staffing crisis deepens as nurses vote on national strike",
    dek: "Unions say vacancies have hit a record 47,000. They add that overtime pay has been frozen for two years.",
    cat: "Health",
    region: "Europe",
    img: 4173244,
    mins: 470,
    author: "Hannah Clarke",
    read: 6,
    views: 52000,
  },
  {
    id: 21,
    title: "Coastal villages relocate as sea levels rise faster than forecast",
    dek: "A new satellite study finds that the rate of rise in the Bay of Bengal has doubled since 2010.",
    cat: "Environment",
    region: "Asia",
    img: 14823613,
    mins: 500,
    author: "Arjun Mehta",
    read: 8,
    views: 66500,
  },
  {
    id: 22,
    title: "Navy commissions new frigate as fleet upgrade speeds up",
    dek: "It's the first of 12 ships in a class built around autonomous sensors and long-range missiles.",
    cat: "Defence",
    region: "Americas",
    img: 7994998,
    mins: 540,
    author: "Col. (ret.) Alan Brooks",
    read: 4,
    views: 41900,
  },
  {
    id: 23,
    title: "Thousands march in the capital demanding cost-of-living relief",
    dek: "Unions and student groups gathered outside parliament. They want energy price caps and rent controls.",
    cat: "Politics",
    region: "Europe",
    img: 9739638,
    mins: 575,
    author: "Eleanor Voss",
    read: 5,
    views: 73200,
  },
  {
    id: 24,
    title: "Senator presents bipartisan plan to overhaul campaign finance",
    dek: "The draft bill would cap anonymous donations and cut the disclosure deadline to 48 hours.",
    cat: "Politics",
    region: "Americas",
    img: 21335291,
    mins: 610,
    author: "Michael Brandt",
    read: 6,
    views: 59400,
  },
  {
    id: 25,
    title: "Seoul's biennale turns the whole city into a gallery",
    dek: "Subway stations, rooftops and riverbanks host 140 artists from 52 countries.",
    cat: "Culture",
    region: "Asia",
    img: 1671016,
    mins: 650,
    author: "Ji-woo Park",
    read: 6,
    views: 38900,
  },
  {
    id: 26,
    title: "A new wave of museums puts visitors inside the artwork",
    dek: "Immersive, sensor-driven galleries are drawing record crowds. They're also fuelling a heated debate about what art is for.",
    cat: "Culture",
    region: "Americas",
    img: 13432768,
    mins: 690,
    author: "Clara Whitfield",
    read: 7,
    views: 44700,
  },
  {
    id: 27,
    title: "University applications from mature students reach an all-time high",
    dek: "Career changers now make up one in five new enrolments as industries adapt to automation.",
    cat: "Society",
    region: "Europe",
    img: 8197508,
    mins: 730,
    author: "Tomás Herrera",
    read: 5,
    views: 36100,
  },
  {
    id: 28,
    title: "Jobs report beats forecasts, but wage growth slows for a third month",
    dek: "Employers added 238,000 jobs in October, but average hourly earnings rose only 0.2%.",
    cat: "Economy",
    region: "Americas",
    img: 534216,
    mins: 770,
    author: "Daniel Okafor",
    read: 4,
    views: 62400,
  },
  {
    id: 29,
    title: "Dubai records highest ever foreign investment as tourism recovers",
    dek: "Hospitality and logistics lead a 28% jump in new investment pledges compared with last year.",
    cat: "Business",
    region: "Middle East",
    img: 19612315,
    mins: 820,
    author: "Layla Haddad",
    read: 4,
    views: 33800,
  },
  {
    id: 30,
    title: "Sydney Harbour ferries go electric in A$400m overhaul",
    dek: "Quiet, zero-emission boats will start carrying commuters across the harbour next summer.",
    cat: "Others",
    region: "Oceania",
    img: 33378301,
    mins: 870,
    author: "Jack Moreton",
    read: 3,
    views: 29200,
  },
  {
    id: 31,
    title: "Nairobi's tech boom draws global venture capital as the shilling steadies",
    dek: "Fintech and climate-tech start-ups raised a record $1.9bn across East Africa this year.",
    cat: "Economy",
    region: "Africa",
    img: 15496531,
    mins: 910,
    author: "Wanjiru Kamau",
    read: 6,
    views: 47100,
  },
  {
    id: 32,
    title: "Cyber agencies warn of coordinated attacks on regional power grids",
    dek: "Officials say a state-linked group has probed control systems in at least nine countries.",
    cat: "Security",
    region: "Europe",
    img: 9242888,
    mins: 950,
    author: "Jonas Bergmann",
    read: 6,
    views: 79600,
  },
  {
    id: 33,
    title: "Pacific nations sign climate-resilience pact in Sydney",
    dek: "Fourteen island states secure a $3bn fund for seawalls, relocation and early-warning systems.",
    cat: "World",
    region: "Oceania",
    img: 36983174,
    mins: 990,
    author: "Jack Moreton",
    read: 5,
    views: 41300,
  },
  {
    id: 34,
    title: "UN General Assembly opens with debt relief and climate finance at the top of the agenda",
    dek: "Developing economies are pressing wealthy nations to deliver funding they promised long ago.",
    cat: "World",
    region: "Americas",
    img: 12589487,
    mins: 1040,
    author: "Michael Brandt",
    read: 7,
    views: 52800,
  },
  {
    id: 35,
    title: "Twenty nations sign trade accord after three days of talks",
    dek: "Negotiators agreed to cut tariffs on 9,000 product lines and to set shared rules for digital trade.",
    cat: "World",
    region: "Europe",
    img: 6949931,
    mins: 1090,
    author: "Elena Marchetti",
    read: 6,
    views: 48200,
  },
  {
    id: 36,
    title: "How one city is winning its parks back",
    dek: "Rewilded corridors, rooftop farms and car-free avenues are changing how New Yorkers live.",
    cat: "Others",
    region: "Americas",
    img: 38048122,
    mins: 1140,
    author: "Sarah Whitmore",
    read: 9,
    views: 31700,
  },
  {
    id: 37,
    title: "Regional airlines reroute as airspace restrictions tighten across the Gulf",
    dek: "Carriers are adding up to 90 minutes to key long-haul routes as authorities widen no-fly corridors.",
    cat: "Security",
    region: "Middle East",
    img: 28350363,
    mins: 1190,
    author: "Layla Haddad",
    read: 4,
    views: 43600,
  },
  {
    id: 38,
    title: "Record crowds as continental football cup opens with a night of upsets",
    dek: "Three pre-tournament favourites dropped points on opening night, and stadiums sold out across the host nations.",
    cat: "Sports",
    region: "Europe",
    img: 30651230,
    mins: 1260,
    author: "Marco Ilves",
    read: 4,
    views: 38400,
  },
];

export const byId = (id: number) => STORIES.find((s) => s.id === id)!;

/** When a story went out, in milliseconds. Articles from the publishing API carry the exact time. */
const publishedMs = (s: Story) => (s.publishedAt ? Date.parse(s.publishedAt) : Number.NaN);

/**
 * Sort order for "newest first" everywhere on the homepage: articles published through the API come
 * before the sample articles, newest first by their exact publish time. Sample articles follow,
 * newest first. Use it as `stories.sort(newestFirst)`.
 */
export const newestFirst = (a: Story, b: Story): number => {
  if (!!a.api !== !!b.api) return a.api ? -1 : 1;
  if (a.api && b.api) {
    const x = publishedMs(a);
    const y = publishedMs(b);
    if (!Number.isNaN(x) && !Number.isNaN(y) && x !== y) return y - x;
    if (a.mins !== b.mins) return a.mins - b.mins;
    return (a.slug ?? "") < (b.slug ?? "") ? -1 : 1;
  }
  return a.mins - b.mins;
};
export const inCat = (...cats: Category[]) => STORIES.filter((s) => cats.includes(s.cat));

export const BREAKING = [
  "Parliament approves electoral reform bill 312 to 284 after overnight session",
  "Monsoon floods: death toll rises as rescue operations expand in northern districts",
  "Bond yields hit 15-year high as major indices open lower in Europe and Asia",
  "Naval coalition confirms first joint patrol of a key shipping lane",
  "Health agency approves once-a-year malaria vaccine for children under five",
  "Nairobi summit: leaders sign roadmap for a single African market",
];

export const REGION_META: Record<Region, { img: number; blurb: string; count?: number }> = {
  Africa: { img: 36202135, blurb: "Trade, technology and change across 54 nations" },
  Americas: { img: 38048122, blurb: "From Washington to São Paulo" },
  Asia: { img: 31048512, blurb: "Home to many of the world's biggest economies" },
  Europe: { img: 21358217, blurb: "Politics, power and the single market" },
  "Middle East": { img: 30554306, blurb: "Energy, diplomacy and security" },
  Oceania: { img: 33378301, blurb: "Pacific voices and rising seas" },
};

export const MARKETS = [
  { sym: "S&P 500", val: "5,284.31", chg: -1.24, pts: [8, 9, 9.5, 9, 8.6, 8.8, 7.4, 6.2, 5.6, 4.8] },
  { sym: "FTSE 100", val: "8,174.90", chg: -0.62, pts: [7, 7.4, 7.2, 7.6, 7.1, 6.6, 6.9, 6.1, 5.7, 5.4] },
  { sym: "NIKKEI 225", val: "38,902.15", chg: 0.38, pts: [3, 3.5, 3.2, 4, 4.4, 4.1, 5, 5.3, 5.1, 6] },
  { sym: "BRENT", val: "$84.12", chg: 1.07, pts: [3, 3.4, 4.2, 3.8, 4.6, 5.4, 5, 6.2, 6.6, 7] },
  { sym: "GOLD", val: "$2,418", chg: 0.52, pts: [2, 2.6, 3.4, 3, 3.8, 4.3, 4.1, 5, 5.2, 5.8] },
  { sym: "EUR/USD", val: "1.0842", chg: -0.18, pts: [6, 5.8, 6.2, 5.9, 5.5, 5.7, 5.2, 5.4, 5, 4.9] },
  { sym: "BTC", val: "$67,420", chg: 2.31, pts: [2, 2.8, 2.4, 3.4, 4.2, 3.9, 5.2, 5.8, 6.6, 7.4] },
];

export const FOOTER_LINKS = ["About", "Contact", "Privacy", "Terms", "Corrections", "Advertise"];
