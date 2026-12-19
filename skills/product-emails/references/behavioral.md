# Behavioral Emails

A behavioral email steps in when a user is heading for a bad outcome, or is doing something the hard way.

## Find the moments

Look for outcomes users regret, then work back to the last event where a warning still helps.

| Source | What to look for |
|--------|------------------|
| Support tickets and refunds | Surprises: bills, lost data, hit limits |
| Session replays and interviews | Where people stall or use the wrong tool |
| Error logs | Failures the user can fix but may not have noticed |
| Billing and quota code | Thresholds worth a warning before the hard stop |

Common moments:

- 80% of a free allowance or a spending limit is used
- usage jumps well above the account's normal level
- a limit, card, key, or integration is about to expire or stop working
- a task was done by hand that the product can automate

For each one, instrument the event **before** the bad outcome, while there's still time to act. If the outcome then happens and something stops working, send a second email that says what stopped and how to restore it.

Check who the trigger misses. A spending limit warning never reaches customers who didn't set a limit, so give them a trigger based on unusual usage or the projected bill. Accounts with no history need a fixed amount instead of a comparison. Test thresholds against past incidents: would the email have gone out, and how early?

## Check that it earns a send

Send it only if the reader should now do something different. Congratulations, streaks, and "you completed a task" fail that check, and they teach users to ignore the email that matters. Put those in the product.

## Copy

Connect every line to the trigger:

1. Say what happened: "Acme used three times its normal API calls yesterday."
2. Show the data: which project, by how much, since when.
3. Say what happens if nothing changes: the charge, the cutoff, the date.
4. End with the fix, linked to the exact screen.

```
Subject: You've used 80% of your free events

Acme has received 80,000 of the 100,000 events included in your plan this month.
Most came from the production project (71,200).

At this pace you'll reach the limit around June 24. After that, new events are dropped.

[Review your usage]
```

Effort belongs in the trigger and the data. PostHog tested tailored copy against a generic version for one audience and saw the same conversion.

## Limits

- **Deduplicate per occurrence.** Key each alert to the thing it warns about, such as account + limit + billing period, so crossing 80% twice in a month sends one email and next month can send another.
- **Nudges go once.** A tip about a better way to work is sent once per user.
- **Split essential from helpful.** "You'll be charged more" and "your integration stopped working" are essential. "There's a faster way to do this" is not, and waits its turn.
