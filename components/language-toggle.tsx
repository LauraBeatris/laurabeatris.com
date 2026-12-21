"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { LANGUAGES, languagePath, type Language } from "@/lib/languages";

/** How long the thumb takes to slide before the other language loads. */
const SLIDE_MS = 200;

/**
 * Switches a page between its two languages. It looks like a toggle (a thumb
 * slides under the language you're reading) but each side is a real link, so
 * every version has its own URL to share and for search engines to find.
 *
 * Each language is a different page, so the toggle remounts on arrival. To
 * still see the slide, the thumb moves first and the page changes once it lands.
 */
export function LanguageToggle({
  path,
  current,
  languages,
}: {
  /** The page in English, e.g. "/blog/post". */
  path: string;
  current: Language;
  languages: Language[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState(current);
  const index = Math.max(languages.indexOf(selected), 0);

  function choose(event: MouseEvent<HTMLAnchorElement>, lang: Language) {
    // Let the browser handle new-tab clicks
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (lang === selected) return;

    setSelected(lang);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => router.push(languagePath(path, lang), { scroll: false }),
      reduceMotion ? 0 : SLIDE_MS,
    );
  }

  return (
    <nav
      aria-label="Language"
      className="relative grid rounded-full border border-border p-0.5 font-mono text-xs"
      style={{ gridTemplateColumns: `repeat(${languages.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0.5 rounded-full bg-foreground/[0.08] shadow-[inset_0_0_0_1px_hsl(var(--foreground)/0.06)] transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
        style={{
          width: `calc((100% - 0.25rem) / ${languages.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {languages.map((lang) => {
        const isSelected = lang === selected;

        return (
          <Link
            key={lang}
            href={languagePath(path, lang)}
            hrefLang={LANGUAGES[lang].htmlLang}
            aria-current={lang === current ? "page" : undefined}
            aria-label={LANGUAGES[lang].name}
            onClick={(event) => choose(event, lang)}
            className={`relative z-10 inline-flex h-7 min-w-12 items-center justify-center rounded-full px-2.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isSelected ? "text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            {LANGUAGES[lang].label}
          </Link>
        );
      })}
    </nav>
  );
}
