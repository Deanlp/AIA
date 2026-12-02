---
title: "Fc: Function calling"
track: "personal"
stage: "smme"
order: 5
reading_time: "1 min"
summary: "Explain how AI uses tools through function calling."
source: "ai-periodic-table pt-w1-l5"
---
How does AI check the weather or a calendar? It calls a tool, a bit like asking a colleague to look something up.

## You will be able to

Explain how AI uses tools through function calling.

## The lesson

Function calling lets a model ask an outside tool to do something: get the weather, check a stock level, or run a calculation.

The model decides it needs a tool, writes a structured request, the tool runs, and the result comes back for the model to use.

This is how AI goes from “talking” to “doing”, and it's a key ingredient of agents.

```quiz
? An AI tells you today's real exchange rate. What probably happened?
- It guessed
+ It called a tool that fetched the current rate
- It remembered from training
> **Answer:** “It called a tool that fetched the current rate”. Why not “It guessed”? A good system fetches live data instead of guessing. Why not “It remembered from training”? Training data is out of date for live rates.
```

## Try it now

- [ ] Ask your AI app for today's weather. If it answers accurately, it used a tool. If not, it may not have one.

> [!tip] Remember
> Fc, Function calling: the model asks outside tools to fetch data or do actions.
