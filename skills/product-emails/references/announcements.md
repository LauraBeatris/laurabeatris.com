# Announcement Emails

An announcement tells the people affected by a change what it means for them. Most changes don't need one.

## Decide if it gets an email

| Tier | Change | Where it goes |
|------|--------|---------------|
| 1 | New product | Its own email, with separate versions by audience if that makes each more useful |
| 2 | Major change: most users will notice, or affected users must act | Its own email to the users affected |
| 3 | Medium change: some users would change how they work if they knew | An item in the next changelog email |
| 4 | Minor change: users will find it when they need it | A changelog entry only |

When unsure between two tiers, choose the less prominent one. With no changelog email, use an in-product message for tier 3. Every announcement uses up some of the reader's willingness to open the next.

If the team has no written tiers, propose this table with two or three of their recent launches placed in it.

## Choose the audience

Start with the smallest group that cares: beta users, people who asked for the feature, people who use the thing it replaces. A narrow audience lets the email be specific. PostHog reported a 2.3% clickthrough for an announcement to a product's beta users, against 1.2% for a general one sent around the same time.

Name the segment as a query ("used imports in the last 30 days"), not a description ("power users").

## Alpha and beta invites

A short, plain email from the person who built it, to a small group:

- what it does
- how to start
- what doesn't work yet
- a direct request for feedback, with replies going to the builder

## Launch and change emails

Answer the two questions the reader has first: what changed, and what it means for them, including price. Put one in the subject and the other in the preview text.

```
Subject: Scheduled exports are out of beta
Preview: Your price stays the same.

Scheduled exports are now available on every plan.

Your team ran 42 exports during the beta, most of them on Mondays.
Those schedules keep running, and there's nothing to change.

New since the beta: exports to S3, and retries when a destination is down.

[Open your schedules]
```

Include the recipient's own usage when you have it. If they must act, put the action and the deadline in the first two lines.

## Price increases, removals, and other bad news

These are essential emails, so they skip the frequency cap and the topics. Send them only to the people affected, on their own, with no feature news alongside. Show each account its own numbers: the price now, the price after, and the date.

Before sending, have the user confirm the effective date, which contracts are exempt, and how much notice their terms and local law require.

## Subscription topics

Offer separate topics, such as product announcements, newsletter, and marketing. Someone tired of one can leave it and keep the rest. With a single list, the only way to get fewer emails is to stop all of them.
