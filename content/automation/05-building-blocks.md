---
title: The building blocks
minutes: 30
summary: Triggers, filters, actions and notifications; data fields and mapping; testing with fake data and reading the run history.
---

## Four building blocks

| Block | What it does | Example |
|---|---|---|
| **Trigger** | Starts the automation | "New form response", "New email with label Enquiry", "Invoice overdue" |
| **Filter** | Only continues if a condition is true | "Only if the area is Soweto, Roodepoort or Joburg South" |
| **Action** | Does something in a tool | "Create contact in Bigin", "Create email draft in Gmail" |
| **Notification** | Tells you something happened | "Send me a push notification: new enquiry waiting for approval" |

Most useful small-business automations are: **trigger → (filter) → 2–4 actions → notification.**

## Data fields and mapping

Each step produces **fields** — little boxes of data: *name*, *email*, *message*, *area*, *date*. **Mapping** means telling the next step which field goes where:

| From (form) | To (CRM) |
|---|---|
| "Your name" | Contact → First name |
| "Email" | Contact → Email |
| "What's the problem?" | Job → Description |
| "Suburb" | Job → Area |

Map **only the fields you need**. You'll see why in lesson 7.

## Test with fake data

Never test with a real customer. Create a fake one:

> **Name:** Test Customer · **Email:** your own second address · **Suburb:** Soweto · **Message:** "TEST — burst pipe under kitchen sink, water everywhere, can you come today?"

Run the automation, then check each step's result in each tool. Delete the test records afterwards.

## The run history

Every automation platform keeps a **run history** (also called task history, execution log or activity log). For every run it shows:

- whether each step **succeeded or failed**,
- the **data** that went in and came out,
- the **error message** if something broke.

Learn where it is now. When something goes wrong — and it will — the run history tells you which step and why.

## Common first-build mistakes

1. **Mapping the wrong field** (the customer's email into the "name" box).
2. **Testing once.** Test with 3–5 different fake cases, including a messy one.
3. **No filter.** Spam enquiries create junk CRM records.
4. **Forgetting the notification.** An approval step is useless if you don't know something is waiting.

## Do it now

- [ ] I can name the trigger, filter(s), actions and notification for my automation.
- [ ] I've written my field mapping as a table.
- [ ] I've created a fake test customer.
- [ ] I've found the run history in my automation platform.

```quiz
? What does a filter do?
+ Lets the automation continue only when a condition is true
- Removes personal information
- Starts the automation
> Filters keep junk and out-of-area enquiries out of your systems.

? Something broke overnight. Where do you look first?
+ The run history
- The AI chat
- Your customer's inbox
> It shows which step failed, with what data, and the error message.
```
