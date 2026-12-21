import type { Metadata } from "next";
import { BackHeader } from "@/components/back-header";
import { LanguageToggle } from "@/components/language-toggle";
import { SubscribeForm } from "@/components/subscribe-form";
import { VisitorCount } from "@/components/visitor-count";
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
      <BackHeader
        href="/blog"
        label="Blog"
        actions={
          languages.length > 1 ? (
            <LanguageToggle path={`/blog/${slug}`} current={lang} languages={languages} />
          ) : null
        }
      />

      <main className="flex-1 pb-16 pt-8">
        <article lang={LANGUAGES[lang].htmlLang}>
          <header className="mb-12">
            <h1 className="title-depth text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
              <span>{post.title}</span>
            </h1>
            <p className="mt-4 font-mono text-sm text-muted">
              <time dateTime={post.publishedAt}>
                {formatPostDate(post.publishedAt, lang)}
              </time>
              <VisitorCount slug={slug} lang={lang} />
            </p>
            <p className="mt-4 text-pretty text-xl leading-relaxed text-muted">
              {post.description}
            </p>
          </header>

          <Content />
        </article>

        <SubscribeForm lang={lang} className="mt-16" />
      </main>
    </>
  );
}
