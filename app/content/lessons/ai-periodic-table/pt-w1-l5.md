---
id: pt-w1-l5
course: ai-periodic-table
week: 1
theme: Primitives and compositions
title: Fc: Function calling
minutes: 4
outcome: Explain how AI uses tools through function calling
reviewQuestionIds: [pt-w1-l5-q1]
task: false
element: Fc
status: ready
---

## Hook
How does AI check the weather or a calendar? It calls a tool, a bit like asking a colleague to look something up.

## Teach
Function calling lets a model ask an outside tool to do something: get the weather, check a stock level, or run a calculation.

## Teach
The model decides it needs a tool, writes a structured request, the tool runs, and the result comes back for the model to use.

## Teach
This is how AI goes from “talking” to “doing”, and it's a key ingredient of agents.

## Check
question: An AI tells you today's real exchange rate. What probably happened?
options:
  - A) It guessed
  - B) It called a tool that fetched the current rate
  - C) It remembered from training
correct: B
why:
  A: A good system fetches live data instead of guessing.
  C: Training data is out of date for live rates.

## Try it
Ask your AI app for today's weather. If it answers accurately, it used a tool. If not, it may not have one.

## Recap
Fc, Function calling: the model asks outside tools to fetch data or do actions.
