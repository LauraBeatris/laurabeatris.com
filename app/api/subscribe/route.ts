import { checkBotId } from "botid/server";
import { createRateLimit, networkOf } from "@/lib/rate-limit";
import { isOnSiteHost } from "@/lib/site";
import { blogMail, readAddress, readLanguage, sendConfirmation } from "@/lib/subscribers";
import { verifyPerson, type CheckResult } from "@/lib/turnstile";
import { SUBSCRIBE_CHECK } from "@/lib/turnstile-widget";

// Asking to hear about new posts. The endpoint is public and emails whatever
// address it's given, so it could be used to bother a stranger. It only
// listens to real browsers on this site, one network can ask a few times, a
// person has to pass a check before anything is sent, and an address gets one
// confirmation an hour (see sendConfirmation). Nobody is on the list until they
// follow the link in that email.
export const maxDuration = 10;

// Mostly the proof from the check, which can be 2048 characters
const MAX_BODY_BYTES = 4000;
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const recordVisitor = createRateLimit({ windowMs: 10 * MINUTE, maxRequests: 5 });
// Per instance, like every limit in lib/rate-limit
const recordHour = createRateLimit({ windowMs: HOUR, maxRequests: 60 });
const recordDay = createRateLimit({ windowMs: 24 * HOUR, maxRequests: 300 });

const CHECK_STATUS: Record<Exclude<CheckResult, "passed">, number> = {
  failed: 403,
  expired: 410,
  unavailable: 503,
};

function reply(status: number, headers?: HeadersInit) {
  return Response.json({ ok: status === 200 }, { status, headers });
}

export async function POST(request: Request) {
  if (
    !isOnSiteHost(request) ||
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    (await checkBotId()).isBot
  ) {
    return reply(403);
  }

  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return reply(413);

  let payload: { email?: unknown; lang?: unknown; fax?: unknown; check?: unknown } | null;
  try {
    payload = await request.json();
  } catch {
    return reply(400);
  }

  // A field people never see. Whatever fills it in gets a thank-you and no email
  if (payload?.fax) return reply(200);

  const email = readAddress(payload?.email);
  if (!email) return reply(400);

  const address =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const visitorWait = recordVisitor(networkOf(address.slice(0, 45)));
  if (visitorWait > 0) return reply(429, { "Retry-After": String(visitorWait) });

  const mail = blogMail();
  if (!mail) {
    console.error("The RESEND_BLOG_* variables aren't set, so nobody can subscribe.");
    return reply(503);
  }

  const check = await verifyPerson(payload?.check, {
    action: SUBSCRIBE_CHECK,
    hostname: new URL(request.url).hostname,
  });
  if (check !== "passed") return reply(CHECK_STATUS[check]);

  // Counted after the check, so bots can't use it up for everyone else
  const everyoneWait = recordHour("everyone") || recordDay("everyone");
  if (everyoneWait > 0) {
    console.error("The subscribe form reached its ceiling and is turning people away.");
    return reply(503, { "Retry-After": String(everyoneWait) });
  }

  const { error } = await sendConfirmation(mail, email, readLanguage(payload?.lang));
  if (error) {
    console.error("Resend rejected a subscription confirmation:", error);
    return reply(502);
  }

  // The same answer whether or not they're on the list already, so the form
  // can't be used to find out who is
  return reply(200);
}
