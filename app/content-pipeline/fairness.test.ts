import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAIR_COURSES, quizFairness } from './fairness.ts';
import type { RawCourse, RawLesson } from './parse.ts';

const quiz = (id: string, correct: number, ...options: string[]): RawLesson => ({
  id, title: id, minutes: 3, outcome: 'o', hook: 'h', teach: ['a', 'b'], recap: 'r',
  check: { q: 'Q?', options, correct, why: {} },
});
const courseOf = (...lessons: RawLesson[]): Pick<RawCourse, 'id' | 'weeks'> => ({
  id: 't', weeks: [{ week: 1, theme: 't', intro: 'i', badge: { id: 'b', name: 'B', line: 'l' }, lessons }],
});

describe('quizFairness', () => {
  it('passes a course where length gives nothing away', () => {
    const f = quizFairness(courseOf(
      quiz('a', 0, 'middle one', 'the longer one', 'short'),
      quiz('b', 1, 'the longer one', 'middle one', 'short'),
      quiz('c', 2, 'short', 'the longer one', 'middle one'),
    ));
    expect(f).toMatchObject({ quizzes: 3, longest: 0, shortest: 0, problems: [] });
  });

  it('names a lesson whose right answer is far longer', () => {
    const f = quizFairness(courseOf(quiz('w1-l1', 1, 'Never', 'When customers are waiting on the part', 'On Mondays')));
    expect(f.problems.join('\n')).toMatch(/w1-l1: the right answer has 38 letters/);
  });

  it('fails when the right answer is usually the longest, or usually the shortest', () => {
    const long = quizFairness(courseOf(quiz('a', 0, '123456', '12345'), quiz('b', 0, '123456', '12345')));
    expect(long.problems.join()).toMatch(/longest option in 2 of 2/);
    const short = quizFairness(courseOf(quiz('a', 0, '12345', '123456'), quiz('b', 0, '12345', '123456')));
    expect(short.problems.join()).toMatch(/shortest option in 2 of 2/);
  });

  it.each(FAIR_COURSES)('%s is fair', (id) => {
    const raw = JSON.parse(readFileSync(new URL(`../content/courses/${id}.json`, import.meta.url), 'utf8')) as RawCourse;
    expect(quizFairness(raw).problems).toEqual([]);
  });
});
