import { describe, expect, it } from 'vitest';
import { countWords, mostMinutes, toLesson, validateLesson, type RawLesson, type RawWeek } from './parse.ts';

const good: RawLesson = {
  id: 'w2-l1',
  title: 'The 4-part prompt',
  minutes: 2,
  outcome: 'Write a prompt',
  hook: 'A short hook.',
  teach: ['One idea.', 'Another idea.'],
  check: { q: 'Which part is missing?', options: ['Format', 'Context'], correct: 1, why: { '0': "Short and friendly is the format, so that's there." } },
  try: 'Do it now.',
  recap: 'Who, what, context, format.',
};
const week: RawWeek = { week: 2, theme: 'Asking well', intro: 'x', badge: { id: 'b', name: 'B', line: 'I did it' }, lessons: [good] };
const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');

describe('course JSON validator', () => {
  it('accepts a valid lesson and maps it for the player', () => {
    expect(validateLesson(good)).toEqual([]);
    const l = toLesson('beginner-ai', week, good, 1);
    expect(l.screens.map((s) => s.kind)).toEqual(['hook', 'teach', 'teach']);
    expect(l.question?.correct).toBe('B');
    expect(l.question?.why).toEqual({ A: "Short and friendly is the format, so that's there." });
    expect(l.screenCount).toBe(5);
  });
  it('fails a teach screen over 60 words and a hook over 40', () => {
    expect(validateLesson({ ...good, teach: [words(61), 'x'] }).join()).toMatch(/Teach screen 1 has 61 words/);
    expect(validateLesson({ ...good, hook: words(41) }).join()).toMatch(/Hook has 41 words/);
  });
  it('needs 2 to 4 Teach screens', () => {
    expect(validateLesson({ ...good, teach: ['only one'] }).join()).toMatch(/1 Teach screens/);
    expect(validateLesson({ ...good, teach: ['a', 'b', 'c', 'd', 'e'] }).join()).toMatch(/5 Teach screens/);
  });
  it('fails with no Check, no Recap, or a wrong option with no why', () => {
    expect(validateLesson({ ...good, check: undefined as never }).join()).toMatch(/no Check/);
    expect(validateLesson({ ...good, recap: '' }).join()).toMatch(/no Recap/);
    expect(validateLesson({ ...good, check: { ...good.check, why: {} } }).join()).toMatch(/wrong option A has no "why"/);
  });
  it('fails a lesson that claims more time than its words take', () => {
    const lesson = { ...good, hook: words(30), teach: [words(50), words(50)], check: { ...good.check, q: words(18) } }; // 150 words
    expect(mostMinutes(lesson)).toBe(2);
    expect(validateLesson({ ...lesson, minutes: 2 })).toEqual([]);
    expect(validateLesson({ ...lesson, minutes: 5 }).join()).toMatch(/says 5 minutes, but its words take about 2/);
    // A longer lesson may say 3.
    expect(validateLesson({ ...lesson, teach: [words(60), words(60), words(60)], minutes: 3 })).toEqual([]);
  });
  it('counts words without markdown', () => {
    expect(countWords('**who** the AI should be')).toBe(5);
  });
});
