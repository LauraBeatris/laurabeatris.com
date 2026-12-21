import { createHash, timingSafeEqual } from "node:crypto";
import { getPosts } from "@/lib/blog";
import { announcePost, isDueForAnnouncement } from "@/lib/new-post-email";
import { blogMail } from "@/lib/subscribers";

// Emails subscribers about posts that went live. Vercel calls it once a day on
// the production deployment (see vercel.json), and the posts are part of that
// deployment, so whatever it finds here is already out.
export const maxDuration = 60;

function isFromCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(
    digest(request.headers.get("authorization") ?? ""),
    digest(`Bearer ${secret}`),
  );
}

export async function GET(request: Request) {
  if (!isFromCron(request)) return new Response("Unauthorized", { status: 401 });

  // A preview has posts that aren't out yet, and the same list of subscribers
  if (process.env.VERCEL_ENV === "preview") {
    return Response.json({ announced: [] });
  }

  const mail = blogMail();
  if (!mail) {
    console.error("The RESEND_BLOG_* variables aren't set, so new posts can't be emailed.");
    return Response.json({ error: "Not set up" }, { status: 503 });
  }

  const due = (await getPosts()).filter((post) => isDueForAnnouncement(post.metadata));
  if (due.length === 0) return Response.json({ announced: [] });

  // Resend's own record of what was sent is what stops a post going out twice
  const sent = await mail.resend.broadcasts.list({ limit: 100 });
  if (sent.error) {
    console.error("Couldn't read past broadcasts, so nothing was sent:", sent.error);
    return Response.json({ error: "Resend didn't answer" }, { status: 502 });
  }
  const names = new Set(sent.data.data.map((broadcast) => broadcast.name));

  const announced: string[] = [];
  const failed: string[] = [];

  // Oldest first, the order they were written in
  for (const { slug, metadata } of due.reverse()) {
    const error = await announcePost(mail, slug, metadata, names);
    if (error === "already sent") continue;
    if (error) {
      console.error(`Couldn't email subscribers about ${slug}:`, error);
      failed.push(slug);
    } else {
      announced.push(slug);
    }
  }

  return Response.json({ announced, failed }, { status: failed.length > 0 ? 502 : 200 });
}
