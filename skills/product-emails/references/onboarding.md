# Onboarding Emails

## Build a ladder

List the steps from signup to a retained, paying user. Each **rung** is a question you can answer from data, and its email goes only to users whose answer is no. Replace these with the product's own:

| Rung | Question | Target action |
|------|----------|---------------|
| 1 | Have they finished setup? | Install, connect, or import |
| 2 | Have they reached the activation event? | The shortest path to it |
| 3 | Have they used the feature that goes with retention? | Try that feature |
| 4 | Have they used a second feature or product? | The one that fits their role or use case |
| 5 | Have they invited a teammate? | Invite one |
| 6 | Are they an admin getting value with no payment method? | Add one |

Users start at their first unanswered rung and move up only when it's done.

Choose rungs from evidence: users who take the action early retain or pay more often than users who don't. That is a correlation, so each rung is a bet to check with the step 5 measurement. With no data yet, choose the actions closest to the product's core value and label them as assumptions.

## Timing

- **First nudge: about an hour after signup.** Someone still setting up is left alone, and someone who left gets a reminder. Messages the user is waiting for, such as email verification, go immediately.
- **Later rungs: spaced by at least the frequency cap.**
- **End the sequence** when the ladder is done or after a set number of emails with no action. State the number in the plan.

## Copy

Ship a plain first version and improve the ladder, guards, and timing before testing subject lines or wording: those decide who gets what.

```
Subject: Finish setting up Acme

You created an Acme account but haven't sent an event yet.

It takes one command:

  npx acme init

Your first event shows up in the dashboard a few seconds later.

[Open the setup guide]
```
