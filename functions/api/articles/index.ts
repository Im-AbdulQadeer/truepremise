import {
  articlePath,
  buildArticle,
  getArticle,
  isAuthorized,
  json,
  listArticles,
  methodNotAllowed,
  preflight,
  readJson,
  readLimit,
  saveArticle,
  unauthorized,
  type Env,
} from "../../_lib/articles";

interface Ctx {
  request: Request;
  env: Env;
}

/** GET /api/articles: all published articles, newest first. Public. Optional ?limit=1..100 (default 40). */
export const onRequestGet = async ({ request, env }: Ctx): Promise<Response> => {
  if (!env.ARTICLES_KV) return json({ articles: [], count: 0 });
  const articles = await listArticles(env.ARTICLES_KV, readLimit(new URL(request.url)));
  return json({ articles, count: articles.length });
};

/** POST /api/articles: publish a new article. Needs the API key. */
export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  if (!(await isAuthorized(request, env))) return unauthorized();
  const kv = env.ARTICLES_KV;
  if (!kv) return json({ error: "The ARTICLES_KV binding is missing on this Pages project." }, 500);

  const body = await readJson(request);
  if (body === undefined) return json({ error: "The request body must be valid JSON" }, 400);

  const parsed = buildArticle(body, null);
  if (!parsed.ok) return json({ error: "Validation failed", details: parsed.errors }, 400);

  if (await getArticle(kv, parsed.article.slug)) {
    return json({ error: `An article with the slug "${parsed.article.slug}" already exists. Use PUT /api/articles/${parsed.article.slug} to update it.` }, 409);
  }
  await saveArticle(kv, parsed.article);
  const path = articlePath(parsed.article);
  return json({ article: parsed.article, path, url: `${new URL(request.url).origin}${path}` }, 201, { Location: `/api/articles/${parsed.article.slug}` });
};

export const onRequestOptions = async (): Promise<Response> => preflight();
export const onRequest = async (): Promise<Response> => methodNotAllowed();
