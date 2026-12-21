import {
  articlePath,
  buildArticle,
  getArticle,
  isAuthorized,
  json,
  methodNotAllowed,
  preflight,
  readJson,
  removeArticle,
  saveArticle,
  unauthorized,
  type Env,
} from "../../_lib/articles";

interface Ctx {
  request: Request;
  env: Env;
  params: { slug?: string | string[] };
}

const slugOf = (ctx: Ctx): string => {
  const s = ctx.params.slug;
  return (Array.isArray(s) ? s[0] : s) ?? "";
};

/** GET /api/articles/:slug: one article. Public. */
export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  if (!ctx.env.ARTICLES_KV) return json({ error: "Article not found" }, 404);
  const article = await getArticle(ctx.env.ARTICLES_KV, slugOf(ctx));
  return article ? json({ article, path: articlePath(article) }) : json({ error: "Article not found" }, 404);
};

/** PUT /api/articles/:slug: update an article on the same address. Send only the fields that change. Needs the API key. */
export const onRequestPut = async (ctx: Ctx): Promise<Response> => {
  if (!(await isAuthorized(ctx.request, ctx.env))) return unauthorized();
  const kv = ctx.env.ARTICLES_KV;
  if (!kv) return json({ error: "The ARTICLES_KV binding is missing on this Pages project." }, 500);

  const slug = slugOf(ctx);
  const existing = await getArticle(kv, slug);
  if (!existing) return json({ error: "Article not found" }, 404);

  const body = await readJson(ctx.request);
  if (body === undefined) return json({ error: "The request body must be valid JSON" }, 400);

  const parsed = buildArticle(body, existing, slug);
  if (!parsed.ok) return json({ error: "Validation failed", details: parsed.errors }, 400);

  await saveArticle(kv, parsed.article);
  const path = articlePath(parsed.article);
  return json({ article: parsed.article, path, url: `${new URL(ctx.request.url).origin}${path}` });
};

/** DELETE /api/articles/:slug: remove an article. Needs the API key. */
export const onRequestDelete = async (ctx: Ctx): Promise<Response> => {
  if (!(await isAuthorized(ctx.request, ctx.env))) return unauthorized();
  const kv = ctx.env.ARTICLES_KV;
  if (!kv) return json({ error: "The ARTICLES_KV binding is missing on this Pages project." }, 500);

  const slug = slugOf(ctx);
  if (!(await getArticle(kv, slug))) return json({ error: "Article not found" }, 404);
  await removeArticle(kv, slug);
  return json({ deleted: true, slug });
};

export const onRequestOptions = async (): Promise<Response> => preflight();
export const onRequest = async (): Promise<Response> => methodNotAllowed();
