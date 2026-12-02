---
title: "Rg: RAG"
track: "personal"
stage: "smme"
order: 7
reading_time: "1 min"
summary: "Explain RAG as a combination of elements."
source: "ai-periodic-table pt-w1-l7"
---
RAG is your first “compound”: it mixes elements you've already met.

## You will be able to

Explain RAG as a combination of elements.

## The lesson

RAG (retrieval-augmented generation) = Em + Vx + Lg. Your question becomes an embedding, the vector database finds matching documents, and the LLM answers using them.

It lets a company's AI answer from its own policies, manuals or FAQs, with fewer made-up answers.

Weak spot: if the right document isn't found, the answer can still be wrong. Good systems show their sources.

```quiz
? Which elements combine to make RAG?
+ Embeddings, vector database and LLM
- Prompts and guardrails only
- Small models and red teaming
> **Answer:** “Embeddings, vector database and LLM”. Why not “Prompts and guardrails only”? Those help, but RAG's core is retrieval plus generation. Why not “Small models and red teaming”? Those are deployment elements, not RAG's core.
```

## Try it now

- [ ] Next time a support bot answers you, check if it shows a source link. That's a good RAG sign.

> [!tip] Remember
> Rg, RAG: embeddings + vector database + LLM, so AI answers from real documents.
