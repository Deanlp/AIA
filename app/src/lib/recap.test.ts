import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:course-index', () => {
  const week = (n: number, id: string) => ({ week: n, theme: `Theme ${n}`, intro: 'Intro', badge: { id, name: id, line: 'I did it' } });
  const meta = (id: string, courseId: string, w: number, n: number) => ({
    id, courseId, week: w, n, theme: `Theme ${w}`, title: id, minutes: 2, outcome: 'Done', task: false,
    recap: `Recap of ${id}`, reviewQuestionIds: [], question: null, screenCount: 4,
  });
  return {
    courses: [
      { id: 'one', title: 'One', level: 'Beginner', audience: 'All', description: '', prerequisites: [], weekCount: 2, lessonCount: 4, weeks: [week(1, 'one-1'), week(2, 'one-2')] },
      { id: 'two', title: 'Two', level: 'Beginner', audience: 'All', description: '', prerequisites: [], weekCount: 1, lessonCount: 1, weeks: [week(1, 'two-1')] },
    ],
    lessons: [meta('a', 'one', 1, 1), meta('b', 'one', 1, 2), meta('c', 'one', 1, 3), meta('d', 'one', 2, 1), meta('x', 'two', 1, 1)],
  };
});

import { lessonInCourseUrl, lessonRecap, mainPoints, recapUrl } from './recap.ts';
import type { Lesson } from './course.ts';
import type { Badge, Progress, ProgressStatus } from './types.ts';

const row = (lessonId: string, updatedAt = 1, status: ProgressStatus = 'done'): Progress => ({ learnerId: 'me', lessonId, lastScreen: 4, status, updatedAt });
const won = (badgeId: string, earnedAt: number): Badge => ({ learnerId: 'me', badgeId, earnedAt });

describe('the recap of a finished lesson', () => {
  it('counts what is left of its own week for a badge that is not earned yet', () => {
    const r = lessonRecap('one', 'a', [row('a', 50), row('b', 60, 'in_progress'), row('d', 70)], [won('quest-lesson-1', 50)])!;
    expect(r).toMatchObject({ finishedAt: 50, weekDone: 1, weekTotal: 3 });
    expect(r.badge?.id).toBe('one-1');
    expect(r.earnedAt).toBeUndefined();
  });

  it('gives the date the week badge was earned, not the date of the lesson', () => {
    const r = lessonRecap('one', 'a', [row('a', 50), row('b', 60), row('c', 70)], [won('one-1', 70), won('two-1', 90)])!;
    expect(r).toMatchObject({ finishedAt: 50, earnedAt: 70, weekDone: 3, weekTotal: 3 });
  });

  it('keeps an earned badge when a lesson is added to the week later', () => {
    const r = lessonRecap('one', 'a', [row('a'), row('b')], [won('one-1', 70)])!;
    expect(r).toMatchObject({ earnedAt: 70, weekDone: 2, weekTotal: 3 });
  });

  it('has nothing for a lesson that is unfinished, unknown, missing or from another course', () => {
    const progress = [row('a', 1, 'in_progress'), row('x')];
    expect(lessonRecap('one', 'a', progress, [])).toBeUndefined();
    expect(lessonRecap('one', 'b', progress, [])).toBeUndefined();
    expect(lessonRecap('one', 'gone', [...progress, row('gone')], [])).toBeUndefined();
    expect(lessonRecap('one', 'x', progress, [])).toBeUndefined();
    expect(lessonRecap('two', null, progress, [])).toBeUndefined();
    expect(lessonRecap(null, 'x', progress, [])).toBeUndefined();
  });

  it('uses the whole teach text and leaves the opening line out', () => {
    const lesson = { screens: [{ kind: 'hook', body: 'Hook' }, { kind: 'teach', body: 'One. Never skip this.' }, { kind: 'teach', body: 'Two.' }] } as Lesson;
    expect(mainPoints(lesson)).toEqual(['One. Never skip this.', 'Two.']);
  });

  it('links to the card, and back to the lesson on its course page', () => {
    const lesson = { id: 'a', courseId: 'one' };
    expect(recapUrl(lesson)).toBe('/recap?course=one&lesson=a');
    expect(lessonInCourseUrl(lesson)).toBe('/course/one?lesson=a');
  });
});
