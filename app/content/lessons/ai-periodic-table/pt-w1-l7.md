---
id: pt-w1-l7
course: ai-periodic-table
week: 1
theme: Primitives and compositions
title: Rg: RAG
minutes: 4
outcome: Explain RAG as a combination of elements
reviewQuestionIds: [pt-w1-l7-q1]
task: false
element: Rg
status: ready
---

## Hook
RAG is your first “compound”: it mixes elements you've already met.

## Teach
RAG (retrieval-augmented generation) = Em + Vx + Lg. Your question becomes an embedding, the vector database finds matching documents, and the LLM answers using them.

## Teach
It lets a company's AI answer from its own policies, manuals or FAQs, with fewer made-up answers.

## Teach
Weak spot: if the right document isn't found, the answer can still be wrong. Good systems show their sources.

## Check
question: Which elements combine to make RAG?
options:
  - A) Embeddings, vector database and LLM
  - B) Prompts and guardrails only
  - C) Small models and red teaming
correct: A
why:
  B: Those help, but RAG's core is retrieval plus generation.
  C: Those are deployment elements, not RAG's core.

## Try it
Next time a support bot answers you, check if it shows a source link. That's a good RAG sign.

## Recap
Rg, RAG: embeddings + vector database + LLM, so AI answers from real documents.
