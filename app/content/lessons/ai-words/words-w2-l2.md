---
id: words-w2-l2
course: ai-words
week: 2
theme: How it works
title: Context window
minutes: 4
outcome: Explain why long chats can “forget” earlier details
reviewQuestionIds: [words-w2-l2-q1]
task: false
status: ready
---

## Hook
Ever noticed AI forgetting something you said at the start of a long chat? That's the context window.

## Teach
The context window is how much text the AI can “see” at once: your messages, its replies and any documents, measured in tokens.

## Teach
If a chat gets longer than the window, the earliest parts fall out of view and the AI may forget them.

## Teach
Fix: for long tasks, start a fresh chat with a short summary of the key details, or remind the AI of what matters.

## Check
question: The AI forgot your budget from the start of a very long chat. Why?
options:
  - A) It decided that the budget wasn't important
  - B) That message fell outside the context window
  - C) It deletes every message after an hour
correct: B
why:
  A: It has no opinion. It just can't see that part any more.
  C: Time isn't the reason. A very long chat is.

## Try it
Next long task, start with a 3-line summary of the key details at the top.

## Recap
The context window is how much the AI can see at once; long chats push early details out.
