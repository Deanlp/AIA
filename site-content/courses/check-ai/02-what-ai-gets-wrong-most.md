---
title: "What AI gets wrong most often"
track: "personal"
stage: "core"
order: 2
reading_time: "2 min"
summary: "AI is most often wrong about specific details: names, numbers, dates, laws, links, quotes and recent or local news. Know where to look first."
---

## You will be able to

1. List the kinds of detail AI most often gets wrong.
2. Explain why specific details are risky.
3. Spot the risky parts of any answer quickly.

## Why details go wrong

AI is good at the general shape of things. It's weaker on exact details, because it writes what *sounds* likely. A made-up phone number looks just as likely as a real one. People call this "hallucinating".

## The usual suspects

1. **Numbers and money:** prices, fees, percentages, tax amounts, sums it worked out
2. **Dates and deadlines:** when something opens, closes or changed
3. **Names:** people, companies, medicines, places
4. **Laws and rules:** section numbers, what an Act says, whether a South African rule still applies
5. **Links and sources:** web addresses and articles that don't exist
6. **Quotes:** words "said" by a real person that they never said
7. **Recent news:** anything after the AI was trained, unless it searched and showed you where
8. **Local details:** South African prices, opening hours, phone numbers, municipal rules

> [!warning] Phone numbers are a special risk
> Never call a phone number just because AI gave it to you, especially for a bank, a government office or a helpline. Find it on the official website or on your card or letter.

## How to read an answer quickly

Scan any answer for the usual suspects. Mentally underline every number, date, name, law, link and quote. Those are the parts to check. The general explanation around them is usually lower risk.

> [!example] Spot the risky parts
> "You can claim the **R370 SRD grant** through the **SASSA** website. Applications **close on 31 March** and you'll need your **ID and a bank account**."
>
> The parts to check are in bold. The amount, the deadline and the requirements could all be out of date. Check them on SASSA's official website.

## Ask it to show its uncertainty

```prompt
For your answer above, list every fact that I should double-check before relying on it, and say how sure you are about each one.
```

This doesn't replace checking, but it points you to where to start.

```quiz
? Which part of an AI answer most needs checking?
- The friendly opening sentence
- The general explanation of what a lease is
+ The deposit amount and the date it must be paid back
> **Answer:** the amount and the date. Specific numbers and dates are where AI is most often wrong, and where mistakes cost money.
```

## Try it now

- [ ] Take one AI answer and underline every number, date, name, law, link and quote.
- [ ] Save the "list every fact to double-check" prompt.
