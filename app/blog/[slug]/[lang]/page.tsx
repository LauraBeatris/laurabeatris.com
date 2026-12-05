import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostPage, postMetadata } from "@/components/post-page";
import { DEFAULT_LANGUAGE, getPostLanguages, getPosts, isLanguage } from "@/lib/blog";

type TranslatedPostPageProps = {
  params: Promise<{ slug: string; lang: string }>;
};

export const dynamicParams = false;

/** One page per translation of every post. */
export async function generateStaticParams() {
  const posts = await getPosts();
  const params = await Promise.all(
    posts.map(async ({ slug }) =>
      (await getPostLanguages(slug))
        .filter((lang) => lang !== DEFAULT_LANGUAGE)
        .map((lang) => ({ slug, lang })),
    ),
  );

  return params.flat();
}

async function resolve(params: TranslatedPostPageProps["params"]) {
  const { slug, lang } = await params;

  // English lives at /blog/<slug>, so /blog/<slug>/en isn't a page
  if (!isLanguage(lang) || lang === DEFAULT_LANGUAGE) notFound();

  return { slug, lang };
}

export async function generateMetadata({
  params,
}: TranslatedPostPageProps): Promise<Metadata> {
  const { slug, lang } = await resolve(params);

  return postMetadata(slug, lang);
}

export default async function Page({ params }: TranslatedPostPageProps) {
  const { slug, lang } = await resolve(params);

  return <PostPage slug={slug} lang={lang} />;
}
