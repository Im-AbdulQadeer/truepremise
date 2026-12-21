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
/** Same address the site uses for its own canonical links (see SITE_URL in src/seo.ts). */
const SITE_URL = "https://truepremise.tech";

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

/**
 * The website is built as static files, so a freshly published article has no file yet.
 * Cloudflare answers such an address with the 404 page. Here we look the address up in KV: if it is a
 * published article, we send the same site shell with a 200 status and the right link preview tags.
 * The site then opens the article with its normal design. Everything else passes through untouched.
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
  if (!article) return res;

  const html = (await res.text())
    .replace(/\s*<title\b[^>]*data-seo[^>]*>[\s\S]*?<\/title>/g, "")
    .replace(/\s*<(?:meta|link)\b[^>]*\bdata-seo\b[^>]*>/g, "")
    .replace("</head>", `    ${headTags(article)}\n  </head>`);

  return new Response(request.method === "HEAD" ? null : html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" },
  });
};
