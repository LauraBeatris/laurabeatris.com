# Behavioral Emails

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

## Set the trigger

- **Before the bad outcome**, while there's still time to act. If it then happens and something stops working, send a second email that says what stopped and how to restore it.
- **Cover who the trigger misses.** A spending limit warning never reaches customers with no limit, so give them one based on unusual usage or the projected bill. Accounts with no history need a fixed amount instead of a comparison.
- **Test thresholds against past incidents**: would the email have gone out, and how early?
- **Deduplicate per occurrence.** Key each alert to the thing it warns about, such as account + limit + billing period, so crossing 80% twice in a month sends one email and next month can send another. Tips go once per user.
- **When several alerts are due together**, send the most serious one. Roll repeats from a noisy trigger into one email per day.

Sort each one by what the reader loses without it. "You'll be charged more" and "your forms will stop working" are essential. "You can't add an 11th project" is not, because nothing they have breaks. "There's a faster way to do this" is a tip. "You completed a task" belongs in the product.

## Copy

Before the call to action, add what happens if nothing changes: the charge, the cutoff, the date.

```
Subject: You've used 80% of your free events

Acme has received 80,000 of the 100,000 events included in your plan this month.
Most came from the production project (71,200).

At this pace you'll reach the limit around June 24. After that, new events are dropped.

[Review your usage]
```

Spend effort on the trigger and the account data before tailoring the wording by audience.
