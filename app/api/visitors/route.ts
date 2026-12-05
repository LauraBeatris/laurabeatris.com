import { checkBotId } from "botid/server";
import { createRateLimit, networkOf } from "@/lib/rate-limit";
import { isOnSiteHost } from "@/lib/site";
import { addVisitor, getVisitors, isSlug } from "@/lib/visitors";

// The count under each post's date. A page asks once per visitor to add one,
// and after that only reads. Whatever goes wrong, the answer is a null count
// and the page shows nothing, so a missing store never reaches the console.
export const maxDuration = 5;

const recordVisitor = createRateLimit({ windowMs: 10 * 60 * 1000, maxRequests: 30 });

const NO_STORE = { "Cache-Control": "no-store" };

function reply(count: number | null, status = 200) {
  return Response.json({ count }, { status, headers: NO_STORE });
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!isSlug(slug)) return reply(null, 400);

  return reply(await getVisitors(slug));
}

export async function POST(request: Request) {
  // Only this site's own pages, opened in a real browser, add to the count
  const site = request.headers.get("sec-fetch-site");
  if (!isOnSiteHost(request) || (site && site !== "same-origin")) {
    return reply(null, 403);
  }

  if ((await checkBotId()).isBot) return reply(null, 403);

  let slug: unknown;
  try {
    slug = ((await request.json()) as { slug?: unknown })?.slug;
  } catch {
    return reply(null, 400);
  }
  if (!isSlug(slug)) return reply(null, 400);

  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  // One visitor reloading in a loop reads the count instead of raising it
  if (recordVisitor(networkOf(address.slice(0, 45))) > 0) {
    return reply(await getVisitors(slug));
  }

  return reply(await addVisitor(slug));
}
