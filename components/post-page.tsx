import type { Metadata } from "next";
import { BackHeader } from "@/components/back-header";
import { LanguageToggle } from "@/components/language-toggle";
import {
  formatPostDate,
  getPost,
  getPostLanguages,
  LANGUAGES,
  postPath,
  type Language,
} from "@/lib/blog";
import { jsonLdScript, pageMetadata, personJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/** A post's title, description and share card, in one of its languages. */
export async function postMetadata(slug: string, lang: Language): Promise<Metadata> {
  const { metadata: post } = await getPost(slug, lang);
  const languages = await getPostLanguages(slug);

  return pageMetadata({
    title: `${post.title} — Laura Beatris`,
    description: post.description,
    path: postPath(slug, lang),
    card: slug,
    locale: LANGUAGES[lang].ogLocale,
    ...(languages.length > 1 && {
      languages: Object.fromEntries(
        languages.map((l) => [LANGUAGES[l].htmlLang, postPath(slug, l)]),
      ),
    }),
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt,
      authors: [SITE_URL],
    },
  });
}

/** A post, in one of its languages, with a toggle when it has more than one. */
export async function PostPage({ slug, lang }: { slug: string; lang: Language }) {
  const { Content, metadata: post } = await getPost(slug, lang);
  const languages = await getPostLanguages(slug);
  const url = `${SITE_URL}${postPath(slug, lang)}`;
  const jsonLd = {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    inLanguage: LANGUAGES[lang].htmlLang,
    url,
    mainEntityOfPage: url,
    image: `${SITE_URL}/blog/${slug}/opengraph-image`,
    author: personJsonLd,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <BackHeader href="/blog" label="Blog" />

      <main className="flex-1 pb-16 pt-8">
        <article lang={LANGUAGES[lang].htmlLang}>
          <header className="mb-12">
            <h1 className="title-depth text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
              <span>{post.title}</span>
            </h1>
            <div className="mt-4 flex items-center justify-between gap-4">
              <time
                dateTime={post.publishedAt}
                className="block font-mono text-sm text-muted"
              >
                {formatPostDate(post.publishedAt, lang)}
              </time>
              {languages.length > 1 ? (
                <LanguageToggle slug={slug} current={lang} languages={languages} />
              ) : null}
            </div>
            <p className="mt-4 text-pretty text-xl leading-relaxed text-muted">
              {post.description}
            </p>
          </header>

          <Content />
        </article>
      </main>
    </>
  );
}
