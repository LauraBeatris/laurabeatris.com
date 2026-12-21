import type { Metadata } from "next";
import { BackHeader } from "@/components/back-header";
import { LanguageToggle } from "@/components/language-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SubscribeForm } from "@/components/subscribe-form";
import { LANGUAGES, languagePath, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/seo";

const PATH = "/subscribe";
const PAGE_LANGUAGES = Object.keys(LANGUAGES) as Language[];

const COPY: Record<Language, { title: string; description: string }> = {
  en: {
    title: "Subscribe — Laura Beatris",
    description: "Get an email when Laura Beatris publishes a new post, and only then.",
  },
  "pt-br": {
    title: "Inscreva-se — Laura Beatris",
    description: "Receba um email quando Laura Beatris publicar um post novo, e só nessa hora.",
  },
};

export function subscribeMetadata(lang: Language): Metadata {
  return pageMetadata({
    ...COPY[lang],
    path: languagePath(PATH, lang),
    locale: LANGUAGES[lang].ogLocale,
    languages: Object.fromEntries(
      PAGE_LANGUAGES.map((l) => [LANGUAGES[l].htmlLang, languagePath(PATH, l)]),
    ),
  });
}

/** A page to link people to when they ask how to hear about new posts. */
export function SubscribePage({ lang }: { lang: Language }) {
  return (
    <div className="mx-auto flex min-h-svh max-w-[640px] flex-col px-6">
      <BackHeader
        href="/blog"
        label="Blog"
        actions={<LanguageToggle path={PATH} current={lang} languages={PAGE_LANGUAGES} />}
      />
      <main lang={LANGUAGES[lang].htmlLang} className="flex-1 pb-16 pt-8">
        <SubscribeForm lang={lang} isPage />
      </main>
      <SiteFooter />
    </div>
  );
}
