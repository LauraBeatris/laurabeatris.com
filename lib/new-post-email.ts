import { getPostLanguages, LANGUAGES, postPath, type PostMetadata } from "@/lib/blog";
import { CONTACT_EMAIL } from "@/lib/contact";
import { escapeMarkup } from "@/lib/escape";
import { SITE_URL } from "@/lib/site";
import { BLOG_SENDER, blogMail, emailButton, emailHtml } from "@/lib/subscribers";

type BlogMail = NonNullable<ReturnType<typeof blogMail>>;

const DAY = 24 * 60 * 60 * 1000;

/** The day this started. Older posts were out before anyone could subscribe. */
const FIRST_ANNOUNCED = "2026-12-21";
/** Past this a post isn't news, even if its folder was just renamed. */
const NEWS_DAYS = 30;

export function isDueForAnnouncement(post: PostMetadata, now = Date.now()) {
  return (
    // Checked here too, since local development lists drafts
    !post.draft &&
    post.publishedAt >= FIRST_ANNOUNCED &&
    now - Date.parse(post.publishedAt) < NEWS_DAYS * DAY
  );
}

/**
 * Emails one post to every subscriber, unless a broadcast with its name exists
 * already. That includes one cancelled in Resend, which stays there as a
 * draft: cancelling means it shouldn't go out, so it's never sent again here.
 */
export async function announcePost(
  { resend, segmentId, topicId }: BlogMail,
  slug: string,
  post: PostMetadata,
  names: Set<string>,
) {
  const name = `Blog: ${slug}`;
  if (names.has(name)) return "already sent";

  const url = `${SITE_URL}/blog/${slug}`;
  const translations = (await getPostLanguages(slug))
    .slice(1)
    .map((lang) => ({ name: LANGUAGES[lang].name, url: `${SITE_URL}${postPath(slug, lang)}` }));
  const why = "You're getting this because you subscribed to my blog.";

  const { error } = await resend.broadcasts.create({
    name,
    segmentId,
    topicId,
    from: BLOG_SENDER,
    replyTo: CONTACT_EMAIL,
    subject: post.title,
    previewText: post.description,
    html: emailHtml(
      "en",
      `<p style="margin:0 0 16px">I just published a new post:</p>
<h1 style="margin:0 0 8px;font-size:24px;line-height:1.3">${escapeMarkup(post.title)}</h1>
<p style="margin:0 0 24px;color:#555555">${escapeMarkup(post.description)}</p>
<p style="margin:0 0 24px">${emailButton(url, "Read the post")}</p>
${translations
  .map((t) => `<p style="margin:0 0 24px;font-size:14px">Also in <a href="${t.url}" style="color:#1a1a1a">${t.name}</a></p>`)
  .join("\n")}
<p style="margin:40px 0 0;padding-top:16px;border-top:1px solid #e3e3e3;color:#707070;font-size:13px">${why} <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#707070">Unsubscribe</a></p>`,
    ),
    text: [
      "I just published a new post:",
      `${post.title}\n${post.description}`,
      url,
      ...translations.map((t) => `Also in ${t.name}: ${t.url}`),
      `${why}\nUnsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}`,
    ].join("\n\n"),
    send: true,
  });

  return error;
}
