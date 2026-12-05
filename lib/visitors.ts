import { createRateLimit } from "@/lib/rate-limit";

/**
 * How many people have read each post, kept as one number per slug in Upstash
 * Redis, spoken to over its REST API so there's no client library to bundle.
 * Vercel's Upstash integration names the variables either way below. Where
 * neither is set, as in local development, every call answers null.
 *
 * Upstash bills for each command, so callers only pass the slug of a post
 * that exists: both routes in app/api/visitors see to that.
 */
function store(readOnly: boolean) {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const writer = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  // Reading is done with the token that can't write, where there is one
  const token = (readOnly && process.env.KV_REST_API_READ_ONLY_TOKEN) || writer;

  return url && token ? { url, token } : null;
}

/** A post's slug as it appears in its address, and nothing else. */
export function isSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 120;
}

const HOUR = 60 * 60 * 1000;

// However the requests got here, the store only hears this many commands. A
// normal day is a few dozen. Like every limit in lib/rate-limit these are per
// instance: a ceiling on what one warm function can spend, not on what the
// whole deployment can. The ceiling on the whole bill is the monthly budget
// set on the database in Upstash.
const recordHour = createRateLimit({ windowMs: HOUR, maxRequests: 3000 });
const recordDay = createRateLimit({ windowMs: 24 * HOUR, maxRequests: 20_000 });

/** Runs one Redis command. Null when there's no store or it didn't answer. */
async function command(...args: string[]): Promise<{ result: unknown } | null> {
  const redis = store(args[0] === "GET");
  if (!redis) return null;

  if (recordHour("everyone") || recordDay("everyone")) {
    console.error("The visitor count reached its ceiling and is leaving the store alone.");
    return null;
  }

  try {
    const response = await fetch(redis.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${redis.token}` },
      body: JSON.stringify(args),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;

    const { result } = (await response.json()) as { result?: unknown };
    return { result: result ?? null };
  } catch {
    return null;
  }
}

const key = (slug: string) => `visitors:${slug}`;

/** The count so far, or null when it can't be read. */
export async function getVisitors(slug: string) {
  const reply = await command("GET", key(slug));
  if (!reply) return null;

  // A post nobody has counted yet has no key, which Redis answers with null
  const count = Number(reply.result ?? 0);
  return Number.isSafeInteger(count) ? count : null;
}

/** Counts one more visitor and returns the new total, or null on failure. */
export async function addVisitor(slug: string) {
  const reply = await command("INCR", key(slug));
  return typeof reply?.result === "number" ? reply.result : null;
}
