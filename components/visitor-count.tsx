"use client";

import { useEffect, useState } from "react";
import { LANGUAGES, type Language } from "@/lib/languages";

const LABEL: Record<Language, [one: string, many: string]> = {
  en: ["visitor", "visitors"],
  "pt-br": ["visitante", "visitantes"],
};

// One request per post per page load, however many times the effect runs
const requests = new Map<string, Promise<number | null>>();

async function readCount(response: Response) {
  const body = response.ok
    ? ((await response.json()) as { count?: unknown } | null)
    : null;

  return typeof body?.count === "number" ? body.count : null;
}

function loadCount(slug: string) {
  const known = requests.get(slug);
  if (known) return known;

  // A post is counted once per browser, in whichever language it's read. The
  // flag keeps the count this browser was given when it was.
  const flag = `visited:${slug}`;
  let last: string | null = null;
  try {
    last = localStorage.getItem(flag);
  } catch {}

  const request = (async () => {
    if (last === null && !navigator.webdriver) {
      const counted = await readCount(
        await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug }),
        }),
      );
      if (counted !== null) {
        try {
          localStorage.setItem(flag, String(counted));
        } catch {}
        return counted;
      }
    }

    // Reads are cached for a minute, so one can trail the count this browser
    // has already been shown
    const count = await readCount(await fetch(`/api/visitors/${slug}`));
    return count === null ? null : Math.max(count, Number(last) || 0);
  })().catch(() => null);

  requests.set(slug, request);
  return request;
}

/** "· 1,234 visitors", once the count arrives; nothing if it doesn't. */
export function VisitorCount({ slug, lang }: { slug: string; lang: Language }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let current = true;
    loadCount(slug).then((value) => current && setCount(value));
    return () => {
      current = false;
    };
  }, [slug]);

  if (!count) return null;

  const [one, many] = LABEL[lang];
  const number = new Intl.NumberFormat(LANGUAGES[lang].htmlLang).format(count);

  return (
    <span className="animate-fade-in">
      <span aria-hidden="true"> · </span>
      {number} {count === 1 ? one : many}
    </span>
  );
}
