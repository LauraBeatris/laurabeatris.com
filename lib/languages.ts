/**
 * The languages a post can be written in. English is `post.mdx` at
 * /blog/<slug>; any other is `post.<lang>.mdx` next to it, at /blog/<slug>/<lang>.
 */
export const LANGUAGES = {
  en: { label: "EN", name: "English", htmlLang: "en-US", ogLocale: "en_US" },
  "pt-br": { label: "PT-BR", name: "Português", htmlLang: "pt-BR", ogLocale: "pt_BR" },
} as const;

export type Language = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: Language = "en";

export function isLanguage(value: string): value is Language {
  return Object.hasOwn(LANGUAGES, value);
}

/** Where a post lives in a given language. */
export function postPath(slug: string, lang: Language) {
  return lang === DEFAULT_LANGUAGE ? `/blog/${slug}` : `/blog/${slug}/${lang}`;
}
