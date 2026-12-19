---
name: product-emails
description: Lifecycle emails for a product's users. Use when planning which emails to send, or writing or reviewing onboarding sequences, usage-triggered alerts and nudges, or launch, beta, and price-change announcements.
license: MIT
metadata:
  author: Laura Beatris
  version: "1.0.0"
  homepage: https://laurabeatris.com
  source: https://github.com/LauraBeatris/laurabeatris.com/tree/master/skills/product-emails
---

# Product Emails

Every email earns its send with a **target action**: one thing the reader does in the product because of it. **Essential** emails go out even when there's nothing to do. Those are the ones a user would be harmed by missing: receipts, security notices, an upcoming charge, price increase, or cutoff, and the product failing at its job for them, such as a broken integration.

| Type | Job | Read before planning or writing one |
|------|-----|-------------------------------------|
| Onboarding | Move a new user to activation, then to the next habit | [onboarding.md](references/onboarding.md) |
| Behavioral | Step in before a user hits a bad outcome | [behavioral.md](references/behavioral.md) |
| Announcement | Tell the people affected what changed | [announcements.md](references/announcements.md) |

Pick the path that matches the request:

- **Plan what to send**: all three types, every step. Write copy for the rows that ship first. With no change to announce yet, give the tier table from announcements.md in place of announcement rows.
- **Write one email**: its type only, every step. If it has no target action, say so, put the message in the product instead, and draft an alternative that earns its send.
- **Review existing emails**: step 1, then fill in the step 2 table from what is live, one row per email, plus a row for each essential email that is missing. Report each cell that is empty or wrong, each cross-row rule that is broken, and each copy rule from step 3 that fails, worst harm to the user first. Done when every row has a verdict (keep, fix, drop, or add) and each fix or add has its corrected row and copy.

With no codebase to read, work from what the user told you and finish at step 3, adding a short note on testing and measuring.

## 1. Read the product

Find, in the codebase, analytics, and existing templates:

- the signup path and the **activation event**: the first moment a user gets what they came for
- actions that go with retention or payment
- limits, quotas, billing thresholds, and common failure states
- every email already sent, with its trigger
- the events already tracked, and how long each takes to reach the email tool

Done when each item has a source or is listed as unknown. Ask the user about an unknown activation event, and carry on with a labeled assumption. Label every other guess the same way.

## 2. Write the plan

One row per email:

| Email | Type | To | Trigger | Guard | Target action | Topic | Limit |
|-------|------|----|---------|-------|---------------|-------|-------|
| Install reminder | Onboarding | The user who signed up | 1 hour after `user.signed_up` | No `sdk.installed` | Install the SDK | Onboarding | Once per user |

- **To**: the person able to do the target action, often an admin or owner.
- **Trigger**: a tracked event plus any delay, or `manual` or a schedule for announcements. Mark events that need instrumenting as `new`.
- **Guard**: the condition checked at the moment of sending, against live data. Usually "hasn't done the target action yet". Where data arrives by periodic sync, query the product database when sending, or make the delay longer than the worst sync lag.
- **Topic**: a subscription list the user can leave while keeping the others, such as onboarding, product announcements, or newsletter. `None (essential)` for essential emails.
- **Limit**: how often one person can get this email.

Then set the rules across rows:

- **Frequency cap**: one email per person every 2 days by default, counted across all types.
- **Priority**: which email wins when two are due inside the cap. The other is dropped, or waits and has its guard checked again.
- **Onboarding hold**: behavioral emails wait until the user activates or the sequence ends.
- **Essential emails bypass the cap, the topics, and the hold**, and carry only the notice and the way to fix the problem.

Mark the one to three rows that ship first: the smallest set that helps users stuck before activation or about to be harmed.

Done when every cell is filled, every possible collision inside the cap has a stated winner, and the first rows to ship are marked.

## 3. Write the copy

Each email, in this order:

1. **Subject**: what happened or changed, in the reader's terms.
2. **First line**: why this person got this email now.
3. **Detail**: facts from their account, such as which project, how much, and since when.
4. **One call to action**: the target action, linked to the exact screen where it happens.

Write in the product's own voice, taken from its UI and existing emails. Teach the reader how to do the thing. Get personal through account facts; a first name is the limit of familiarity.

Done when each email would make no sense to someone who didn't match its trigger.

## 4. Build it

Build every email from one shared template.

- **Consent, unsubscribe, and transactional or marketing classification**: settle these first, with the `email-best-practices` skill if it's installed. Most emails planned here count as marketing.
- **Sending with Resend**: use the `resend` skill if it's installed. Sequences are automations, announcements are broadcasts, and subscription lists are topics.

Both skills come from [resend/resend-skills](https://github.com/resend/resend-skills).

Keep sends disabled, with test addresses only, until the user approves going live.

Done when each email has been tested against a user who should get it, a user its guard should block, and a user who trips the trigger twice.

## 5. Set up the measurement

For each email, name the metric (the share of recipients who did the target action), the window, and the comparison: a holdout group, or the period before launch for essential emails, since everyone must get those. Opens and clicks are rough signals, inflated by privacy proxies and security scanners.

Done when each email has all three and a date to decide whether to keep, change, or drop it.

---

Adapted from [Every product needs email](https://newsletter.posthog.com/p/every-product-needs-email) by Ian Vanagas at PostHog. Not affiliated with PostHog.
