---
title: The business brief — ask like a pro
minutes: 30
summary: Upgrade the request framework into a full business brief, get AI to ask you questions first, and make it critique its own work.
---

In the Kickstart you learned R-T-C-F-E. This sprint is about results you can rely on **every time** — because the assistants you build in week 2 run on these same instructions.

## Before you start

Check in on your Kickstart 30-day plan: did your one workflow save time? Look at your AI task diary. Bring one entry that worked and one that didn't — the one that didn't is usually a brief problem.

## The business brief

| Part | What to include |
|---|---|
| **Role** | Who AI acts as, for which business |
| **Context** | The facts: the Brain pages, the customer situation, what's already happened |
| **Task** | One clear job, with a verb: write, summarise, compare, sort |
| **Examples** | One or two real examples of good output (your own messages) |
| **Format** | Length, structure, channel (WhatsApp, email, post), language |
| **Checks** | What AI must check or refuse before it answers |

The new part is **Checks** — you build quality control into the request.

```prompt
ROLE: You are the customer-service assistant for [business], a [one-line description].

CONTEXT: Use only the Business Brain pages pasted below for prices, hours and policies.
The situation: [what's happening]

TASK: [one job — e.g. "Draft a reply to the message below."]

EXAMPLES: Here are two replies I've written before that I liked:
1. "[example]"
2. "[example]"

FORMAT: [e.g. "One WhatsApp message, under 80 words, friendly, no emojis."]

CHECKS before you answer:
- Every price, hour and policy must match the Brain pages exactly.
- If something isn't in the Brain, say "I'll check with [name]" — don't guess.
- Don't offer any discount, guarantee or date that isn't in the Brain.
- List any assumption you made under "Assumptions:" at the end.

[Brain pages]
[Customer message, names removed]
```

## Technique 1 — Ask me questions first

For anything new or complicated, add:

> "Before you write anything, ask me up to 5 questions about what you need to know. Ask them one at a time."

This catches missing facts *before* they become guesses.

## Technique 2 — Make AI critique itself

After the first draft:

> "Check your draft against the CHECKS above. List every place it breaks a check, then give me a corrected version."

Or, for writing quality:

> "Read this as a busy customer. What's unclear, too long or too pushy? Fix it."

Self-critique doesn't replace your checking — but it catches a surprising amount before you even look.

## Technique 3 — Separate the thinking from the writing

For tricky jobs (a complaint, a quote with options), ask for two steps:

1. "First, list the facts from the Brain that apply to this message, and what the customer actually wants."
2. "Now write the reply using only those facts."

You can check step 1 in seconds — and if the facts are wrong, the reply will be too.

## Do it now

- [ ] I took one weak entry from my AI task diary and rewrote its request as a full business brief.
- [ ] I used "ask me questions first" on one new task.
- [ ] I asked AI to critique a draft against its CHECKS and compared the before and after.
- [ ] I saved my best business brief as a reusable template.

```quiz
? What does the "Checks" part of the business brief add?
+ Quality rules AI must apply before it answers
- A list of payments to check
- A spell-check
> Checks build your standards into the request, so more drafts arrive right first time.

? Why ask AI to list the facts it will use before writing?
+ You can verify the facts quickly; wrong facts mean a wrong reply
- It makes the reply longer
- AI needs practice
> Checking a short list of facts is faster than reading a whole draft for errors.

? Does AI self-critique replace your own checking?
- Yes
+ No — it catches some problems, but you are still the editor
> It's a filter, not a guarantee.
```
