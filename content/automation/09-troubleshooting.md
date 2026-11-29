---
title: Troubleshooting, and your next automation
minutes: 30
summary: The failures you'll actually hit, how to fix them from the run history, and how to choose automation number two.
---

## The usual suspects

| Symptom | Likely cause | Fix |
|---|---|---|
| Nothing happens at all | Trigger not firing: wrong form, wrong label, automation switched off | Check the automation is on; send a fresh test; check the trigger settings |
| "Authentication failed" / "reconnect" | An expired login or a changed password | Reconnect the account; check 2FA prompts |
| A step fails with "field not found" | Someone renamed a form question or CRM field | Re-map the field; avoid renaming fields once live |
| The AI step returns rubbish | The Brain content didn't load, or the format instructions are loose | Check the "get document" step output; tighten the format |
| Duplicates in the CRM | The trigger fired twice, or there's no "find existing contact" step | Add "find or create" instead of "create" |
| Stopped mid-month | Hit the plan's **task limit** | Check usage; reduce steps or upgrade — weigh the cost |
| Email drafts not appearing | Mailbox full, or the draft went to another account | Check storage; check which account is connected |

**Always start with the run history:** which step, what data, what error.

## Edge cases to test

- An enquiry with no email address (only a phone number).
- An enquiry in Afrikaans or isiZulu.
- A very long message, or one with an attachment.
- Two enquiries from the same person, five minutes apart.

## Choose your next automation

| Area | Next automation |
|---|---|
| Leads and sales | Enquiry triage → CRM → AI draft reply → follow-up reminder after 3 days |
| Invoicing | Job done → draft invoice → payment reminders |
| Customer service | Email and form questions get AI drafts from Brain FAQs, for approval |
| Reviews | New Google review → AI drafts a reply → owner approves |
| Admin | Weekly summary of bookings, sales and unpaid invoices |
| Bookkeeping | Receipt photo → supplier, date, amount, VAT → expense sheet (check every amount) |

> [!warning] Follow-up sequences are direct marketing
> A "3-day follow-up" to someone who enquired is usually fine as a service reply. Repeated promotional follow-ups need consent or an existing-customer relationship, plus an opt-out (POPIA section 69 — see the Brain & Assistants Sprint).

Use the value / effort matrix: high value, low effort first. And **only add a second automation once the first has run cleanly for two weeks.**

## Do it now

- [ ] I tested at least two edge cases on my live automation.
- [ ] I fixed at least one failure using the run history.
- [ ] I've chosen (but not yet built) my next automation.

```quiz
? Your automation stops working after you renamed a question on your form. Why?
+ The field mapping still points to the old field name
- Forms can't be renamed
- The AI got confused
> Renaming fields is one of the commonest silent breaks.

? When should you build automation number two?
+ After the first has run cleanly for about two weeks
- Immediately
- Never
> One reliable automation beats three flaky ones.
```
