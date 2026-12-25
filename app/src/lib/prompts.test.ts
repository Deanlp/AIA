import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { RawCourse } from '../../content-pipeline/parse.ts';
import { findPrompts } from './prompts.ts';

const dir = new URL('../../content/courses/', import.meta.url);
const screens = readdirSync(dir)
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as RawCourse)
  .flatMap((c) => c.weeks.flatMap((w) => w.lessons.flatMap((l) => [...l.teach, l.try ?? ''].map((text) => ({ course: c.id, id: l.id, text })))));

describe('findPrompts', () => {
  it('finds a prompt after "Ask:" and keeps its [gaps]', () => {
    expect(findPrompts('Then ask: “Write a reminder about [amount] due on [date].” Check it.')).toEqual(['Write a reminder about [amount] due on [date].']);
  });

  it('leaves out short quotes, bad examples and words for people', () => {
    expect(findPrompts('Ask: “Make it shorter.”')).toEqual([]);
    expect(findPrompts('Before: “Write a message to my landlord.”')).toEqual([]);
    expect(findPrompts('Then tell one person: “Never install an app because a caller told you to.”')).toEqual([]);
    expect(findPrompts('Read this: “Urgent! Send your code for a badge.”')).toEqual([]);
  });

  it('drops the teaching labels from the 4-part example', () => {
    expect(findPrompts('After: “You help a tenant (who). Write a short message (what).”')).toEqual(['You help a tenant. Write a short message.']);
  });

  it('works on the real lessons: many prompts, and none in the scam course', () => {
    const found = screens.flatMap((s) => findPrompts(s.text).map((prompt) => ({ ...s, prompt })));
    expect(found.length).toBeGreaterThan(45);
    expect(found.filter((f) => f.course === 'stay-safe')).toEqual([]);
    expect(found.filter((f) => f.id === 'whatsapp-business-w1-l4-scams')).toEqual([]);
    expect(found.some((f) => f.id === 'w1-l8')).toBe(true);
  });
});
