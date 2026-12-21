import { API_ARTICLES } from "./apiArticles";
import { ARTICLES, bioFor } from "./articles";
import { CATEGORIES, REGIONS, STORIES, photo, type Category, type Region, type Story } from "./data";
import { CATEGORY_BLURB, REGION_BLURB } from "./pages";
import { AUTHORS, articleCountLabel, getAuthor } from "./authors";
import { LIVE, latestUpdate } from "./liveblog";
import { LIVE_HREF, articlePath, authorHref, categoryHref, parseRoute, regionHref, TRUST_SLUGS, type Route, type TrustSlug } from "./router";
import { TRUST_PAGES } from "./trustContent";

/**
 * SEO for every page: title, description, canonical, Open Graph, Twitter card and schema markup.
 * The same code runs in two places:
 *   1. at build time (see vite.config.ts), to write the tags into the HTML file of each page, so
 *      WhatsApp, Facebook, X and search engines see them without running any JavaScript;
 *   2. in the browser, to keep the tags correct when a reader moves between pages.
 */

declare const __BUILD_TIME__: number | undefined;
/** The moment of this build. "Published 9 min ago" on a story means 9 minutes before this. */
export const BUILD_TIME: number = typeof __BUILD_TIME__ === "number" ? __BUILD_TIME__ : Date.now();

export const SITE_URL = "https://truepremise.tech";
export const SITE_NAME = "True Premise International News";
export const CONTACT_EMAIL = "contact@truepremise.tech";
export const LOGO_URL = `${SITE_URL}/logo-light.png`;
export const OG_DEFAULT_IMAGE = `${SITE_URL}/og-default.png`;

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

export const absUrl = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

/* ---------- Text helpers ---------- */
/** Plain words only: no long dashes, no double spaces. */
const plain = (t: string) =>
  t
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();

/** A meta description of about 155 characters at most, cut at the end of a sentence or word. */
function describe(text: string, max = 158): string {
  const t = plain(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentence > 80) return cut.slice(0, sentence + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}...`;
}

const topicName = (c: Category) => (c === "Others" ? "Other" : c);
const withThe = (r: Region) => (r === "Middle East" ? "the Middle East" : r);
const titled = (name: string) => `${name} | ${SITE_NAME}`;

export const minsToIso = (mins: number) => new Date(BUILD_TIME - mins * 60_000).toISOString();
/** The same "updated" time the article page shows. */
export const updatedMins = (s: Story) => Math.max(1, Math.floor(s.mins / 3));

const TRUST_DESCRIPTIONS: Record<TrustSlug, string> = {
  about: "Learn who we are and how we work. True Premise International News is a global news site that reports on the world as it is, in plain language.",
  contact: "Contact True Premise International News. Email contact@truepremise.tech for feedback, story ideas, corrections and advertising questions.",
  privacy: "Read how True Premise International News collects, uses and protects your data, and the choices you have about cookies and email.",
  terms: "Read the terms of use for True Premise International News, including how you may use our stories, photos and website.",
  corrections: "See how True Premise International News fixes mistakes. Learn how to report an error and how we show corrections on our stories.",
  advertise: "Reach readers around the world with True Premise International News. Find out how to ask about ads and sponsored content.",
};

const HOME_DESCRIPTION =
  "True Premise International News reports on the world as it is. Read clear, fact-checked news on politics, business, technology, health and more from six regions.";

/* ---------- The data a page needs ---------- */
export interface Seo {
  /** Path of the page on truepremise.tech, for example /politics/article-name. */
  path: string;
  title: string;
  description: string;
  /** Null on pages that must not point anywhere (the 404 page). */
  canonical: string | null;
  robots: string;
  ogTitle: string;
  ogType: "website" | "article";
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  article?: { published: string; modified: string; section: string; author: string; tags: string[] };
  jsonLd: Record<string, unknown>;
}

const ROBOTS_INDEX = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const ROBOTS_NOINDEX = "noindex,follow";

const organization = () => ({
  "@type": "NewsMediaOrganization",
  "@id": ORG_ID,
  name: SITE_NAME,
  alternateName: "True Premise",
  url: `${SITE_URL}/`,
  logo: { "@type": "ImageObject", url: LOGO_URL, width: 1774, height: 444 },
  image: OG_DEFAULT_IMAGE,
  email: CONTACT_EMAIL,
  contactPoint: [
    { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL, availableLanguage: "English", url: absUrl("/contact") },
  ],
  publishingPrinciples: absUrl("/about"),
  correctionsPolicy: absUrl("/corrections"),
});

const website = () => ({
  "@type": "WebSite",
  "@id": SITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: "en",
  publisher: { "@id": ORG_ID },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

const breadcrumb = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: absUrl(it.path),
  })),
});

const graph = (...nodes: Record<string, unknown>[]) => ({
  "@context": "https://schema.org",
  "@graph": [organization(), website(), ...nodes],
});

function base(path: string, title: string, description: string): Seo {
  return {
    path,
    title,
    description,
    canonical: absUrl(path),
    robots: ROBOTS_INDEX,
    ogTitle: title,
    ogType: "website",
    image: OG_DEFAULT_IMAGE,
    imageAlt: `${SITE_NAME} logo`,
    imageWidth: 1200,
    imageHeight: 630,
    jsonLd: graph(),
  };
}

export function seoFor(route: Route): Seo {
  switch (route.name) {
    case "article": {
      const s = STORIES.find((x) => x.id === route.id)!;
      const path = articlePath(s);
      const url = absUrl(path);
      const bio = bioFor(s.author);
      const dek = plain(s.dek);
      const description = describe(dek.length < 90 ? `${dek} Reported by ${s.author} for ${SITE_NAME}.` : dek);
      const image = photo(s.img, 1200, 630);
      const tags = (ARTICLES[s.id] ?? API_ARTICLES[s.id])?.tags ?? [s.cat, s.region];
      const published = s.publishedAt ?? minsToIso(s.mins);
      const modified = s.updatedAt ?? minsToIso(updatedMins(s));
      const seo = base(path, titled(plain(s.title)), description);
      seo.ogTitle = plain(s.title);
      seo.ogType = "article";
      seo.image = image;
      seo.imageAlt = plain(s.title);
      seo.article = { published, modified, section: s.cat, author: s.author, tags };
      seo.jsonLd = graph(
        {
          "@type": "NewsArticle",
          "@id": `${url}#article`,
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          url,
          headline: plain(s.title).slice(0, 110),
          description,
          image: [photo(s.img, 1200, 1200), photo(s.img, 1200, 900), photo(s.img, 1200, 675)],
          datePublished: published,
          dateModified: modified,
          author: [{ "@type": "Person", name: s.author, jobTitle: bio.role, url: absUrl(authorHref(s.author)) }],
          publisher: { "@id": ORG_ID },
          isPartOf: { "@id": SITE_ID },
          articleSection: s.cat,
          keywords: tags.join(", "),
          inLanguage: "en",
          isAccessibleForFree: true,
        },
        breadcrumb([
          { name: "Home", path: "/" },
          { name: s.cat, path: categoryHref(s.cat) },
          { name: plain(s.title), path },
        ]),
      );
      return seo;
    }
    case "category": {
      const c = route.value;
      const path = categoryHref(c);
      const label = c === "Others" ? "other" : c;
      const seo = base(
        path,
        titled(`${topicName(c)} News`),
        describe(`${CATEGORY_BLURB[c]} Read the latest ${label} news from ${SITE_NAME}.`),
      );
      seo.jsonLd = graph(breadcrumb([{ name: "Home", path: "/" }, { name: `${topicName(c)} News`, path }]));
      return seo;
    }
    case "region": {
      const r = route.value;
      const path = regionHref(r);
      const seo = base(
        path,
        titled(`${r} News`),
        describe(`${REGION_BLURB[r]} Read the latest news from ${withThe(r)} at ${SITE_NAME}.`),
      );
      seo.jsonLd = graph(breadcrumb([{ name: "Home", path: "/" }, { name: `${r} News`, path }]));
      return seo;
    }
    case "page": {
      const p = TRUST_PAGES[route.value];
      const seo = base(`/${route.value}`, titled(p.title), describe(TRUST_DESCRIPTIONS[route.value]));
      return seo;
    }
    case "notfound": {
      const seo = base("/404", titled("Page Not Found"), "This page could not be found. Go back to the home page or read the latest top 5 stories from True Premise International News.");
      seo.canonical = null;
      seo.robots = ROBOTS_NOINDEX;
      seo.jsonLd = graph();
      return seo;
    }
    case "author": {
      const a = getAuthor(route.value);
      const path = a.href;
      const url = absUrl(path);
      const seo = base(
        path,
        titled(`${a.name}, ${a.role}`),
        describe(`${a.bio} Read ${articleCountLabel(a.stories.length)} by ${a.name} at ${SITE_NAME}.`),
      );
      seo.jsonLd = graph(
        {
          "@type": "ProfilePage",
          "@id": `${url}#profile`,
          url,
          name: `${a.name}, ${a.role}`,
          isPartOf: { "@id": SITE_ID },
          mainEntity: {
            "@type": "Person",
            "@id": `${url}#person`,
            name: a.name,
            jobTitle: a.role,
            description: plain(a.bio),
            url,
            worksFor: { "@id": ORG_ID },
          },
        },
        breadcrumb([{ name: "Home", path: "/" }, { name: a.name, path }]),
      );
      return seo;
    }
    case "live": {
      const s = STORIES.find((x) => x.id === LIVE.storyId)!;
      const path = LIVE_HREF;
      const url = absUrl(path);
      const headline = `Live: ${plain(LIVE.headline)}`;
      const seo = base(path, titled(headline), describe(LIVE.summary));
      seo.ogTitle = headline;
      seo.ogType = "article";
      seo.image = photo(s.img, 1200, 630);
      seo.imageAlt = plain(s.title);
      const started = minsToIso(Math.max(...LIVE.updates.map((u) => u.mins)));
      const modified = minsToIso(latestUpdate().mins);
      seo.article = { published: started, modified, section: s.cat, author: latestUpdate().author, tags: ["Live", s.cat, s.region] };
      seo.jsonLd = graph(
        {
          "@type": "LiveBlogPosting",
          "@id": `${url}#liveblog`,
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          url,
          headline: headline.slice(0, 110),
          description: seo.description,
          image: [photo(s.img, 1200, 1200), photo(s.img, 1200, 900), photo(s.img, 1200, 675)],
          coverageStartTime: started,
          datePublished: started,
          dateModified: modified,
          author: [...new Set(LIVE.updates.map((u) => u.author))].map((name) => ({ "@type": "Person", name, url: absUrl(authorHref(name)) })),
          publisher: { "@id": ORG_ID },
          isPartOf: { "@id": SITE_ID },
          about: { "@type": "Event", name: plain(s.title) },
          articleSection: s.cat,
          inLanguage: "en",
          isAccessibleForFree: true,
          liveBlogUpdate: LIVE.updates.map((u) => ({
            "@type": "BlogPosting",
            headline: plain(u.heading),
            articleBody: plain(u.text),
            datePublished: minsToIso(u.mins),
            author: { "@type": "Person", name: u.author, url: absUrl(authorHref(u.author)) },
          })),
        },
        breadcrumb([{ name: "Home", path: "/" }, { name: "Live", path }]),
      );
      return seo;
    }
    case "search": {
      const seo = base("/search", titled("Search"), "Search headlines, topics, regions and reporters at True Premise International News.");
      seo.robots = ROBOTS_NOINDEX;
      return seo;
    }
    default:
      return base("/", titled("Latest World News"), HOME_DESCRIPTION);
  }
}

/* ---------- Head tags (the same list is used for the HTML file and for the browser) ---------- */
export type HeadTag =
  | { tag: "meta"; attrs: Record<string, string> }
  | { tag: "link"; attrs: Record<string, string> }
  | { tag: "script"; attrs: Record<string, string>; text: string };

export function headTags(seo: Seo): HeadTag[] {
  const m = (key: "name" | "property", name: string, content: string): HeadTag => ({ tag: "meta", attrs: { [key]: name, content } });
  const url = seo.canonical ?? absUrl(seo.path);
  const tags: HeadTag[] = [
    m("name", "description", seo.description),
    m("name", "robots", seo.robots),
  ];
  if (seo.canonical) tags.push({ tag: "link", attrs: { rel: "canonical", href: seo.canonical } });
  tags.push(
    m("property", "og:site_name", SITE_NAME),
    m("property", "og:locale", "en_GB"),
    m("property", "og:type", seo.ogType),
    m("property", "og:title", seo.ogTitle),
    m("property", "og:description", seo.description),
    m("property", "og:url", url),
    m("property", "og:image", seo.image),
    m("property", "og:image:width", String(seo.imageWidth)),
    m("property", "og:image:height", String(seo.imageHeight)),
    m("property", "og:image:alt", seo.imageAlt),
  );
  if (seo.article) {
    tags.push(
      m("property", "article:published_time", seo.article.published),
      m("property", "article:modified_time", seo.article.modified),
      m("property", "article:section", seo.article.section),
      m("property", "article:author", seo.article.author),
      ...seo.article.tags.map((t) => m("property", "article:tag", t)),
    );
  }
  tags.push(
    m("name", "twitter:card", "summary_large_image"),
    m("name", "twitter:title", seo.ogTitle),
    m("name", "twitter:description", seo.description),
    m("name", "twitter:image", seo.image),
    m("name", "twitter:image:alt", seo.imageAlt),
    { tag: "script", attrs: { type: "application/ld+json" }, text: JSON.stringify(seo.jsonLd) },
  );
  return tags;
}

/** Write the tags into the open document. Used when the reader moves to another page. */
export function applyHead(seo: Seo) {
  document.head.querySelectorAll("[data-seo]").forEach((el) => el.remove());
  // Set after the old tags are removed: the title tag written into the HTML file is one of them.
  document.title = seo.title;
  for (const t of headTags(seo)) {
    const el = document.createElement(t.tag);
    for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v);
    if (t.tag === "script") el.textContent = t.text;
    el.setAttribute("data-seo", "");
    document.head.appendChild(el);
  }
  document.head.dataset.seoPath = window.location.pathname;
}

/* ---------- HTML helpers for the build step ---------- */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function headHtml(seo: Seo): string {
  const lines = [`<title data-seo>${esc(seo.title)}</title>`];
  for (const t of headTags(seo)) {
    const attrs = Object.entries(t.attrs)
      .map(([k, v]) => `${k}="${esc(v)}"`)
      .join(" ");
    if (t.tag === "script") lines.push(`<script ${attrs} data-seo>${t.text.replace(/</g, "\\u003c")}</script>`);
    else lines.push(`<${t.tag} ${attrs} data-seo />`);
  }
  return lines.join("\n    ");
}

/**
 * Plain HTML of the page, placed inside <noscript>. Readers with JavaScript never see it. Crawlers and
 * link previews that do not run scripts get the headline, summary, text and links.
 */
export function noscriptHtml(route: Route, seo: Seo): string {
  const a = (path: string, text: string) => `<a href="${esc(path)}">${esc(text)}</a>`;
  const list = (items: Story[]) => `<ul>${items.map((s) => `<li>${a(articlePath(s), s.title)}</li>`).join("")}</ul>`;
  const newest = [...STORIES].sort((x, y) => x.mins - y.mins);
  const nav =
    `<nav><p>${a("/", "Home")}</p><p>Topics: ${CATEGORIES.map((c) => a(categoryHref(c), c)).join(" | ")}</p>` +
    `<p>Regions: ${REGIONS.map((r) => a(regionHref(r), r)).join(" | ")}</p>` +
    `<p>${TRUST_SLUGS.map((s) => a(`/${s}`, TRUST_PAGES[s].title)).join(" | ")}</p></nav>`;
  let main = "";
  if (route.name === "article") {
    const s = STORIES.find((x) => x.id === route.id)!;
    const art = ARTICLES[s.id] ?? API_ARTICLES[s.id];
    const body = (art?.body ?? [s.dek])
      .map((b) => (typeof b === "string" ? `<p>${esc(b)}</p>` : "h" in b ? `<h2>${esc(b.h)}</h2>` : `<blockquote>${esc(b.q)} (${esc(b.by)})</blockquote>`))
      .join("");
    main = `<article><p>${a(categoryHref(s.cat), s.cat)} | ${a(regionHref(s.region), s.region)}</p><h1>${esc(s.title)}</h1><p>${esc(s.dek)}</p><p>By ${esc(s.author)}</p>${body}</article>${list(newest.filter((x) => x.id !== s.id).slice(0, 5))}`;
  } else if (route.name === "category" || route.name === "region") {
    const name = route.value;
    const items = newest.filter((s) => (route.name === "category" ? s.cat === name : s.region === name));
    main = `<h1>${esc(name)} News</h1><p>${esc(seo.description)}</p>${list(items)}`;
  } else if (route.name === "author") {
    const a = getAuthor(route.value);
    main = `<h1>${esc(a.name)}</h1><p>${esc(a.role)}</p><p>${esc(a.bio)}</p><h2>Articles by ${esc(a.name)} (${a.stories.length})</h2>${list(a.stories)}`;
  } else if (route.name === "live") {
    const items = LIVE.updates.map((u) => `<li><h3>${esc(u.heading)}</h3><p>${esc(u.text)}</p><p>${esc(u.author)}</p></li>`).join("");
    main = `<article><h1>Live: ${esc(LIVE.headline)}</h1><p>${esc(LIVE.summary)}</p><h2>Key points</h2><ul>${LIVE.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><h2>Updates, newest first</h2><ol>${items}</ol></article>${list(newest.filter((x) => x.id !== LIVE.storyId).slice(0, 5))}`;
  } else if (route.name === "search") {
    main = `<h1>Search</h1><p>${esc(seo.description)}</p><h2>Latest Top 5</h2>${list(newest.slice(0, 5))}`;
  } else if (route.name === "page") {
    const p = TRUST_PAGES[route.value];
    main = `<h1>${esc(p.title)}</h1><p>${esc(p.tagline)}</p><ul>${p.sections.map((x) => `<li>${esc(x.title)}</li>`).join("")}</ul>`;
  } else if (route.name === "notfound") {
    main = `<h1>Page not found</h1><p>${a("/", "Go back to the home page")}</p><h2>Latest Top 5</h2>${list(newest.slice(0, 5))}`;
  } else {
    main = `<h1>${SITE_NAME}</h1><p>${esc(seo.description)}</p><h2>Latest news</h2>${list(newest.slice(0, 15))}`;
  }
  return `<noscript><header>${a("/", SITE_NAME)}</header>${nav}<main>${main}</main></noscript>`;
}

/* ---------- Every page of the site ---------- */
export interface PageEntry {
  path: string;
  route: Route;
}

export function allPages(): PageEntry[] {
  const pages: PageEntry[] = [{ path: "/", route: { name: "home" } }];
  for (const c of CATEGORIES) pages.push({ path: categoryHref(c), route: { name: "category", value: c } });
  for (const r of REGIONS) pages.push({ path: regionHref(r), route: { name: "region", value: r } });
  for (const s of TRUST_SLUGS) pages.push({ path: `/${s}`, route: { name: "page", value: s } });
  for (const s of STORIES) pages.push({ path: articlePath(s), route: { name: "article", id: s.id } });
  for (const a of AUTHORS) pages.push({ path: a.href, route: { name: "author", value: a.name } });
  pages.push({ path: LIVE_HREF, route: { name: "live" } });
  pages.push({ path: "/search", route: { name: "search", q: "" } });
  return pages;
}

/* ---------- sitemap.xml, news-sitemap.xml, robots.txt ---------- */
const xml = (s: string) => esc(s).replace(/'/g, "&apos;");
const day = (iso: string) => iso.slice(0, 10);

export function sitemapXml(): string {
  const buildDay = day(new Date(BUILD_TIME).toISOString());
  const newest = (list: Story[]) => (list.length ? minsToIso(Math.min(...list.map(updatedMins))) : new Date(BUILD_TIME).toISOString());
  const entries: { loc: string; lastmod: string; freq: string; prio: string }[] = [
    { loc: absUrl("/"), lastmod: day(newest(STORIES)), freq: "hourly", prio: "1.0" },
  ];
  entries.push({ loc: absUrl(LIVE_HREF), lastmod: day(minsToIso(latestUpdate().mins)), freq: "always", prio: "0.9" });
  for (const c of CATEGORIES) {
    entries.push({ loc: absUrl(categoryHref(c)), lastmod: day(newest(STORIES.filter((s) => s.cat === c))), freq: "hourly", prio: "0.8" });
  }
  for (const r of REGIONS) {
    entries.push({ loc: absUrl(regionHref(r)), lastmod: day(newest(STORIES.filter((s) => s.region === r))), freq: "hourly", prio: "0.8" });
  }
  for (const a of AUTHORS) {
    entries.push({ loc: absUrl(a.href), lastmod: day(newest(a.stories)), freq: "daily", prio: "0.5" });
  }
  for (const s of TRUST_SLUGS) entries.push({ loc: absUrl(`/${s}`), lastmod: buildDay, freq: "yearly", prio: "0.4" });
  for (const s of [...STORIES].sort((a, b) => a.mins - b.mins)) {
    entries.push({ loc: absUrl(articlePath(s)), lastmod: minsToIso(updatedMins(s)), freq: "daily", prio: "0.7" });
  }
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries
      .map((e) => `  <url>\n    <loc>${xml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.freq}</changefreq>\n    <priority>${e.prio}</priority>\n  </url>`)
      .join("\n") +
    `\n</urlset>\n`
  );
}

/** Google News sitemap: only stories published in the last 48 hours. */
export function newsSitemapXml(): string {
  const recent = STORIES.filter((s) => s.mins <= 48 * 60).sort((a, b) => a.mins - b.mins);
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n` +
    recent
      .map(
        (s) =>
          `  <url>\n    <loc>${xml(absUrl(articlePath(s)))}</loc>\n    <news:news>\n      <news:publication>\n        <news:name>${xml(SITE_NAME)}</news:name>\n        <news:language>en</news:language>\n      </news:publication>\n      <news:publication_date>${minsToIso(s.mins)}</news:publication_date>\n      <news:title>${xml(plain(s.title))}</news:title>\n    </news:news>\n  </url>`,
      )
      .join("\n") +
    `\n</urlset>\n`
  );
}

export const robotsTxt = () =>
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\nSitemap: ${SITE_URL}/news-sitemap.xml\n`;

/** Route for a browser path, used to check the head that came with the HTML file. */
export const seoForPath = (pathname: string, search = "") => seoFor(parseRoute(pathname, search));
