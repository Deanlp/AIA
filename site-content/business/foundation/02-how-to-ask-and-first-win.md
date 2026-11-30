---
title: "How to ask — and your first win in 30 minutes"
track: "business"
stage: "foundation"
order: 2
reading_time: "9 min"
summary: "Understand what AI is good and bad at, learn the Role-Task-Context-Format-Examples request framework, and save measurable time on one real business task today."
---

You don't need to understand the technology to use AI well. You need one idea, one framework and one real task. By the end of this lesson you'll have all three — and a number in your task diary that shows how much time you saved.

## 1. The one idea: AI predicts likely words

**Why it matters:** this one idea explains why AI writes a great quote email in seconds *and* why it sometimes promises a guarantee you've never offered.

Tools like ChatGPT, Claude, Gemini and Copilot are built on **large language models**. They have read an enormous amount of text and learned which words tend to follow which. When you type a request, the tool writes the most *likely* good answer, word by word. Think of it as **a very well-read assistant who sometimes guesses with total confidence.**

It is **not** a search engine (it doesn't look facts up unless web search is on, and even then it can misread sources), **not** a database (it doesn't "store" your prices unless you give them to it), **not** a calculator (long sums go wrong), and **not** a lawyer, accountant or doctor (it can explain, but it can't take responsibility).

| Good at | Bad at |
|---|---|
| First drafts: emails, quotes, posts, adverts | Facts it hasn't been given (it fills gaps with guesses) |
| Summaries of long documents and threads | Maths and exact numbers |
| Ideas and options ("give me 10…") | Recent events and today's prices |
| Rewording: shorter, kinder, more formal, another language | Judgement calls about your clients and staff |
| Structure: turning notes into steps, tables or checklists | Knowing your business — until you tell it |

**Rule of thumb:** use AI for the *words*; you supply the *facts* and the *judgement*.

### Why a fresh chat gives generic answers

A customer messages Sipho: *"How much do you charge to fix a geyser in Soweto on a Saturday?"* He pastes it into a brand-new chat. The AI replies that geyser repairs "typically range from R800 to R3,500", that "weekend call-outs may carry an extra fee", and that "we offer a 12-month guarantee on all work."

Every number is a guess. Sipho's Soweto call-out is R450. Saturdays are at normal rates until 12:00. He has never offered a 12-month guarantee. The AI wrote an **average of every plumber on the internet** — and the invented guarantee is a **hallucination**: something that sounds right but isn't. If Sipho sends it, a customer could hold him to it.

> [!warning] You are the editor
> Every time. AI drafts; you check facts, numbers, names, dates, tone and promises before anything leaves your business.

## 2. The main tools (last checked: November 2026)

| Tool | Good to know |
|---|---|
| **Claude** (Anthropic) | Strong at writing and long documents. Used for our demos. |
| **ChatGPT** (OpenAI) | The best-known. Wide range of features. |
| **Gemini** (Google) | Works well with Gmail, Docs and Drive. |
| **Microsoft Copilot** | Works inside Word, Outlook and Teams on Microsoft 365. |
| **Meta AI** | Built into WhatsApp, Facebook and Instagram. Handy, but think twice before pasting business information into a chat app. |

Features and plans change monthly. The skills below — giving facts, setting limits, checking output — work in all of them.

## 3. The request framework: R-T-C-F-E

**Why it matters:** the difference between a useless answer and a great one is almost always the request. Same tool, different instructions, different result.

| | Question to answer | Example (Sipho) |
|---|---|---|
| **R**ole | Who should AI act as? | "You are a friendly receptionist for a plumbing business in Soweto." |
| **T**ask | What exactly must it do? | "Write a reminder for tomorrow's 9am visit." |
| **C**ontext | What does it need to know? | "The client asked for a morning slot. We'll need access to the geyser in the ceiling." |
| **F**ormat | What shape should the answer be? | "One WhatsApp message, under 50 words, no emojis." |
| **E**xamples | What does good look like? | "Here's a reminder I liked: …" |

For quick jobs, **Task + Context + Format** does most of the work. For anything you'll repeat, use all five.

**Weak:** *Write a quote email.*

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

### Steer it — don't restart

The first answer is a draft. Talk to it like a new assistant: "Shorter." "More formal." / "Warmer." "Give me 3 options." "What's weak about this? Fix it." "Say it in isiZulu." (Check other languages carefully — quality varies outside English and Afrikaans; ask a fluent speaker if it matters.)

And the most powerful one: **"Ask me questions first if anything is unclear."** It surfaces the facts you forgot to give.

> [!tip] Common mistakes
> 1. **No facts** — AI fills the gaps with guesses.
> 2. **No limits** — AI adds guarantees, discounts and exclamation marks.
> 3. **Starting a new chat** after a bad answer instead of steering.
> 4. **Asking for everything at once** — one job per request works better.

## 4. Three worked first wins

Watch the thinking, not just the result: **what goes in, what stays out, what gets checked.** Pick the one closest to your business and adapt it.

### Thandi's reminder to a late client (bookkeeper, Durban)

**Traffic light:** the client's name and company → out. The amount of work outstanding → fine.

```prompt
You are a professional, friendly bookkeeper's assistant. Write a reminder email to a small-business client who hasn't sent their bank statements for October. This is the second reminder.
Context: we need them by Friday to finish their VAT return on time. Late statements mean we can't guarantee the submission date.
Format: under 120 words, polite but clear, with the deadline in bold. No threats, no fees mentioned.
```

**Check:** deadline right? Did AI add a late fee Thandi doesn't charge? (It sometimes does.) Is the tone right for *this* client?

### Marike's angry guest → calm reply (guesthouse, Stellenbosch)

A guest writes: *"Your wifi didn't work the whole weekend and nobody did anything. I want a refund."*

```prompt
You are helping me reply to an unhappy customer of my small business.
My business: a 6-room guesthouse in Stellenbosch.

Here is the customer's message (names removed):
"[paste the message]"

What actually happened: [the facts, e.g. "The router failed on Saturday; we only saw the message on Sunday evening."]
What I can offer: [e.g. "an apology and 20% off their next stay" — or "nothing extra"]
What I must NOT offer: [e.g. "a full refund"]

Write a calm, warm, professional reply. Under 120 words.
Acknowledge the problem, don't make excuses, say what we've fixed, and make the offer above — nothing more.
```

**Check:** is the offer exactly what she decided? Telling AI what you must *not* offer stops it inventing a refund.

### Lerato's product description (online clothing shop, Gauteng)

**Traffic light:** green. **But** watch for invented claims ("100% organic cotton") she can't back up — the Consumer Protection Act says product descriptions must not mislead.

```prompt
Write a product description for my online clothing shop.
Notes: [fabric, fit, sizes, colours, care instructions, price]
Customer: [who buys this]
Format: a 2-sentence hook, then 4 bullet points, then care instructions. Under 100 words.
Only use the facts in my notes. Don't add claims about materials, sustainability or origin.
```

**The pattern every time: framework → traffic light → check.** That's the whole safe-use method in three words.

## 5. Your first win — and prove it with a number (30 minutes)

1. Pick one real task from this week that's mostly *words*: a reminder, a quote email, a reply, a description.
2. Time how long it usually takes you.
3. Do it with AI using R-T-C-F-E. Steer at least twice.
4. Check it against the six points. Time the whole thing, **including checking**.
5. Log it in your **AI task diary**:

| Date | Task | Time it usually takes | Time with AI (incl. checking) | Quality (1–5) | Keep or drop? |
|---|---|---|---|---|---|
| | | | | | |

Copy this into a notes app, a spreadsheet or a notebook. The diary is how you'll know — with numbers, not feelings — whether AI is worth it for you. A fuller version is in the [quick reference and tools](/learn/business-toolbox/quick-reference-and-tools) page of the toolbox.

## Do it now

- [ ] I asked AI a question about my business with no facts, and saw how it guessed.
- [ ] I rewrote a weak request using R-T-C-F-E and compared both results.
- [ ] I steered one answer with at least two follow-ups instead of starting again.
- [ ] I completed one real task with AI: framework → traffic light → check.
- [ ] I logged it in my AI task diary, with the time saved.
- [ ] I saved my best request somewhere I can reuse it.

```quiz
? What does a language model actually do?
- Searches the internet for the right answer
+ Predicts the most likely words to come next
- Looks up your business in a database
> That's why it's great at drafts and poor at facts it hasn't been given.

? Sipho's AI draft promises a 12-month guarantee he doesn't offer. This is called…
- A virus
+ A hallucination
- A prompt
> The AI invented a likely-sounding detail. You catch it by checking promises before sending.

? The first answer is too long and too formal. Best move?
- Start a new chat with the same request
+ Reply "Shorter and warmer" and keep going
- Switch AI tools
> Steering is faster than restarting, and the AI keeps the context you already gave it.

? What are the three steps of the safe-use method?
- Ask, copy, send
+ Framework, traffic light, check
- Draft, translate, post

? Why time yourself in the task diary, including checking?
+ To know with numbers whether AI actually saves you time
- To prove AI is faster
> Some tasks aren't worth it once you include checking. The diary tells you which.
```
