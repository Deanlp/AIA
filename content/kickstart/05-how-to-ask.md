---
title: How to ask — the request framework
minutes: 30
summary: Role, Task, Context, Format, Examples. Turn weak requests into strong ones, and steer the answer instead of starting again.
---

The difference between a useless AI answer and a great one is almost always **the request**. Same tool, different instructions, different result.

## The request framework: R-T-C-F-E

| | Question to answer | Example (Sipho) |
|---|---|---|
| **R**ole | Who should AI act as? | "You are a friendly receptionist for a plumbing business in Soweto." |
| **T**ask | What exactly must it do? | "Write a reminder for tomorrow's 9am visit." |
| **C**ontext | What does it need to know? | "The client asked for a morning slot. We'll need access to the geyser in the ceiling." |
| **F**ormat | What shape should the answer be? | "One WhatsApp message, under 50 words, no emojis." |
| **E**xamples | What does good look like? | "Here's a reminder I liked: …" |

You don't need all five every time. For quick jobs, **Task + Context + Format** does most of the work. For anything you'll repeat, use all five.

## Before and after

**Weak:**

> Write a quote email.

**Strong:**

```prompt
You are writing on behalf of Sipho's Plumbing, a small, friendly plumbing business in Soweto. (Role)

Write an email that sends a quote to a customer for replacing a 150-litre electric geyser. (Task)

Context:
- Price: R9,500, including the geyser, standard fittings, labour and removing the old geyser.
- Not included: the compliance certificate (COC), structural or ceiling repairs.
- We're not VAT registered.
- We can do the job within 3 working days of acceptance.
- Payment: card (Yoco) or EFT on completion.
(Context)

Format: a short email, under 150 words, with the price and what's included as a short list. Friendly, not pushy. End by inviting questions. (Format)

Don't add any guarantee, discount or date I haven't given you.
```

The strong version takes 90 seconds longer to write — and saves ten minutes of fixing, plus the risk of a wrong promise.

## Steer it — don't restart

The first answer is a draft. Talk to it like you'd talk to a new assistant:

- "Shorter."
- "More formal." / "Warmer."
- "Say it in isiZulu." / "In Afrikaans." (Check other languages carefully — quality varies outside English and Afrikaans. Ask a fluent speaker if it matters.)
- "Give me 3 options."
- "What's weak about this? Fix it."
- "Ask me questions first if anything is unclear."

That last one is powerful: **ask AI to interview you** before it writes. It surfaces the facts you forgot to give it.

## Exercise: fix a weak request

Here is a weak request:

> Write something for Facebook about our special.

Rewrite it using the framework for *your* business. Include: what the special is, who it's for, the dates, the exact price, what's excluded, the tone and the length. Add: "Don't invent anything I haven't told you."

Then run both versions and compare.

> [!tip] Common mistakes
> 1. **No facts** — AI fills the gaps with guesses.
> 2. **No limits** — AI adds guarantees, discounts and exclamation marks.
> 3. **Starting a new chat** after a bad answer instead of steering.
> 4. **Asking for everything at once** — one job per request works better.

## Do it now

- [ ] I rewrote the weak Facebook request using R-T-C-F-E and compared both results.
- [ ] I steered one answer with at least two follow-ups instead of starting again.
- [ ] I tried "Ask me questions first" on one task.
- [ ] I saved my best request somewhere I can reuse it (notes app or a document).

```quiz
? What does the C in R-T-C-F-E stand for?
- Checks
+ Context
- Customer
> Context is the facts AI needs — prices, dates, what's included, what happened.

? The first answer is too long and too formal. Best move?
- Start a new chat with the same request
+ Reply "Shorter and warmer" and keep going
- Switch AI tools
> Steering is faster than restarting, and the AI keeps the context you already gave it.

? Why add "Don't invent anything I haven't told you"?
+ It reduces hallucinated promises, prices and dates
- It makes AI faster
- AI ignores it anyway
> Limits don't make AI perfect, but they cut down invented details — and you still check.
```
