import Link from "next/link";
import { LANGUAGES, postPath, type Language } from "@/lib/blog";

/**
 * Switches a post between the languages it's written in. Each language is its
 * own page, so this is a pair of links: the reader's choice is shareable and
 * every version can be found by search engines.
 */
export function LanguageToggle({
  slug,
  current,
  languages,
}: {
  slug: string;
  current: Language;
  languages: Language[];
}) {
  return (
    <nav
      aria-label="Language"
      className="inline-flex rounded-full border border-border p-0.5 font-mono text-xs"
    >
      {languages.map((lang) => {
        const isCurrent = lang === current;

        return (
          <Link
            key={lang}
            href={postPath(slug, lang)}
            hrefLang={LANGUAGES[lang].htmlLang}
            lang={LANGUAGES[lang].htmlLang}
            aria-current={isCurrent ? "page" : undefined}
            aria-label={LANGUAGES[lang].name}
            scroll={false}
            className={`rounded-full px-2.5 py-1 transition-colors duration-[160ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isCurrent
                ? "bg-foreground/[0.08] text-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {LANGUAGES[lang].label}
          </Link>
        );
      })}
    </nav>
  );
}
