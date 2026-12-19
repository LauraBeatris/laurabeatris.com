# Onboarding Emails

Onboarding emails bring back users who drifted off before activation, then point active users to the next habit.

## Build a ladder

List the steps from signup to a retained, paying user. Each rung is a question you can answer from data, and the email for a rung goes only to users whose answer is no.

| Rung | Question | Email's target action |
|------|----------|-----------------------|
| 1 | Have they finished setup? | Install, connect, or import |
| 2 | Have they reached the activation event? | The shortest path to it |
| 3 | Have they used the feature that goes with retention? | Try that feature |
| 4 | Have they used a second feature or product? | The one that fits their role or use case |
| 5 | Have they invited a teammate? | Invite one |
| 6 | Are they an admin getting value with no payment method? | Add one |

Replace the rungs with the product's own. Users start at their first unanswered rung and move up only when it's done, so nobody is pitched a second feature before the first one works.

Choose rungs from evidence. An action belongs on the ladder when users who take it early retain or pay more often than users who don't. That is a correlation, so treat the rung as a bet and check it in step 5 of the skill. With no data yet, choose the actions closest to the product's core value and label them as assumptions.

## Timing

- **First nudge: about an hour after signup.** Someone still setting up is left alone, and someone who left gets a reminder. Email verification and other messages the user is waiting for still go immediately.
- **Later rungs: at least as far apart as the frequency cap**, so 2 days or more by default.
- **End the sequence** when the ladder is done or after a fixed number of unanswered emails. Say which in the plan.

## Data freshness

A guard is only as good as the data behind it. If product data reaches the email tool by periodic sync, a user can finish a step and still be told to do it. Trigger from events as they happen, or query the product database when sending. If only a sync is available, make each delay longer than the worst sync lag.

## Copy

Keep the first version plain: a short message, one step, one link. Hold off on testing subject lines and body copy until the ladder, the guards, and the timing work, because those decide who gets what.

```
Subject: Finish setting up Acme

You created an Acme account but haven't sent an event yet.

It takes one command:

  npx acme init

Your first event shows up in the dashboard a few seconds later.

[Open the setup guide]
```
