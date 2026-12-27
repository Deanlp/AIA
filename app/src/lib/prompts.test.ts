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
    expect(findPrompts('Bad prompt: “Write a message to my landlord.”')).toEqual([]);
    expect(findPrompts('Then tell one person: “Never install an app because a caller told you to.”')).toEqual([]);
    expect(findPrompts('Read this: “Urgent! Send your code for a badge.”')).toEqual([]);
  });

  it('drops the teaching labels from the 4-part example', () => {
    expect(findPrompts('Good prompt: “You help a tenant (who). Write a short message (what).”')).toEqual(['You help a tenant. Write a short message.']);
  });

  it('offers only the good prompt in The 4-part prompt, never the bad one', () => {
    const texts = screens.filter((s) => s.id === 'w2-l1').map((s) => s.text);
    expect(texts.some((t) => t.startsWith('Bad prompt: “') && t.includes('” Good prompt: “'))).toBe(true);
    const found = texts.flatMap(findPrompts);
    expect(found.length).toBe(1);
    expect(found[0]!.startsWith("You're helping a polite tenant. Write a WhatsApp message")).toBe(true);
  });

  it('copies the whole note in Tell AI about yourself once, with its lines and [gaps]', () => {
    const found = screens.filter((s) => s.id === 'w2-about-you').flatMap((s) => findPrompts(s.text));
    expect(found.length).toBe(1);
    expect(found[0]!.split('\n\n').map((line) => line.split(':')[0])).toEqual(['About me', 'How to answer', 'Be honest']);
    expect(found[0]).toContain('[town]');
    expect(found[0]).toMatch(/agree with me\.$/);
  });

  it('works on the real lessons: many prompts, and none in the scam course', () => {
    const found = screens.flatMap((s) => findPrompts(s.text).map((prompt) => ({ ...s, prompt })));
    expect(found.length).toBeGreaterThan(45);
    expect(found.filter((f) => f.course === 'stay-safe')).toEqual([]);
    expect(found.filter((f) => f.id === 'whatsapp-business-w1-l4-scams')).toEqual([]);
    expect(found.some((f) => f.id === 'w1-l8')).toBe(true);
  });
});
