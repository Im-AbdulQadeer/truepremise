import { CATEGORIES, REGIONS, articlePath, categorySlug, listArticles, listArticlesSince, type Article, type Env } from "./articles";

/**
 * sitemap.xml and news-sitemap.xml, written on every request from the published articles in the
 * publishing API (Workers KV). They list real published articles and real pages only. There is no
 * built-in or sample article anywhere in them, and no author pages.
 */
const SITE_URL = "https://truepremise.tech";
const SITE_NAME = "True Premise International News";
const TRUST_PAGES = ["about", "contact", "privacy", "terms", "corrections", "advertise"] as const;

/** Most articles listed in sitemap.xml. Workers allow about 1000 KV reads per request, so this stays safely below. */
const SITEMAP_LIMIT = 500;
/** Google News lists articles from the last 48 hours, at most 1000. */
const NEWS_WINDOW_MS = 48 * 60 * 60 * 1000;
const NEWS_LIMIT = 500;

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const plain = (s: string) => s.replace(/\s*[\u2014\u2013]\s*/g, ", ").replace(/\s{2,}/g, " ").trim();
const abs = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

interface Entry {
  loc: string;
  lastmod?: string;
  freq: string;
  prio: string;
}

const newest = (list: Article[]): string | undefined =>
  list.length ? list.reduce((a, b) => (b.updatedAt > a ? b.updatedAt : a), list[0].updatedAt) : undefined;

const urlset = (entries: Entry[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  entries
    .map(
      (e) =>
        `  <url>\n    <loc>${xml(e.loc)}</loc>\n${e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : ""}    <changefreq>${e.freq}</changefreq>\n    <priority>${e.prio}</priority>\n  </url>`,
    )
    .join("\n") +
  `\n</urlset>\n`;

/** Home, live, every category and region, the trust pages, then every published article, newest first. */
export async function buildSitemap(env: Env): Promise<string> {
  const articles = env.ARTICLES_KV ? await listArticles(env.ARTICLES_KV, SITEMAP_LIMIT) : [];
  const entries: Entry[] = [
    { loc: abs("/"), lastmod: newest(articles), freq: "hourly", prio: "1.0" },
    { loc: abs("/live"), lastmod: newest(articles.filter((a) => a.live)), freq: "always", prio: "0.9" },
  ];
  for (const c of CATEGORIES) {
    entries.push({ loc: abs(`/category/${categorySlug(c)}`), lastmod: newest(articles.filter((a) => a.category === c)), freq: "hourly", prio: "0.8" });
  }
  for (const r of REGIONS) {
    entries.push({ loc: abs(`/region/${categorySlug(r)}`), lastmod: newest(articles.filter((a) => a.region === r)), freq: "hourly", prio: "0.8" });
  }
  for (const p of TRUST_PAGES) entries.push({ loc: abs(`/${p}`), freq: "yearly", prio: "0.4" });
  for (const a of articles) entries.push({ loc: abs(articlePath(a)), lastmod: a.updatedAt, freq: "daily", prio: "0.7" });
  return urlset(entries);
}

/** Google News sitemap: only articles published in the last 48 hours. Empty (but valid) when there are none. */
export async function buildNewsSitemap(env: Env): Promise<string> {
  const recent = env.ARTICLES_KV ? await listArticlesSince(env.ARTICLES_KV, Date.now() - NEWS_WINDOW_MS, NEWS_LIMIT) : [];
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n` +
    recent
      .map(
        (a) =>
          `  <url>\n    <loc>${xml(abs(articlePath(a)))}</loc>\n    <news:news>\n      <news:publication>\n        <news:name>${xml(SITE_NAME)}</news:name>\n        <news:language>en</news:language>\n      </news:publication>\n      <news:publication_date>${a.publishedAt}</news:publication_date>\n      <news:title>${xml(plain(a.headline))}</news:title>\n    </news:news>\n  </url>`,
      )
      .join("\n") +
    `\n</urlset>\n`
  );
}

export function xmlResponse(body: string, method: string, maxAge: number): Response {
  return new Response(method === "HEAD" ? null : body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAge}`,
    },
  });
}
