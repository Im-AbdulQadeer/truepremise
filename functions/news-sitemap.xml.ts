import type { Env } from "./_lib/articles";
import { buildNewsSitemap, xmlResponse } from "./_lib/sitemaps";

/** GET /news-sitemap.xml: articles published in the last 48 hours, built live from the publishing API. */
export const onRequest = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  return xmlResponse(await buildNewsSitemap(env), request.method, 60);
};
