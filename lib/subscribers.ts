import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import { isEmailAddress, MAX_EMAIL_LENGTH } from "@/lib/contact";
import { isLanguage, type Language } from "@/lib/languages";
import { SITE_URL } from "@/lib/site";

/**
 * The people who asked to hear about new posts. They live in Resend, and
 * there's no list of them anywhere else.
 *
 * The topic is what makes someone a subscriber. Broadcasts have to name a
 * segment too, but the blog shares its one with older contacts who never asked
 * for posts. They're opted out of the topic by default, so every blog
 * broadcast has to carry it. Leaving the topic doesn't leave anything else.
 */
export const BLOG_SENDER = "Laura Beatris <blog@laurabeatris.com>";

const HOUR = 60 * 60 * 1000;
/** A confirmation link works for at least two days. */
const LINK_HOURS = 49;

/**
 * Null until the three variables are set. The key has to have full access,
 * since one that can only send isn't allowed to touch contacts. It's separate
 * from RESEND_API_KEY so the contact form keeps the narrower one.
 */
export function blogMail() {
  const apiKey = process.env.RESEND_BLOG_API_KEY;
  const segmentId = process.env.RESEND_BLOG_SEGMENT_ID;
  const topicId = process.env.RESEND_BLOG_TOPIC_ID;

  if (!apiKey || !segmentId || !topicId) return null;
  return { resend: new Resend(apiKey), apiKey, segmentId, topicId };
}

type BlogMail = NonNullable<ReturnType<typeof blogMail>>;

/**
 * Lowercased, or null when it isn't an address we'd write to. Resend's API
 * takes the address as part of a URL, so the characters that mean something
 * there are turned away too.
 */
export function readAddress(value: unknown) {
  if (typeof value !== "string" || value.length > MAX_EMAIL_LENGTH) return null;

  const email = value.trim().toLowerCase();
  return isEmailAddress(email) && !/[/?#%]/.test(email) ? email : null;
}

function sign(payload: string, apiKey: string) {
  return createHmac("sha256", apiKey).update(`blog-subscribe:${payload}`).digest();
}

/**
 * Proof that whoever holds it can read that inbox. It's signed instead of
 * stored, so nobody is saved anywhere until they confirm.
 */
export function createToken(email: string, apiKey: string, now = Date.now()) {
  // Counted in whole hours, so asking twice in a row makes the same token
  const expiresAt = (Math.floor(now / HOUR) + LINK_HOURS) * HOUR;
  const payload = Buffer.from(JSON.stringify([email, expiresAt])).toString("base64url");

  return `${payload}.${sign(payload, apiKey).toString("base64url")}`;
}

/** The address a token was made for, or null when it's forged or too old. */
export function readToken(token: string, apiKey: string, now = Date.now()) {
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length > 0) return null;

  const expected = sign(payload, apiKey);
  const given = Buffer.from(signature, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

  const [email, expiresAt] = JSON.parse(
    Buffer.from(payload, "base64url").toString(),
  ) as [string, number];

  return now < expiresAt ? email : null;
}

const CONFIRMATION: Record<
  Language,
  { subject: string; intro: string; action: string; ignore: string }
> = {
  en: {
    subject: "Confirm your subscription to my blog",
    intro:
      "Someone, hopefully you, asked to get an email when I publish a new post on laurabeatris.com. Confirm and you're on the list.",
    action: "Confirm subscription",
    ignore: "If it wasn't you, ignore this email and you won't hear from me again.",
  },
  "pt-br": {
    subject: "Confirme sua inscrição no meu blog",
    intro:
      "Alguém, espero que você, pediu para receber um email quando eu publicar um post novo no laurabeatris.com. É só confirmar para entrar na lista.",
    action: "Confirmar inscrição",
    ignore: "Se não foi você, ignore este email e eu não escrevo mais.",
  },
};

/** Sends the link that proves the address belongs to whoever typed it. */
export async function sendConfirmation(
  { resend, apiKey }: BlogMail,
  email: string,
  lang: Language,
) {
  const copy = CONFIRMATION[lang];
  const token = createToken(email, apiKey);
  // After the #, so the address never reaches a server log or analytics
  const url = `${SITE_URL}/blog/subscribe#${lang}.${token}`;
  const inbox = createHash("sha256").update(email).digest("hex");

  return resend.emails.send(
    {
      from: BLOG_SENDER,
      to: email,
      subject: copy.subject,
      html: emailHtml(
        lang,
        `<p style="margin:0 0 24px">${copy.intro}</p>
<p style="margin:0 0 24px">${emailButton(url, copy.action)}</p>
<p style="margin:0;color:#707070;font-size:14px">${copy.ignore}</p>`,
      ),
      text: `${copy.intro}\n\n${copy.action}: ${url}\n\n${copy.ignore}\n`,
    },
    // Resend remembers this across every instance of the function, so an
    // address gets one of these an hour however many times it's typed in
    { idempotencyKey: `blog-confirm/${lang}/${inbox}/${Math.floor(Date.now() / HOUR)}` },
  );
}

/** Puts an address on the list. Doing it twice changes nothing. */
export async function addSubscriber(
  { resend, segmentId, topicId }: BlogMail,
  email: string,
) {
  const topics = [{ id: topicId, subscription: "opt_in" as const }];
  const known = await resend.contacts.get({ email });

  if (known.error) {
    if (known.error.statusCode !== 404) return known.error;

    const created = await resend.contacts.create({
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
      topics,
    });
    return created.error;
  }

  const contactId = known.data.id;
  const segments = await resend.contacts.segments.list({ contactId, limit: 100 });
  if (segments.error) return segments.error;

  if (known.data.unsubscribed) {
    // They had left every list on the account. Lifting that for the blog
    // mustn't bring back emails from the other projects they left
    for (const segment of segments.data.data) {
      if (segment.id === segmentId) continue;
      const removed = await resend.contacts.segments.remove({
        contactId,
        segmentId: segment.id,
      });
      if (removed.error) return removed.error;
    }

    const updated = await resend.contacts.update({ id: contactId, unsubscribed: false });
    if (updated.error) return updated.error;
  }

  const optedIn = await resend.contacts.topics.update({ id: contactId, topics });
  if (optedIn.error) return optedIn.error;

  if (segments.data.data.some((segment) => segment.id === segmentId)) return null;
  const added = await resend.contacts.segments.add({ contactId, segmentId });
  return added.error;
}

/** The plain sheet every blog email is written on. */
export function emailHtml(lang: string, body: string) {
  return `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:32px 24px;background:#ffffff;color:#1a1a1a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6">
<div style="max-width:520px;margin:0 auto">
${body}
</div>
</body>
</html>`;
}

export function emailButton(url: string, label: string) {
  return `<a href="${url}" style="display:inline-block;padding:10px 20px;border-radius:999px;background:#1a1a1a;color:#ffffff;font-size:15px;font-weight:500;text-decoration:none">${label}</a>`;
}

export function readLanguage(value: unknown): Language {
  return typeof value === "string" && isLanguage(value) ? value : "en";
}
