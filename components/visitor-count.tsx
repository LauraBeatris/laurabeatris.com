"use client";

import { useEffect, useState } from "react";
import { LANGUAGES, type Language } from "@/lib/languages";

const LABEL: Record<Language, [one: string, many: string]> = {
  en: ["visitor", "visitors"],
  "pt-br": ["visitante", "visitantes"],
};

// One request per post per page load, however many times the effect runs
const requests = new Map<string, Promise<number | null>>();

function loadCount(slug: string) {
  const known = requests.get(slug);
  if (known) return known;

  // A post is counted once per browser, in whichever language it's read
  const flag = `visited:${slug}`;
  let seen = false;
  try {
    seen = localStorage.getItem(flag) !== null;
  } catch {}

  const request = (
    seen || navigator.webdriver
      ? fetch(`/api/visitors?slug=${encodeURIComponent(slug)}`)
      : fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug }),
        })
  )
    .then((response) => (response.ok ? response.json() : null))
    .then((body: { count?: unknown } | null) => {
      const count = typeof body?.count === "number" ? body.count : null;
      if (count !== null && !seen) {
        try {
          localStorage.setItem(flag, "1");
        } catch {}
      }
      return count;
    })
    .catch(() => null);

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
