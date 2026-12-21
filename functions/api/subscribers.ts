import { isAuthorized, json, methodNotAllowed, preflight, unauthorized, type Env } from "../_lib/articles";
import {
  addSubscriber,
  cleanEmail,
  cleanLists,
  listSubscribers,
  readSmallJson,
  removeSubscriber,
  subscriberStore,
} from "../_lib/subscribers";

interface Ctx {
  request: Request;
  env: Env;
}

const NO_KV = () => json({ error: "The ARTICLES_KV binding is missing on this Pages project." }, 500);

/**
 * Protected subscribers API. Every method needs the same API key as the publishing API
 * (X-API-Key header, or Authorization: Bearer). The website form uses /api/subscribe instead.
 *
 *   POST   /api/subscribers   add a subscriber: { "email": "reader@example.com", "lists": ["morning"] }
 *   GET    /api/subscribers   all subscribers, newest first
 *   DELETE /api/subscribers   remove a subscriber: { "email": "reader@example.com" }
 */
export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  if (!(await isAuthorized(request, env))) return unauthorized();
  const kv = subscriberStore(env);
  if (!kv) return NO_KV();

  const body = await readSmallJson(request);
  if (!body) return json({ error: "The request body must be valid JSON" }, 400);
  const email = cleanEmail(body.email);
  if (!email) return json({ error: "Validation failed", details: ["email must be a valid email address"] }, 400);
  const lists = cleanLists(body.lists);
  if (!lists) return json({ error: "Validation failed", details: ["lists must be a list of: morning, markets, frontier"] }, 400);
  const source = typeof body.source === "string" && body.source.trim() ? body.source.trim().slice(0, 40) : "api";

  const { status, subscriber } = await addSubscriber(kv, email, lists, source);
  return json({ ok: true, status, subscriber }, status === "subscribed" ? 201 : 200);
};

export const onRequestGet = async ({ request, env }: Ctx): Promise<Response> => {
  if (!(await isAuthorized(request, env))) return unauthorized();
  const kv = subscriberStore(env);
  if (!kv) return NO_KV();
  const subscribers = await listSubscribers(kv);
  return json({ subscribers, count: subscribers.length });
};

export const onRequestDelete = async ({ request, env }: Ctx): Promise<Response> => {
  if (!(await isAuthorized(request, env))) return unauthorized();
  const kv = subscriberStore(env);
  if (!kv) return NO_KV();

  const fromQuery = new URL(request.url).searchParams.get("email");
  const body = fromQuery ? undefined : await readSmallJson(request);
  const email = cleanEmail(fromQuery ?? body?.email);
  if (!email) return json({ error: "Send the email address to remove, as ?email= or in the JSON body" }, 400);
  if (!(await removeSubscriber(kv, email))) return json({ error: "Subscriber not found" }, 404);
  return json({ deleted: true, email });
};

export const onRequestOptions = async (): Promise<Response> => preflight();
export const onRequest = async (): Promise<Response> => methodNotAllowed();
