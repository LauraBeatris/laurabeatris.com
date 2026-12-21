import type { Metadata } from "next";
import Link from "next/link";
import { BackHeader } from "@/components/back-header";
import { LanguageToggle } from "@/components/language-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SubscribeForm } from "@/components/subscribe-form";
import { getPost, getPostLanguages, getPosts } from "@/lib/blog";
import { LANGUAGES, languagePath, postPath, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/seo";

const PATH = "/subscribe";
const PAGE_LANGUAGES = Object.keys(LANGUAGES) as Language[];

const COPY: Record<Language, { title: string; description: string; latest: string }> = {
  en: {
    title: "Subscribe — Laura Beatris",
    description: "Get an email when Laura Beatris publishes a new post, and only then.",
    latest: "The last one was",
  },
  "pt-br": {
    title: "Inscreva-se — Laura Beatris",
    description: "Receba um email quando Laura Beatris publicar um post novo, e só nessa hora.",
    latest: "O último foi",
  },
};

export function subscribeMetadata(lang: Language): Metadata {
  const { title, description } = COPY[lang];

  return pageMetadata({
    title,
    description,
    path: languagePath(PATH, lang),
    locale: LANGUAGES[lang].ogLocale,
    languages: Object.fromEntries(
      PAGE_LANGUAGES.map((l) => [LANGUAGES[l].htmlLang, languagePath(PATH, l)]),
    ),
  });
}

/** The newest post, in the reader's language when it's written in it. */
async function getLatestPost(lang: Language) {
  const [latest] = await getPosts();
  if (!latest) return null;

  const languages = await getPostLanguages(latest.slug);
  return languages.includes(lang) ? getPost(latest.slug, lang) : latest;
}

/** A page to link people to when they ask how to hear about new posts. */
export async function SubscribePage({ lang }: { lang: Language }) {
  const latest = await getLatestPost(lang);

  return (
    <div className="mx-auto flex min-h-svh max-w-[640px] flex-col px-6">
      <BackHeader
        href="/blog"
        label="Blog"
        actions={<LanguageToggle path={PATH} current={lang} languages={PAGE_LANGUAGES} />}
      />
      {/* Near the middle of the screen. It's padding and not centering, so the form
          stays put when the checkbox or a message shows up under it */}
      <main lang={LANGUAGES[lang].htmlLang} className="flex-1 pb-16 pt-[max(2rem,14svh)]">
        <SubscribeForm lang={lang} isPage />
        {latest && (
          <p className="mt-12 text-pretty text-muted">
            {COPY[lang].latest}{" "}
            <Link
              href={postPath(latest.slug, latest.lang)}
              hrefLang={LANGUAGES[latest.lang].htmlLang}
              lang={LANGUAGES[latest.lang].htmlLang}
              className="text-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-accent active:decoration-accent"
            >
              {latest.metadata.title}
            </Link>
            .
          </p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
