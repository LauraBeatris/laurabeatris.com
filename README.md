<h1>
  <a href="https://laurabeatris.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme-header-dark.svg">
      <img src=".github/assets/readme-header-light.svg" alt="laurabeatris.com">
    </picture>
  </a>
</h1>

My personal portfolio, built with Next.js, React, and Tailwind CSS.

## Running locally

```bash
pnpm install
pnpm dev
```

Talks and podcasts live in `content/talks.ts`.

## Blog subscribers

The form at `/subscribe` (`/subscribe/pt-br` in Portuguese) and at the end of each
post opts people in to a topic in Resend, once they confirm from their inbox. The
email links to `/blog/subscribe`, where a button confirms.

Every day at 13:00 UTC, `/api/cron/new-posts` looks for
posts that went live and emails them to that topic, once per post. A post is
announced while its `publishedAt` is less than 30 days old, so set it to the day
the post goes out.

| Variable | What it is |
| --- | --- |
| `RESEND_BLOG_API_KEY` | A Resend key with full access, to manage contacts and send broadcasts |
| `RESEND_BLOG_SEGMENT_ID` | The segment subscribers are added to. Others can be in it: only people opted in to the topic get posts |
| `RESEND_BLOG_TOPIC_ID` | The topic subscribers are opted in to, and leave when they unsubscribe. Its default has to be opt-out |
| `CRON_SECRET` | A long random string. Vercel sends it with each cron request |

## Agent skills

Skills I wrote for coding agents live in `skills/`.

| Skill | What it does |
| --- | --- |
| [`product-emails`](skills/product-emails) | Plans, writes, and reviews onboarding, behavioral, and announcement emails |

```bash
npx skills add LauraBeatris/laurabeatris.com
```

Each skill has its own license in its folder.
