---
id: pt-w1-l6
course: ai-periodic-table
week: 1
theme: Primitives and compositions
title: Vx: Vector databases
minutes: 3
outcome: Explain what a vector database stores
reviewQuestionIds: [pt-w1-l6-q1]
task: false
element: Vx
status: ready
---

## Hook
If embeddings turn meaning into numbers, you need somewhere to store and search millions of them.

## Teach
A vector database stores embeddings and finds the ones closest in meaning to your question, very fast.

## Teach
Example: a retailer stores embeddings of 5 000 product descriptions. You ask “something warm for winter mornings” and it finds jackets, beanies and gowns.

## Teach
It's the “memory shelf” many AI products search before answering.

## Check
question: What does a vector database find?
options:
  - A) Items closest in meaning to your question
  - B) Only exact word matches
  - C) Your phone's photos
correct: A
why:
  B: That's a normal keyword search.
  C: It searches whatever data it was given, not your phone.

## Try it
On a shopping site, search using a description instead of a product name. Did it understand?

## Recap
Vx, Vector databases: store embeddings and find the closest meanings fast.
