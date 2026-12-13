---
id: pt-w3-l5
course: ai-periodic-table
week: 3
theme: Emerging elements and reactions
title: Reaction: the RAG assistant
minutes: 4
outcome: Predict how a RAG assistant succeeds and fails
reviewQuestionIds: [pt-w3-l5-q1]
task: false
status: ready
---

## Hook
The power of a periodic table is predicting reactions. First recipe: a company knowledge assistant.

## Teach
Recipe: Pr + Em + Vx + Lg + Gr. Prompts set the rules, retrieval finds policies, the LLM answers, guardrails keep it safe.

## Teach
Predicted failure: outdated documents in the database lead to confident, wrong answers. Fix: a process to update documents.

## Teach
Predicted failure: questions outside the documents get made-up answers. Fix: a rule to say “I don't know” and hand over to a person.

## Check
question: A RAG assistant answers from last year's price list. What's the fix?
options:
  - A) Use a bigger model
  - B) Keep the document store up to date
  - C) Tell the model to be more careful
correct: B
why:
  A: A bigger model still reads the old list.
  C: Care won't fix an old document.

## Try it
Think of one place a RAG assistant would help in your life or work. What documents would it need?

## Recap
RAG assistant = Pr + Em + Vx + Lg + Gr; keep documents fresh and allow “I don't know”.
