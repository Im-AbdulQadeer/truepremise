import type { Env } from "../_lib/articles";
import { addSubscriber, cleanEmail, cleanLists, NOT_CONNECTED, readSmallJson, subscriberStore } from "../_lib/subscribers";

interface Ctx {
  request: Request;
  env: Env;
}

/**
 * POST /api/subscribe: the endpoint behind the newsletter form on the website.
 *
 * A web page cannot hold the secret API key, so this door is guarded in other ways instead:
 *   - it only answers requests that come from this website (the Origin header must match the site address)
 *   - the body must be JSON, so another site cannot send it with a plain HTML form
 *   - a hidden "website" field catches simple bots
 *   - the email is validated and the lists must be known newsletter ids
 * It never answers "ok" unless the subscriber was written to KV. Without the KV binding it answers 503.
 * Adding subscribers from your own tools goes through the protected /api/subscribers instead.
 */
const reply = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const fail = (error: string, message: string, status: number): Response => reply({ ok: false, error, message }, status);

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  const origin = request.headers.get("Origin");
  let sameSite = false;
  try {
    sameSite = !!origin && new URL(origin).host === new URL(request.url).host;
  } catch {
    sameSite = false;
  }
  if (!sameSite) return fail("forbidden", "This form only works on truepremise.tech.", 403);
  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().includes("application/json")) {
    return fail("bad_request", "Something went wrong. Please reload the page and try again.", 415);
  }

  const kv = subscriberStore(env);
  if (!kv) return reply(NOT_CONNECTED, 503);

  const body = await readSmallJson(request);
  if (!body) return fail("bad_request", "Something went wrong. Please reload the page and try again.", 400);
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return fail("bad_request", "Something went wrong. Please reload the page and try again.", 400);
  }

  const email = cleanEmail(body.email);
  if (!email) return fail("invalid_email", "That email address does not look right. Check it and try again.", 400);
  const lists = cleanLists(body.lists);
  if (!lists) return fail("invalid_lists", "Pick at least one briefing.", 400);

  try {
    const { status } = await addSubscriber(kv, email, lists, "website");
    return reply({ ok: true, status, email, lists });
  } catch {
    return fail("storage_error", "We could not save your subscription just now. Nothing was saved. Please try again.", 500);
  }
};

export const onRequest = async (): Promise<Response> => fail("method_not_allowed", "Method not allowed", 405);
