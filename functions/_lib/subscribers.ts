/**
 * Newsletter subscribers (Cloudflare Pages Functions), stored in the same Workers KV namespace
 * as the articles (the ARTICLES_KV binding). Nothing new has to be created in Cloudflare.
 *
 * Storage: one key per subscriber, "sub:<email in lower case>", value = the record as JSON.
 * Article keys are slugs (a-z, 0-9, hyphens) and "_index", so "sub:" keys can never clash with them.
 * The same details are also saved as KV metadata, so the subscribers list can be read with
 * one list call instead of one read per person.
 * One key per person means two people subscribing at the same moment can never overwrite each other.
 */
import type { Env, KVLike } from "./articles";

/** The workers KV methods used here. The real KV namespace has all of them. */
export interface SubscriberKV extends KVLike {
  put(key: string, value: string, options?: { metadata?: unknown }): Promise<void>;
  list(options?: {
    prefix?: string;
    cursor?: string;
    limit?: number;
  }): Promise<{ keys: { name: string; metadata?: unknown }[]; list_complete: boolean; cursor?: string }>;
}

export interface Subscriber {
  email: string;
  lists: string[];
  subscribedAt: string;
  updatedAt: string;
  source: string;
}

/** Keep in step with LISTS in src/components/Newsletter.tsx. */
export const NEWSLETTER_LISTS = ["morning", "markets", "frontier"] as const;
export const DEFAULT_LISTS: string[] = ["morning"];

export const SUB_PREFIX = "sub:";
const MAX_EMAIL = 254;

/** Storage is "connected" when the KV namespace is bound to the Pages project. */
export const subscriberStore = (env: Env): SubscriberKV | null => (env.ARTICLES_KV as SubscriberKV | undefined) ?? null;

/* ---------- Validation ---------- */
const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,63}$/i;

/** Returns the cleaned (trimmed, lower case) address, or null when it is not a real looking email. */
export function cleanEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > MAX_EMAIL) return null;
  if (!EMAIL_RE.test(email)) return null;
  const [local] = email.split("@");
  if (local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return null;
  return email;
}

/** Only known newsletter ids, no duplicates. Returns null when the value is not a list of ids. */
export function cleanLists(value: unknown): string[] | null {
  if (value === undefined || value === null) return [...DEFAULT_LISTS];
  if (!Array.isArray(value)) return null;
  const known: readonly string[] = NEWSLETTER_LISTS;
  const out: string[] = [];
  for (const v of value) {
    if (typeof v !== "string" || !known.includes(v)) return null;
    if (!out.includes(v)) out.push(v);
  }
  return out.length > 0 ? out : null;
}

/* ---------- Storage ---------- */
const keyOf = (email: string) => `${SUB_PREFIX}${email}`;

export async function getSubscriber(kv: SubscriberKV, email: string): Promise<Subscriber | null> {
  const raw = await kv.get(keyOf(email));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Subscriber;
  } catch {
    return null;
  }
}

/** Saves a subscriber. An address that is already there keeps its first date and gets the new lists added. */
export async function addSubscriber(
  kv: SubscriberKV,
  email: string,
  lists: string[],
  source: string,
): Promise<{ status: "subscribed" | "updated"; subscriber: Subscriber }> {
  const existing = await getSubscriber(kv, email);
  const now = new Date().toISOString();
  const subscriber: Subscriber = {
    email,
    lists: existing ? Array.from(new Set([...existing.lists, ...lists])) : lists,
    subscribedAt: existing?.subscribedAt ?? now,
    updatedAt: now,
    source: existing?.source ?? source,
  };
  const { email: _email, ...meta } = subscriber;
  void _email;
  await kv.put(keyOf(email), JSON.stringify(subscriber), { metadata: meta });
  return { status: existing ? "updated" : "subscribed", subscriber };
}

export async function removeSubscriber(kv: SubscriberKV, email: string): Promise<boolean> {
  if (!(await getSubscriber(kv, email))) return false;
  await kv.delete(keyOf(email));
  return true;
}

/** All subscribers, newest first. Reads the KV key list (with metadata), 1000 keys per call. */
export async function listSubscribers(kv: SubscriberKV): Promise<Subscriber[]> {
  const out: Subscriber[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 20; page++) {
    const res = await kv.list({ prefix: SUB_PREFIX, cursor, limit: 1000 });
    for (const k of res.keys) {
      const m = (k.metadata ?? {}) as Partial<Subscriber>;
      out.push({
        email: k.name.slice(SUB_PREFIX.length),
        lists: Array.isArray(m.lists) ? m.lists : [],
        subscribedAt: m.subscribedAt ?? "",
        updatedAt: m.updatedAt ?? m.subscribedAt ?? "",
        source: m.source ?? "",
      });
    }
    if (res.list_complete || !res.cursor) break;
    cursor = res.cursor;
  }
  return out.sort((a, b) => b.subscribedAt.localeCompare(a.subscribedAt));
}

/* ---------- Small helpers shared by both endpoints ---------- */
export const NOT_CONNECTED = {
  ok: false,
  error: "storage_unavailable",
  message: "Subscriptions are not open yet. Nothing was saved. Please try again soon.",
} as const;

/** Reads a small JSON body. Returns undefined when it is missing, too large or not JSON. */
export async function readSmallJson(request: Request, maxChars = 4000): Promise<Record<string, unknown> | undefined> {
  try {
    const text = await request.text();
    if (!text || text.length > maxChars) return undefined;
    const data: unknown = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}
