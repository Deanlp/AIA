---
title: "Build your own prompt library"
track: "personal"
stage: "core"
order: 4
reading_time: "3 min"
summary: "Save the prompts that work as fill-in-the-blank templates in a notes app, so you can reuse them in seconds in any AI app."
---

## Stop writing the same prompt twice

When a prompt gives you a great answer, you'll probably want it again next month. Most people lose it in their chat history. A **prompt library** is just a note where you keep the ones that work.

Keep it in a notes app (Google Keep, Samsung Notes, Apple Notes or OneNote) rather than inside one AI app. Then it works in any app, and you keep it if you switch.

## Turn a prompt into a template

Nomsa used a made-up notice to practise. Next time, she wants the same kind of help but with a different notice. She replaces the details with blanks in square brackets.

Before:

> Explain the community hall notice about Saturday bookings in three short bullets. Tell me if it gives a deadline. Don't guess if it doesn't say. Notice: “Bookings for Saturday close on Friday.”

After:

```prompt
Explain this [type of notice] about [topic] in [format, e.g. three short bullets]. Tell me if it gives a deadline. Don't guess if it doesn't say. Notice: [add fictional or public text that's safe to share]
```

Think of [the 4-part prompt](/learn/beginner-ai/w1-the-4-part-prompt) as a quick check: Role (who), Task (what), Context and Format. Save the wording that stays the same. Turn the details that change into named blanks. Keep useful limits, such as “Don't guess,” in the template.

> [!warning] Save the template, not the private details
> Don't keep account numbers, customers' details or private letters in your template or paste them into AI. To test your template, fill it in with a made-up example. Read it back: is every blank clear, and does it still ask for the same kind of answer?

## Starter library

Copy these into your notes, then add your own.

```prompt
Meal plan: Plan [5] dinners for [4 people] on a budget of [R600] for the week. Use ingredients from [Shoprite / Pick n Pay / Checkers]. Give me a shopping list grouped by aisle.
```

```prompt
Hard message: Help me write a short, polite message to [person] about [problem]. I want them to [what you want]. Keep it under 80 words and don't sound angry.
```

```prompt
Decide: I'm choosing between [option A] and [option B]. My priorities are [cost, time, quality]. Give me the strongest point for and against each, then tell me what else I should find out.
```

> [!tip] Name them so you can find them
> Start each one with a short label like "Letter:", "Meal plan:" or "Decide:". Then search your notes for the label.

## Keep it small

Ten prompts you actually use beat a hundred you never open. Every few weeks, delete the ones you skip and improve the ones you use.

```quiz
? Why keep your prompt library in a notes app instead of inside one AI app?
- Notes apps help you write better prompts
+ It works with any AI app, and you keep it if you switch
- AI apps delete saved prompts after a month
> **Answer:** it travels with you. Your prompts aren't tied to one company's app.
```

## Try it now

- [ ] Create a note called "My prompts".
- [ ] Add the three starter templates.
- [ ] Turn one prompt into a template with [blanks]. Fill every blank with two different made-up examples. Read both back: do they keep the answer format and “Don't guess” instruction the same?
