---
title: One assistant, one job
minutes: 25
summary: What an assistant is, the design rule that makes them reliable, and how to write instructions that say when to refuse and when to say "I don't know".
---

An **assistant** is a saved set of instructions (and documents) inside your AI tool that does one job the same way every time. Different tools use different names for the same idea:

| Tool | What it's called (last checked November 2026) |
|---|---|
| ChatGPT | Projects, or custom GPTs |
| Claude | Projects |
| Gemini | Gems |
| Microsoft Copilot | Agents (in Microsoft 365) |

Some of these features need a paid plan. You'll decide on that in lesson 7.

## The design rule: one assistant, one job

"An assistant that does everything" does nothing well. A **Quote Writer** that only writes quotes, from your prices, in your format, is reliable. A "Business Helper" that writes quotes, posts and complaint replies drifts and mixes things up.

| Persona | Assistant 1 | Assistant 2 | Assistant 3 |
|---|---|---|---|
| Sipho (plumber) | Quote Writer | Job-card Summariser | Customer Reply Helper |
| Thandi (bookkeeper) | Client Email Drafter | Bank Statement Query Helper | Month-end Checklist Coach |
| Marike (guesthouse) | Guest Reply Helper | Review Responder | Weekly Social Post Planner |
| Lerato (online shop) | Product Description Writer | Order Query Helper | Promo Campaign Planner |

## The assistant reads the Brain — it doesn't hold its own copy

This is the most important design choice in the sprint. Don't type your prices into the assistant's instructions. Instead, the instructions say:

> "Use only the Business Brain for prices, policies and facts."

…and you attach (or connect) the Brain pages. When a price changes, you change **page 02** — and every assistant is right again.

## Writing assistant instructions

Every good instruction set covers six things:

```prompt
NAME: [e.g. Quote Writer]

JOB: [one sentence — e.g. "Turn job notes into a written quote for a customer of Sipho's Plumbing."]

INPUTS: [what I'll give you — e.g. "Rough job notes from site, typed or as a voice-note transcript."]

KNOWLEDGE: Use ONLY the attached Business Brain pages for prices, inclusions, exclusions, payment terms and policies. Follow page 05 for tone.

STEPS:
1. [e.g. List the services from page 02 that match the job notes.]
2. [e.g. Calculate the total. Show the calculation.]
3. [e.g. Write the quote in the format below.]
4. [e.g. List anything you weren't sure about under "Check before sending".]

OUTPUT FORMAT: [exactly what the result should look like]

REFUSE / STOP:
- If a service isn't on page 02, don't price it — write "[PRICE NEEDED]".
- Never add a discount, guarantee or date not in the Brain.
- Never include customer ID numbers or bank details.

WHEN UNSURE: say "I don't know — please check" rather than guessing.
```

**Save the instructions as a Brain page too** (e.g. a page called "Assistant — Quote Writer"). Then you can rebuild the assistant in another tool in minutes.

## Do it now

- [ ] I've chosen my three assistants, each with one clear job.
- [ ] I've drafted the instructions for assistant #1 using the six-part template.
- [ ] My instructions point to the Brain instead of copying prices into the assistant.

```quiz
? Why should the assistant read the Brain instead of having prices typed into its instructions?
+ When prices change you update one page, and every assistant is right
- Assistants can't store numbers
- It's faster to type
> One source of truth. Change the Brain first; everything else follows.

? Which is a better assistant design?
- "Business Helper" that does quotes, posts and complaints
+ "Quote Writer" that only writes quotes
> One job means predictable, testable results.

? Why save the assistant's instructions as a Brain page?
+ So you can rebuild it in another AI tool in minutes
- So customers can read them
- Because tools delete instructions
> Your instructions are part of your business knowledge — keep them in the folder you own.
```
