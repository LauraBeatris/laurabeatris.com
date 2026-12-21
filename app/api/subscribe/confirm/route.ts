import { isOnSiteHost } from "@/lib/site";
import { addSubscriber, blogMail, readToken } from "@/lib/subscribers";

// The button on the page the confirmation email links to. It's a POST and not
// the link itself because mail scanners open links, and would confirm for
// people who never asked. A valid token is proof enough of who's asking.
export const maxDuration = 15;

const MAX_BODY_BYTES = 2000;

function reply(status: number) {
  return Response.json({ ok: status === 200 }, { status });
}

export async function POST(request: Request) {
  if (!isOnSiteHost(request)) return reply(403);
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return reply(413);

  let token: unknown;
  try {
    token = ((await request.json()) as { token?: unknown } | null)?.token;
  } catch {
    return reply(400);
  }
  if (typeof token !== "string") return reply(400);

  const mail = blogMail();
  if (!mail) return reply(503);

  const email = readToken(token, mail.apiKey);
  if (!email) return reply(400);

  const error = await addSubscriber(mail, email);
  if (error) {
    console.error("Resend couldn't add a subscriber:", error);
    return reply(502);
  }

  return reply(200);
}
