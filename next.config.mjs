import createMDX from "@next/mdx";
import { withBotId } from "botid/next/config";
import { COMPANY_PATH, COMPANY_SUBDOMAIN } from "./lib/company.ts";
import { SITE_HOST, SITE_URL } from "./lib/site.ts";

// The company page's address. Also answers on <subdomain>.localhost, to see it
// the way visitors will without leaving this machine
const onCompanyHost = [
  {
    type: "host",
    value: `${COMPANY_SUBDOMAIN}\\.(?:${SITE_HOST.replaceAll(".", "\\.")}|localhost)`,
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // Nothing on the site uses next/image. Left open, its optimizer is a public
  // endpoint anyone can call to have images resized at my expense, so no path
  // or host is allowed through it.
  images: { unoptimized: true, localPatterns: [], remotePatterns: [] },
  // This route lists the posts folder when it's called, not while building, so
  // the folder has to be deployed next to it
  outputFileTracingIncludes: {
    "/api/cron/new-posts": ["./content/blog/**/*.mdx"],
  },
  async rewrites() {
    return {
      // Before the app's own pages, or "/" would be the personal home page
      beforeFiles: [
        { source: "/", has: onCompanyHost, destination: COMPANY_PATH },
      ],
    };
  },
  // Addresses that used to be pages. Google still asks for them and reports
  // each 404, so send each to the closest page there is now.
  async redirects() {
    return [
      // Personal pages stay on the personal address
      {
        source: "/:page(blog|projects|skills|talks|ask|subscribe)/:rest*",
        has: onCompanyHost,
        destination: `${SITE_URL}/:page/:rest*`,
        permanent: true,
      },
      // The site before 2024: an about page and a learning journal
      { source: "/about", destination: "/", permanent: true },
      { source: "/learning-journal", destination: "/blog", permanent: true },
      {
        source: "/learning-journal/:entry*",
        destination: "/blog",
        permanent: true,
      },
      // A post that was up for a day in November 2026
      {
        source: "/blog/writing-posts-in-mdx",
        destination: "/blog",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Each file's name ends in a hash of its contents, so a browser that
        // has one never needs to ask for it again
        source: "/blog-videos/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000",
          },
        ],
      },
    ];
  },
};

const withMDX = createMDX();

// BotID serves its browser check from this site's own address
export default withBotId(withMDX(nextConfig));
