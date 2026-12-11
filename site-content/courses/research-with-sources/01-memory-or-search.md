---
title: "Is it remembering or searching?"
track: "personal"
stage: "core"
order: 1
reading_time: "2 min"
summary: "AI answers either from what it learned during training or from a live web search. Learn to tell which, and how to make it search when the answer depends on today's facts."
---

## You will be able to

1. Explain why AI can give out-of-date answers.
2. Tell whether an answer came from a web search.
3. Ask AI to search when you need current, local facts.

## Two ways AI answers

1. **From what it learned.** AI was trained on a huge amount of text, up to a cut-off date. Anything after that, it doesn't know. It may still answer, from older information, without warning you.
2. **From a web search.** Many apps can now search the internet first and answer from the pages they find. These answers usually show **links** or a **sources** button.

## Why it matters

Thabo asked what the current minimum wage for domestic workers is, to check what a friend should be paying. The first answer had no links and gave last year's figure. When he asked it to search, it found the current figure on a government page, with a link.

Anything that changes needs a search:

- prices, fees and interest rates;
- laws, rules, grants and deadlines;
- opening hours, load-shedding or water schedules;
- news and "who is in charge of…".

## How to tell

- **Links or a "Sources" button:** it searched. Good, now check the links (Lesson 2).
- **No links at all:** it probably answered from memory. Fine for "how do I boil an egg", risky for "what's the fee".

## Make it search

Most apps search on their own when they think they need to. You can push it:

```prompt
Search the web for this and give me links to the pages you used. I need current information for South Africa, as of this month: [your question]
```

Some apps have a **search** or **globe** button to switch on. (Last checked December 2026.)

## Ask for the date

```prompt
When was the information on each of those pages last updated? Tell me if any of it might be out of date.
```

> [!tip] "South Africa" and "this month" do a lot of work
> Without them, AI often gives you American rules or an old figure. Add your town or province if it matters, like municipal rates.

```quiz
? You ask AI for the current SASSA grant amounts and the answer has no links. What's the best next step?
- Use the amounts. They're probably right.
+ Ask it to search and give links, then check the figures on the official SASSA site
- Ask the same question again
> **Answer:** make it search, then check the official site. Grant amounts change and an answer from memory may be out of date.
```

## Try it now

- [ ] Ask AI one question about something that changes, like a price or a rule. Check whether it gives links.
- [ ] Ask again with the "search the web" prompt and compare the two answers.
