import type { Metadata } from "next";
import { Signature } from "@/components/signature";
import { ThemeToggle } from "@/components/theme-toggle";
import { companyProducts } from "@/content/company";
import {
  COMPANY_CNPJ,
  COMPANY_DESCRIPTION,
  COMPANY_LEGAL_NAME,
  COMPANY_NAME,
  COMPANY_URL,
} from "@/lib/company";
import { CONTACT_EMAIL } from "@/lib/contact";
import { jsonLdScript } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const title = `${COMPANY_NAME} — ${COMPANY_LEGAL_NAME}`;

// Not pageMetadata: that describes a page of the personal site, with its feed,
// its author and the share video with my name on it
export const metadata: Metadata = {
  metadataBase: new URL(COMPANY_URL),
  title,
  description: COMPANY_DESCRIPTION,
  applicationName: COMPANY_NAME,
  authors: [{ name: COMPANY_LEGAL_NAME, url: COMPANY_URL }],
  creator: COMPANY_LEGAL_NAME,
  alternates: { canonical: "/" },
  // The share card comes from opengraph-image.tsx, next to this file
  openGraph: {
    title,
    description: COMPANY_DESCRIPTION,
    url: "/",
    siteName: COMPANY_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: COMPANY_DESCRIPTION,
  },
};

const jsonLd = {
  "@type": "Organization",
  "@id": `${COMPANY_URL}/#organization`,
  name: COMPANY_NAME,
  legalName: COMPANY_LEGAL_NAME,
  taxID: COMPANY_CNPJ,
  description: COMPANY_DESCRIPTION,
  url: COMPANY_URL,
  email: CONTACT_EMAIL,
  foundingDate: "2022-10",
  address: { "@type": "PostalAddress", addressCountry: "BR" },
  founder: {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Laura Beatris Serafim",
    url: SITE_URL,
  },
};

const link =
  "underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-accent active:decoration-accent";

export default function CompanyPage() {
  return (
    <div className="mx-auto flex min-h-svh max-w-[960px] flex-col px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <header className="flex items-center justify-between gap-4 py-8">
        <span className="font-mono text-sm text-muted">{COMPANY_LEGAL_NAME}</span>
        <ThemeToggle />
      </header>

      <main className="flex-1">
        <section className="py-16 sm:py-24">
          <h1 className="title-depth text-pretty text-4xl font-semibold tracking-tight sm:text-6xl">
            <span>{COMPANY_NAME}</span>
          </h1>
          <p className="mt-5 max-w-[30ch] text-pretty text-xl leading-relaxed text-muted sm:text-2xl sm:leading-relaxed">
            {COMPANY_DESCRIPTION}
          </p>
        </section>

        <section aria-labelledby="products">
          <h2 id="products" className="font-mono text-sm">
            Products
          </h2>
          <ul className="mt-5">
            {companyProducts.map((product) => (
              <li key={product.url} className="border-t border-border">
                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid gap-6 py-8 sm:grid-cols-2 sm:items-center sm:gap-12 sm:py-10"
                >
                  {/* .sheet takes its corners from its parent */}
                  <span className="rounded-lg">
                    <span className="sheet aspect-[1200/630]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.preview} alt="" decoding="async" />
                    </span>
                  </span>
                  <span>
                    <span className="block font-mono text-sm text-muted">
                      {product.kind}
                    </span>
                    <span className="mt-2 inline-block text-2xl font-semibold tracking-tight underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-accent group-active:decoration-accent">
                      {product.name}
                    </span>
                    <span className="mt-2 block text-pretty text-lg leading-relaxed text-muted">
                      {product.description}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="company"
          className="border-t border-border py-12 sm:grid sm:grid-cols-2 sm:gap-12 sm:py-16"
        >
          <div>
            <h2 id="company" className="font-mono text-sm">
              Company
            </h2>
            <Signature className="mt-8 w-[7.5rem]" />
          </div>
          <dl className="mt-10 space-y-6 text-lg sm:mt-0">
            <Fact term="Legal name">{COMPANY_LEGAL_NAME}</Fact>
            <Fact term="Founder">
              <a href={SITE_URL} className={link}>
                Laura Beatris Serafim
              </a>
            </Fact>
            <Fact term="Founded">October 2022, in Brazil</Fact>
            <Fact term="Contact">
              <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                {CONTACT_EMAIL}
              </a>
            </Fact>
          </dl>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <p className="text-pretty font-mono text-sm text-muted">
          {`${COMPANY_LEGAL_NAME} · CNPJ ${COMPANY_CNPJ}`}
        </p>
      </footer>
    </div>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-sm text-muted">{term}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
