import { describe, expect, it } from 'vitest';
import { parseLesson, validateLesson, countWords } from './parse.ts';

const good = `---
id: w2-l1
week: 2
theme: Asking well
title: The 4-part prompt
minutes: 4
outcome: Write a prompt
reviewQuestionIds: [w2-l1-q1]
status: ready
---

## Hook
A short hook.

## Teach
One idea.

## Teach
Another idea.

## Check
question: Which part is missing?
options:
  - A) Format
  - B) Context
correct: B
why:
  A: Short and friendly is the format, so that's there.

## Try it
Do it now.

## Recap
Who, what, context, format.
`;

const check = (src: string) => {
  const { lesson, issues } = parseLesson('w2-l1.md', src);
  return validateLesson(lesson, issues, 'w2-l1.md');
};

describe('lesson parser and validator', () => {
  it('parses a valid lesson', () => {
    const { lesson } = parseLesson('w2-l1.md', good);
    expect(lesson.screens.map((s) => s.kind)).toEqual(['hook', 'teach', 'teach']);
    expect(lesson.question?.correct).toBe('B');
    expect(lesson.screenCount).toBe(5);
    expect(check(good)).toEqual([]);
  });
  it('fails a screen over 60 words', () => {
    const long = Array.from({ length: 61 }, () => 'word').join(' ');
    expect(check(good.replace('One idea.', long)).join()).toMatch(/Teach screen 1 has 61 words/);
  });
  it('fails a hook over 40 words', () => {
    const long = Array.from({ length: 41 }, () => 'word').join(' ');
    expect(check(good.replace('A short hook.', long)).join()).toMatch(/Hook has 41 words/);
  });
  it('needs 2 to 4 Teach screens', () => {
    expect(check(good.replace('## Teach\nAnother idea.\n', '')).join()).toMatch(/1 Teach screens/);
  });
  it('fails with no Check, no Recap, or a wrong option with no why', () => {
    expect(check(good.replace(/## Check[\s\S]*?## Try it/, '## Try it')).join()).toMatch(/No ## Check/);
    expect(check(good.replace(/## Recap[\s\S]*$/, '')).join()).toMatch(/No ## Recap/);
    expect(check(good.replace(/ {2}A: Short.*\n/, '')).join()).toMatch(/wrong option A has no "why"/);
  });
  it('ignores template rules for drafts', () => {
    expect(check(`---\nid: w2-l1\nweek: 2\ntheme: T\ntitle: X\noutcome: Y\nstatus: draft\n---\n`)).toEqual([]);
  });
  it('counts words without markdown', () => {
    expect(countWords('**who** the AI should be')).toBe(5);
  });
});
