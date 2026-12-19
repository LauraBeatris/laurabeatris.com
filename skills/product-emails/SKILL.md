---
name: product-emails
description: Use when deciding which emails a product should send its users, or when planning, writing, or reviewing onboarding and activation sequences, behavioral or usage-triggered emails (limits, spikes, misuse), or feature launch and beta announcements.
license: MIT
metadata:
  author: Laura Beatris
  version: "1.0.0"
  homepage: https://laurabeatris.com
  source: https://github.com/LauraBeatris/laurabeatris.com/tree/master/skills/product-emails
---

# Product Emails

Product emails are part of the product's interface. Each one exists to cause a **target action**: one thing the user does in the product after reading it. An email with no target action doesn't get sent. Notices the user must have are the exception: there, the action may be "nothing, unless you want to change something".

If you're asked for an email that fails this test, say why, offer the in-product version, and draft an alternative with a real target action.

| Type | Job | Reference |
|------|-----|-----------|
| Onboarding | Move a new user to activation, then to the next habit | [onboarding.md](references/onboarding.md) |
| Behavioral | Step in before a user hits a bad outcome | [behavioral.md](references/behavioral.md) |
| Announcement | Tell the people affected that something changed | [announcements.md](references/announcements.md) |

Asked for one email or one type? Read that reference, then do every step below for that type only. Asked what to send in general? Cover all three, in table order.

## 1. Read the product

Look in the codebase, analytics, and existing templates for:

- the signup path, and the **activation event**: the first moment a user gets what they came for
- actions that go with retention or payment
- limits, quotas, billing thresholds, and common failure states
- every email already sent, with its trigger
- the events already tracked, and how fresh that data is where emails are triggered

Done when you can point to a source for each item, or have listed it as unknown. Ask the user about an unknown activation event, and carry on with a labeled assumption while you wait. Label every other guess the same way.

With no codebase to read, work from what the user told you, and stop after step 3 with a short note on how to test and measure.

## 2. Write the plan

One row per email:

| Email | Type | To | Trigger | Guard | Target action | Topic | Limit |
|-------|------|----|---------|-------|---------------|-------|-------|
| Install reminder | Onboarding | The user who signed up | 1 hour after `user.signed_up` | No `sdk.installed` | Install the SDK | Onboarding | Once per user |

- **To**: the person who can do the target action, which is often an admin or an owner.
- **Trigger**: a tracked event plus any delay, or `manual` or a schedule for announcements. Mark events that need instrumenting as `new`.
- **Guard**: the condition checked at the moment of sending, against current data. The usual guard is "hasn't done the target action yet". Checking only when the sequence starts sends install reminders to people who installed an hour ago.
- **Topic**: the subscription list the user can leave without leaving the others. Write `None (essential)` for essential emails.
- **Limit**: how often one person can get this email.

Then set the rules that apply across rows:

- **Essential emails**: the ones a user would be harmed by missing. Receipts, security notices, an upcoming charge, price increase, or cutoff, and the product failing to do its job for them, such as a broken integration. They skip the cap, the topics, and the onboarding hold. Keep promotion out of them.
- **Frequency cap**: one non-essential email per person every 2 days is a good default, counted across every type.
- **Priority**: which email wins when two are due inside the cap. The loser is dropped or re-checked against its guard later, never queued blindly.
- **Onboarding comes first**: hold non-essential behavioral emails until the user activates or the sequence ends.

Done when every row has every cell filled and no two rows can reach the same person inside the cap without a stated winner.

Start small. One install or first-step reminder that is live beats a ten-email sequence that isn't. Mark which rows ship first.

## 3. Write the copy

For each email, in this order:

1. **Subject**: what happened or what changed, in the reader's terms.
2. **First line**: the reason this person got this email now.
3. **Detail**: the data that makes it theirs, such as which project, how much, or since when.
4. **One call to action**: the target action, linked to the exact screen where it happens.

Use the product's own voice, taken from its UI and existing emails. Teach the reader how to do the thing. Personalize with facts from their account; a first name is fine, and invented familiarity ("I noticed you've been busy!") is not.

Done when the email would make no sense sent to someone who didn't match its trigger.

## 4. Build it

Use the project's existing email provider and event pipeline. Build from one shared template so every email looks like the same product.

- Sending with Resend: use the `resend` skill if it's installed. Sequences are automations, announcements are broadcasts, and subscription lists are topics.
- Consent, unsubscribe, and transactional or marketing classification: settle these before anything goes live, with the `email-best-practices` skill if it's installed. Most emails planned here count as marketing.

Both skills come from [resend/resend-skills](https://github.com/resend/resend-skills).

Leave sends disabled, and send only to test addresses, until the user approves going live.

Done when you have tested each email against a user who should get it, a user whose guard should block it, and a user who trips the trigger twice.

## 5. Judge the result

Measure the share of recipients who did the target action within a set window, against similar users who didn't get the email. For essential emails, compare with the period before launch instead, because nobody should be denied a warning for a test. Treat opens and clicks as rough signals: privacy proxies and security scanners inflate both. Drop any email that doesn't move its action.

---

Based on [Every product needs email](https://newsletter.posthog.com/p/every-product-needs-email) by Ian Vanagas at PostHog. This skill is an independent adaptation and isn't affiliated with PostHog.
