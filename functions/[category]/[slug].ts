import { CATEGORIES, articlePath, categorySlug, getArticle, type Article, type Env } from "../_lib/articles";

interface Ctx {
  request: Request;
  env: Env;
  params: { category?: string | string[]; slug?: string | string[] };
  next: (input?: Request | string) => Promise<Response>;
}

const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] : v) ?? "";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s: string) => s.replace(/\s*[\u2014\u2013]\s*/g, ", ").replace(/\s{2,}/g, " ").trim();
const SITE_NAME = "True Premise International News";
/** The name shown as the author of every story, the same as the byline on the article page. */
const AUTHOR_NAME = "True Premise";
/** Same address the site uses for its own canonical links (see SITE_URL in src/seo.ts). */
const SITE_URL = "https://truepremise.tech";
const LOGO_URL = `${SITE_URL}/logo-light.png`;

/** Title, description, canonical and share-card tags for one article, so link previews work without JavaScript. */
function headTags(a: Article): string {
  const url = `${SITE_URL}${articlePath(a)}`;
  const title = plain(a.headline);
  const desc = plain(a.subhead || a.body[0] || "").slice(0, 200);
  const image = a.image || `${SITE_URL}/og-default.png`;
  const tag = (name: string, content: string, attr = "name") => `<meta ${attr}="${name}" content="${esc(content)}" data-seo />`;
  return [
    `<title data-seo>${esc(`${title} | ${SITE_NAME}`)}</title>`,
    tag("description", desc),
    `<link rel="canonical" href="${esc(url)}" data-seo />`,
    tag("og:site_name", SITE_NAME, "property"),
    tag("og:type", "article", "property"),
    tag("og:title", title, "property"),
    tag("og:description", desc, "property"),
    tag("og:url", url, "property"),
    tag("og:image", image, "property"),
    tag("article:published_time", a.publishedAt, "property"),
    tag("article:modified_time", a.updatedAt, "property"),
    tag("article:section", a.category, "property"),
    tag("twitter:card", "summary_large_image"),
    tag("twitter:title", title),
    tag("twitter:description", desc),
    tag("twitter:image", image),
  ].join("\n    ");
}

/* ---------- Clean values read from the stored article ---------- */
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : [];

/** A valid ISO time, or null when the stored value is not a date. */
const isoOf = (v: unknown): string | null => {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isNaN(t) ? null : new Date(t).toISOString();
};

/** Only a full https address may be used as a picture address. */
const httpsUrl = (v: unknown): string => {
  if (typeof v !== "string") return "";
  try {
    return new URL(v.trim()).protocol === "https:" ? v.trim() : "";
  } catch {
    return "";
  }
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const two = (n: number) => String(n).padStart(2, "0");
/** For example "23 Dec 2026, 14:05 UTC". Always UTC so every crawler reads the same text. */
function stampText(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())} UTC`;
}

/** The slug of a region or category as the site writes it in /region/... and /category/... addresses. */
const hrefSlug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

/* ---------- Structured data ---------- */
/** JSON that is safe to put inside a script tag: no character in it can close the tag or start a comment. */
function safeJson(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function articleJsonLd(a: Article): string {
  const url = `${SITE_URL}${articlePath(a)}`;
  const published = isoOf(a.publishedAt);
  const modified = isoOf(a.updatedAt) ?? published;
  const tags = strings(a.tags);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: plain(a.headline).slice(0, 110),
    description: plain(a.subhead || a.body[0] || "").slice(0, 200),
    image: [a.image || `${SITE_URL}/og-default.png`],
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: { "@type": "Organization", name: AUTHOR_NAME, url: `${SITE_URL}/about` },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: { "@type": "ImageObject", url: LOGO_URL, width: 1774, height: 444 },
    },
    articleSection: a.category,
    keywords: (tags.length > 0 ? tags : [a.category, a.region]).join(", "),
    inLanguage: "en",
    isAccessibleForFree: true,
  };
  return `<script type="application/ld+json" data-seo>${safeJson(data)}</script>`;
}

/* ---------- The article itself, as plain semantic HTML ---------- */
const IMG_LINE = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/;

/** One body paragraph: "## text" is a subhead and "![words](https://address)" is a photo, as on the article page. */
function bodyHtml(paragraphs: string[]): string {
  return paragraphs
    .map((p) => {
      const img = IMG_LINE.exec(p);
      if (img) return `<figure><img src="${esc(img[2])}" alt="${esc(img[1].trim())}" loading="lazy" /></figure>`;
      if (p.startsWith("## ") && p.length > 3) return `<h2>${esc(p.slice(3).trim())}</h2>`;
      return `<p>${esc(p)}</p>`;
    })
    .join("\n");
}

function articleHtml(a: Article): string {
  const body = strings(a.body);
  const keyPoints = strings(a.keyPoints);
  const tags = strings(a.tags);
  const shownTags = tags.length > 0 ? tags : [a.category, a.region];
  const published = isoOf(a.publishedAt);
  const modified = isoOf(a.updatedAt) ?? published;
  const image = httpsUrl(a.image);
  const caption = (typeof a.imageCaption === "string" ? a.imageCaption : "").trim();
  const credit = (typeof a.imageCredit === "string" ? a.imageCredit : "").trim();
  const time = (label: string, iso: string | null) => (iso ? `<p>${label}: <time datetime="${esc(iso)}">${esc(stampText(iso))}</time></p>` : "");

  const parts: string[] = [
    "<header>",
    `<p>Category: <a href="/category/${esc(hrefSlug(a.category))}">${esc(a.category)}</a></p>`,
    `<p>Region: <a href="/region/${esc(hrefSlug(a.region))}">${esc(a.region)}</a></p>`,
    `<h1>${esc(a.headline)}</h1>`,
  ];
  if (typeof a.subhead === "string" && a.subhead.trim()) parts.push(`<p>${esc(a.subhead.trim())}</p>`);
  parts.push(`<p>By <a href="/about">${esc(AUTHOR_NAME)}</a></p>`, time("Published", published), time("Updated", modified), "</header>");

  if (image) {
    const text = [caption, credit ? `Credit: ${credit}` : ""].filter(Boolean).join(" ");
    parts.push(`<figure><img src="${esc(image)}" alt="${esc(caption || a.headline)}" />${text ? `<figcaption>${esc(text)}</figcaption>` : ""}</figure>`);
  }
  if (keyPoints.length > 0) {
    parts.push(`<section aria-label="Key points"><h2>Key points</h2><ol>${keyPoints.map((p) => `<li>${esc(p)}</li>`).join("")}</ol></section>`);
  }
  parts.push(bodyHtml(body));
  parts.push(`<footer><h2>Tags</h2><ul>${shownTags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></footer>`);

  return `<main>\n<article>\n${parts.filter(Boolean).join("\n")}\n</article>\n</main>`;
}

/** True when the stored value has what the article page needs. Anything else is treated as not published. */
const isRenderable = (a: Article): boolean =>
  typeof a.headline === "string" && a.headline.trim() !== "" && typeof a.category === "string" && typeof a.region === "string" && strings(a.body).length > 0;

/**
 * Turns the site shell (the 404.html file Cloudflare hands us for an address with no file) into the page of
 * one article. Returns null when the shell is not what we expect, so the caller can keep the honest 404.
 *   - the head loses every tag of the 404 page and gets the article tags and its NewsArticle data
 *   - the body loses the 404 text and gets the real article inside <main><article>, in the place where the
 *     site mounts. The site replaces it with the normal article page as soon as it starts.
 */
function buildPage(shell: string, a: Article): string | null {
  const bodyTag = /<body\b[^>]*>/.exec(shell);
  if (!bodyTag || !shell.includes("</head>")) return null;

  const head = shell
    .slice(0, bodyTag.index)
    .replace(/(<head\b[^>]*?)\s+data-seo-path="[^"]*"/, (_m, open: string) => open)
    .replace(/\s*<title\b[^>]*data-seo[^>]*>[\s\S]*?<\/title>/g, "")
    .replace(/\s*<(?:meta|link)\b[^>]*\bdata-seo\b[^>]*>/g, "")
    .replace(/\s*<script\b[^>]*\bdata-seo\b[^>]*>[\s\S]*?<\/script>/g, "");
  const rest = shell.slice(bodyTag.index + bodyTag[0].length).replace(/\s*<noscript\b[^>]*>[\s\S]*?<\/noscript>/g, "");

  // Nothing of the 404 page may be left. If it is, we do not send it as a 200.
  if (/page not found/i.test(head + rest) || /data-seo-path="\/404"/.test(head)) return null;
  const root = /<div id="root">\s*<\/div>/.exec(rest);
  if (!root) return null;

  // Function replacements everywhere: article text may contain "$" and must never be read as a pattern.
  const withTags = head.replace("</head>", () => `    ${headTags(a)}\n    ${articleJsonLd(a)}\n  </head>`);
  const withBody = rest.slice(0, root.index) + `<div id="root">\n${articleHtml(a)}\n</div>` + rest.slice(root.index + root[0].length);
  return `${withTags}${bodyTag[0]}${withBody}`;
}

/**
 * The website is built as static files, so a freshly published article has no file yet.
 * Cloudflare answers such an address with the 404 page. Here we look the address up in KV: if it is a
 * published article, we send the site page with a 200 status, the right link preview tags, NewsArticle data
 * and the full article text in the HTML. The site then opens the article with its normal design.
 * Everything else passes through untouched, including the real 404 for an address that is not an article.
 */
export const onRequest = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx;
  const res = await ctx.next();
  if ((request.method !== "GET" && request.method !== "HEAD") || res.status !== 404 || !env.ARTICLES_KV) return res;

  if (!CATEGORIES.some((c) => categorySlug(c) === one(ctx.params.category))) return res;
  let slug = one(ctx.params.slug);
  try {
    slug = decodeURIComponent(slug);
  } catch {
    return res;
  }
  const article = await getArticle(env.ARTICLES_KV, slug);
  if (!article || !isRenderable(article)) return res;

  const shell = await res.clone().text();
  const html = buildPage(shell, article);
  if (html === null) return res;

  return new Response(request.method === "HEAD" ? null : html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" },
  });
};
