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

/** Where a page lives in a given language, from its path in English. */
export function languagePath(path: string, lang: Language) {
  return lang === DEFAULT_LANGUAGE ? path : `${path}/${lang}`;
}

/** Where a post lives in a given language. */
export function postPath(slug: string, lang: Language) {
  return languagePath(`/blog/${slug}`, lang);
}
