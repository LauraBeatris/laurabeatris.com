import { checkBotId } from "botid/server";
import { isPublished } from "@/lib/blog";
import { createRateLimit, networkOf } from "@/lib/rate-limit";
import { isOnSiteHost } from "@/lib/site";
import { addVisitor, isSlug } from "@/lib/visitors";

// Adding one visitor to a post's count, which a page asks for once per
// browser. The store bills for every command and this endpoint is public, so
// a request only reaches the store after it has come from this site, from a
// real browser, for a post that exists, from a network that hasn't asked much.
// Reading the count is the cached route in [slug].
export const maxDuration = 5;

const MAX_BODY_BYTES = 200;

const recordVisitor = createRateLimit({ windowMs: 10 * 60 * 1000, maxRequests: 10 });

// Whatever goes wrong past the door, the answer is a null count and the page
// reads the cached one instead, so nothing reaches the visitor's console.
function reply(count: number | null, status = 200) {
  return Response.json(
    { count },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  // Only this site's own pages add to the count. Every current browser says
  // where a request came from; anything that doesn't say isn't one.
  if (
    !isOnSiteHost(request) ||
    request.headers.get("sec-fetch-site") !== "same-origin"
  ) {
    return reply(null, 403);
  }

  // That header is easy to forge. This asks whether a real browser sent it.
  if ((await checkBotId()).isBot) return reply(null, 403);

  // A slug is at most 120 characters
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    return reply(null, 413);
  }

  let slug: unknown;
  try {
    slug = ((await request.json()) as { slug?: unknown })?.slug;
  } catch {
    return reply(null, 400);
  }
  // Any well-formed slug would make a new key, so only a post that's out counts
  if (!isSlug(slug) || !(await isPublished(slug))) return reply(null, 400);

  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  // One visitor clearing their storage in a loop is turned away here, before
  // the store hears about it
  if (recordVisitor(networkOf(address.slice(0, 45))) > 0) return reply(null);

  return reply(await addVisitor(slug));
}
