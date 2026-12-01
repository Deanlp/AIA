---
id: pt-w1-l3
course: ai-periodic-table
week: 1
theme: Primitives and compositions
title: Em: Embeddings
minutes: 4
outcome: Explain embeddings as “meaning as numbers”
reviewQuestionIds: [pt-w1-l3-q1]
task: false
element: Em
status: ready
---

## Hook
How does AI know “car” and “vehicle” mean nearly the same thing? Embeddings.

## Teach
An embedding turns text (or an image) into a list of numbers that captures its meaning.

## Teach
Things with similar meanings get similar numbers. So “fix my geyser” and “water heater repair” land close together, even with no shared words.

## Teach
This lets AI search by meaning, not just exact words. It's the foundation for smart search and RAG.

## Check
question: What do embeddings let AI do?
options:
  - A) Search by meaning, not just exact words
  - B) Make text bold
  - C) Translate only into English
correct: A
why:
  B: Formatting has nothing to do with embeddings.
  C: They're about meaning, not one language.

## Try it
Search your email for a topic using a different word than you'd normally use. Does it find it? Most email search is word-based; embeddings would find it by meaning.

## Recap
Em, Embeddings: meaning turned into numbers, so AI can find similar ideas.
