/**
 * Shared code for the publishing API (Cloudflare Pages Functions).
 *
 * Storage: one Workers KV namespace, bound to the Pages project as ARTICLES_KV.
 *   - key = the article slug (for example "parliament-passes-reform"), value = the article as JSON
 *   - key "_index"             = JSON list of { slug, publishedAt }, newest first
 * Slugs only contain a-z, 0-9 and hyphens, so a slug can never clash with "_index".
 */

/* ---------- Types (kept small on purpose: no extra packages needed) ---------- */
export interface KVLike {
  get(key: string, options?: { cacheTtl?: number }): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface Env {
  ARTICLES_KV?: KVLike;
  PUBLISH_API_KEY?: string;
}

export interface Article {
  slug: string;
  headline: string;
  subhead: string;
  category: string;
  region: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  image: string;
  imageCaption: string;
  imageCredit: string;
  keyPoints: string[];
  body: string[];
  tags: string[];
  breaking: boolean;
  live: boolean;
}

interface IndexEntry {
  slug: string;
  publishedAt: string;
}

/** Keep these two lists in step with src/data.ts. */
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

export const INDEX_KEY = "_index";
/** Workers KV keeps a copy at each location for this many seconds. 30 is the lowest value KV accepts (the default is 60), so a new article reaches every visitor sooner. */
const KV_CACHE_TTL = 30;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG = 80;

/* ---------- Responses ---------- */
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-API-Key, Authorization",
  "Access-Control-Max-Age": "86400",
};

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, max-age=0", "CDN-Cache-Control": "no-store", ...CORS, ...headers },
  });
}

export const preflight = () => new Response(null, { status: 204, headers: CORS });
export const methodNotAllowed = () => json({ error: "Method not allowed" }, 405);
export const unauthorized = () => json({ error: "Unauthorized. Send a valid key in the X-API-Key header." }, 401, { "WWW-Authenticate": "ApiKey" });

/* ---------- API key ---------- */
async function digest(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

/** True when the request carries the key stored in PUBLISH_API_KEY. A missing setting never lets anyone in. */
export async function isAuthorized(request: Request, env: Env): Promise<boolean> {
  const expected = (env.PUBLISH_API_KEY ?? "").trim();
  if (!expected) return false;
  const bearer = /^Bearer\s+(.+)$/i.exec(request.headers.get("Authorization") ?? "")?.[1];
  const given = (request.headers.get("X-API-Key") ?? bearer ?? "").trim();
  if (!given) return false;
  const [a, b] = await Promise.all([digest(given), digest(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/* ---------- Slugs ---------- */
export function slugFromHeadline(headline: string): string {
  const words = headline
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['`\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  let out = "";
  for (const w of words) {
    const next = out ? `${out}-${w}` : w;
    if (next.length > MAX_SLUG && out) break;
    out = next;
  }
  return out.slice(0, MAX_SLUG).replace(/-+$/, "");
}

export const categorySlug = (c: string) => c.toLowerCase().replace(/\s+/g, "-");

/** The address of an article on the website, for example /politics/parliament-passes-reform. */
export const articlePath = (a: Pick<Article, "category" | "slug">) => `/${categorySlug(a.category)}/${a.slug}`;

/* ---------- Validation ---------- */
type Raw = Record<string, unknown>;

const text = (v: unknown, max: number, errors: string[], name: string): string | undefined => {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== "string") {
    errors.push(`${name} must be a string`);
    return undefined;
  }
  const t = v.trim();
  if (t.length > max) {
    errors.push(`${name} must be at most ${max} characters`);
    return undefined;
  }
  return t;
};

function list(v: unknown, maxItems: number, maxLen: number, errors: string[], name: string, splitText = false): string[] | undefined {
  if (v === undefined || v === null) return undefined;
  let items: unknown[];
  if (Array.isArray(v)) items = v;
  else if (splitText && typeof v === "string") items = v.split(/\n\s*\n/);
  else {
    errors.push(`${name} must be an array of strings`);
    return undefined;
  }
  const out: string[] = [];
  for (const it of items) {
    if (typeof it !== "string") {
      errors.push(`${name} must only contain strings`);
      return undefined;
    }
    const t = it.trim();
    if (t) out.push(t);
  }
  if (out.length > maxItems) errors.push(`${name} can have at most ${maxItems} items`);
  if (out.some((t) => t.length > maxLen)) errors.push(`each item in ${name} must be at most ${maxLen} characters`);
  return out;
}

function flag(v: unknown, errors: string[], name: string): boolean | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v === "boolean") return v;
  if (v === "true") return true;
  if (v === "false") return false;
  errors.push(`${name} must be true or false`);
  return undefined;
}

function pick<T extends string>(v: unknown, options: readonly T[], errors: string[], name: string): T | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v === "string") {
    const key = v.trim().toLowerCase().replace(/[\s_-]+/g, " ");
    const hit = options.find((o) => o.toLowerCase() === key);
    if (hit) return hit;
  }
  errors.push(`${name} must be one of: ${options.join(", ")}`);
  return undefined;
}

function date(v: unknown, errors: string[], name: string): string | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const d = typeof v === "number" ? new Date(v) : typeof v === "string" ? new Date(v) : null;
  if (!d || Number.isNaN(d.getTime())) {
    errors.push(`${name} must be a date such as 2026-01-31T09:30:00Z`);
    return undefined;
  }
  return d.toISOString();
}

function imageUrl(v: unknown, errors: string[]): string | undefined {
  const t = text(v, 2000, errors, "image");
  if (t === undefined || t === "") return t;
  try {
    if (new URL(t).protocol === "https:") return t;
  } catch {
    /* fall through */
  }
  errors.push("image must be a full https:// address");
  return undefined;
}

export type Parsed = { ok: true; article: Article } | { ok: false; errors: string[] };

/**
 * Turns the JSON sent by the publisher into a clean article.
 * Create: headline, category, region, author and body are required, everything else has a default.
 * Update: send only the fields that change; the rest is kept from the stored article.
 */
export function buildArticle(input: unknown, existing: Article | null, urlSlug?: string): Parsed {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: ["The request body must be a JSON object"] };
  const raw = input as Raw;
  const errors: string[] = [];
  const now = new Date().toISOString();

  const headline = text(raw.headline, 220, errors, "headline");
  const subhead = text(raw.subhead, 600, errors, "subhead");
  const category = pick(raw.category, CATEGORIES, errors, "category");
  const region = pick(raw.region, REGIONS, errors, "region");
  const author = text(raw.author, 120, errors, "author");
  const image = imageUrl(raw.image, errors);
  const imageCaption = text(raw.imageCaption, 600, errors, "imageCaption");
  const imageCredit = text(raw.imageCredit, 160, errors, "imageCredit");
  const keyPoints = list(raw.keyPoints, 8, 400, errors, "keyPoints");
  const body = list(raw.body, 200, 8000, errors, "body", true);
  const tags = list(raw.tags, 15, 60, errors, "tags");
  const breaking = flag(raw.breaking, errors, "breaking");
  const live = flag(raw.live, errors, "live");
  const publishedAt = date(raw.publishedAt, errors, "publishedAt");
  const updatedAt = date(raw.updatedAt, errors, "updatedAt");

  let slug = existing?.slug ?? urlSlug ?? "";
  if (raw.slug !== undefined && raw.slug !== null) {
    if (typeof raw.slug !== "string" || !SLUG_RE.test(raw.slug.trim()) || raw.slug.trim().length > MAX_SLUG) {
      errors.push(`slug must use only lowercase letters, numbers and hyphens (at most ${MAX_SLUG} characters)`);
    } else if (existing && raw.slug.trim() !== existing.slug) {
      errors.push("slug cannot be changed. Publish a new article instead");
    } else {
      slug = raw.slug.trim();
    }
  }

  if (!existing) {
    if (!headline) errors.push("headline is required");
    if (!category && raw.category === undefined) errors.push("category is required");
    if (!region && raw.region === undefined) errors.push("region is required");
    if (!author) errors.push("author is required");
    if (!body || body.length === 0) errors.push("body is required: at least one paragraph");
    if (!slug && headline) slug = slugFromHeadline(headline);
    if (!slug || !SLUG_RE.test(slug)) errors.push("slug could not be made from the headline. Send a slug");
  } else {
    if (raw.headline !== undefined && !headline) errors.push("headline cannot be empty");
    if (raw.author !== undefined && !author) errors.push("author cannot be empty");
    if (raw.body !== undefined && (!body || body.length === 0)) errors.push("body needs at least one paragraph");
  }

  if (errors.length > 0) return { ok: false, errors };

  const prev = existing;
  const bodyOut = body ?? prev?.body ?? [];
  const isLive = live ?? prev?.live ?? false;
  // A live update can be written as "Tag | Heading | Text". The summary uses its last part.
  const firstWords = (isLive ? ((bodyOut[0] ?? "").split("|").pop() ?? "") : (bodyOut[0] ?? "")).replace(/\s+/g, " ").trim();
  const article: Article = {
    slug,
    headline: headline ?? prev?.headline ?? "",
    subhead: subhead ?? prev?.subhead ?? (firstWords.length > 220 ? `${firstWords.slice(0, 217).replace(/\s+\S*$/, "")}...` : firstWords),
    category: category ?? prev?.category ?? "",
    region: region ?? prev?.region ?? "",
    author: author ?? prev?.author ?? "",
    publishedAt: publishedAt ?? prev?.publishedAt ?? now,
    updatedAt: updatedAt ?? now,
    image: image ?? prev?.image ?? "",
    imageCaption: imageCaption ?? prev?.imageCaption ?? "",
    imageCredit: imageCredit ?? prev?.imageCredit ?? "",
    keyPoints: keyPoints ?? prev?.keyPoints ?? [],
    body: bodyOut,
    tags: tags ?? prev?.tags ?? [],
    breaking: breaking ?? prev?.breaking ?? false,
    live: isLive,
  };
  if (new Date(article.updatedAt) < new Date(article.publishedAt)) article.updatedAt = article.publishedAt;
  return { ok: true, article };
}

/* ---------- Storage ---------- */
async function readIndex(kv: KVLike): Promise<IndexEntry[]> {
  const raw = await kv.get(INDEX_KEY, { cacheTtl: KV_CACHE_TTL });
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (e): e is IndexEntry => !!e && typeof e === "object" && typeof (e as IndexEntry).slug === "string" && typeof (e as IndexEntry).publishedAt === "string",
    );
  } catch {
    return [];
  }
}

const newestFirst = (a: IndexEntry, b: IndexEntry) => (a.publishedAt < b.publishedAt ? 1 : a.publishedAt > b.publishedAt ? -1 : a.slug.localeCompare(b.slug));

async function writeIndex(kv: KVLike, entries: IndexEntry[]): Promise<void> {
  await kv.put(INDEX_KEY, JSON.stringify([...entries].sort(newestFirst)));
}

export async function getArticle(kv: KVLike, slug: string): Promise<Article | null> {
  if (!SLUG_RE.test(slug)) return null;
  const raw = await kv.get(slug, { cacheTtl: KV_CACHE_TTL });
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Article;
  } catch {
    return null;
  }
}

/** Saves the article and puts it in the index, in the right place for its published time. */
export async function saveArticle(kv: KVLike, article: Article): Promise<void> {
  await kv.put(article.slug, JSON.stringify(article));
  const index = (await readIndex(kv)).filter((e) => e.slug !== article.slug);
  index.push({ slug: article.slug, publishedAt: article.publishedAt });
  await writeIndex(kv, index);
}

export async function removeArticle(kv: KVLike, slug: string): Promise<void> {
  await kv.delete(slug);
  const index = await readIndex(kv);
  if (index.some((e) => e.slug === slug)) await writeIndex(kv, index.filter((e) => e.slug !== slug));
}

/** The newest articles first. One KV read for the index, then one per article (so the default is kept modest). */
export async function listArticles(kv: KVLike, limit: number): Promise<Article[]> {
  const index = (await readIndex(kv)).sort(newestFirst).slice(0, limit);
  const found = await Promise.all(index.map((e) => getArticle(kv, e.slug)));
  return found.filter((a): a is Article => a !== null);
}

/** Articles published at or after a moment (milliseconds), newest first. Reads only the articles that qualify. */
export async function listArticlesSince(kv: KVLike, sinceMs: number, limit: number): Promise<Article[]> {
  const index = (await readIndex(kv))
    .filter((e) => Date.parse(e.publishedAt) >= sinceMs)
    .sort(newestFirst)
    .slice(0, limit);
  const found = await Promise.all(index.map((e) => getArticle(kv, e.slug)));
  return found.filter((a): a is Article => a !== null);
}

export const DEFAULT_LIMIT = 40;
export const MAX_LIMIT = 100;

export const readLimit = (url: URL): number => {
  const n = Number(url.searchParams.get("limit"));
  return Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), MAX_LIMIT) : DEFAULT_LIMIT;
};

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
