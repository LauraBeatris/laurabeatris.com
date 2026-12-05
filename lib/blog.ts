import { readdir } from "node:fs/promises";
import path from "node:path";
import type { MDXContent } from "mdx/types";

export type PostMetadata = {
  title: string;
  description: string;
  /** ISO date, e.g. "2026-11-08". */
  publishedAt: string;
  /** Drafts appear in `next dev` and Vercel previews, but not in production. */
  draft?: boolean;
};

type PostModule = {
  default: MDXContent;
  metadata: PostMetadata;
};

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

const POSTS_DIRECTORY = path.join(process.cwd(), "content/blog");

const showDrafts =
  process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";

export async function getPost(slug: string, lang: Language = DEFAULT_LANGUAGE) {
  const post = (
    lang === DEFAULT_LANGUAGE
      ? await import(`@/content/blog/${slug}/post.mdx`)
      : await import(`@/content/blog/${slug}/post.${lang}.mdx`)
  ) as PostModule;

  return { slug, lang, Content: post.default, metadata: post.metadata };
}

/** Every language a post is written in, English first. */
export async function getPostLanguages(slug: string): Promise<Language[]> {
  const files = await readdir(path.join(POSTS_DIRECTORY, slug));
  const translations = files
    .map((file) => /^post\.(.+)\.mdx$/.exec(file)?.[1])
    .filter((lang): lang is Language => lang !== undefined && isLanguage(lang));

  return [DEFAULT_LANGUAGE, ...translations];
}

export async function getPosts() {
  const entries = await readdir(POSTS_DIRECTORY, { withFileTypes: true });
  const posts = await Promise.all(
    entries.filter((entry) => entry.isDirectory()).map((entry) => getPost(entry.name)),
  );

  return posts
    .filter((post) => showDrafts || !post.metadata.draft)
    .sort((a, b) => b.metadata.publishedAt.localeCompare(a.metadata.publishedAt));
}

export function formatPostDate(publishedAt: string, lang: Language = DEFAULT_LANGUAGE) {
  return new Intl.DateTimeFormat(LANGUAGES[lang].htmlLang, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(publishedAt));
}
