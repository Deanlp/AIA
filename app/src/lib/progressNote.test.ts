import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:masters', () => ({ masters: [] }));
vi.mock('virtual:course-index', () => {
  const week = (n: number, id: string, name: string) => ({ week: n, theme: `Theme ${n}`, intro: 'Intro', badge: { id, name, line: 'I did it' } });
  const meta = (id: string, courseId: string, w: number, n: number) => ({
    id, courseId, week: w, n, theme: `Theme ${w}`, title: id, minutes: 2, outcome: 'Done', task: false,
    recap: `Recap of ${id}`, reviewQuestionIds: [], question: null, screenCount: 4,
  });
  return {
    courses: [
      { id: 'one', title: 'AI Basics: start here', level: 'Beginner', audience: 'All', description: '', prerequisites: [], weekCount: 2, lessonCount: 5, fastTrack: true, weeks: [week(1, 'one-1', 'First conversation'), week(2, 'one-2', 'Prompt builder')] },
      { id: 'two', title: 'Short', level: 'Beginner', audience: 'All', description: '', prerequisites: [], weekCount: 1, lessonCount: 2, weeks: [week(1, 'two-1', 'Idea tester')] },
    ],
    lessons: [meta('a', 'one', 1, 1), meta('b', 'one', 1, 2), meta('c', 'one', 1, 3), meta('d', 'one', 2, 1), meta('e', 'one', 2, 2), meta('x', 'two', 1, 1), meta('y', 'two', 1, 2)],
  };
});

import { lessonMeta } from './course.ts';
import { progressNote } from './progressNote.ts';

const note = (lessonId: string, done: string[], badges: string[] = [], skipped: string[] = [], trackCourseId?: string) =>
  progressNote(lessonMeta(lessonId)!, { doneIds: new Set(done), badgeIds: new Set(badges), skippedIds: new Set(skipped), trackCourseId });
const after = (...args: Parameters<typeof note>) => {
  const { main, detail } = note(...args);
  return [main, detail];
};

describe('the note after a lesson', () => {
  it('says how far the learner is in the course and what is left for the week’s badge', () => {
    expect(after('a', ['a'])).toEqual(['1 of 5 lessons done in AI Basics.', '2 more in week 1 for your “First conversation” badge.']);
    expect(after('b', ['a', 'b'])).toEqual(['2 of 5 lessons done in AI Basics.', '1 more in week 1 for your “First conversation” badge.']);
  });

  it('counts finished lessons, not the number of the lesson, when they are done out of order', () => {
    expect(after('e', ['e'])).toEqual(['1 of 5 lessons done in AI Basics.', '1 more in week 2 for your “Prompt builder” badge.']);
    expect(after('a', ['e', 'a'])).toEqual(['2 of 5 lessons done in AI Basics.', '2 more in week 1 for your “First conversation” badge.']);
  });

  it('celebrates the last lesson of a week, and never says 0 more', () => {
    expect(after('c', ['a', 'b', 'c'], ['one-1'])).toEqual(['3 of 5 lessons done in AI Basics.', 'You’ve finished week 1, and the “First conversation” badge is yours.']);
  });

  it('celebrates the whole course, whichever lesson came last, also in a course of one week', () => {
    expect(after('b', ['a', 'c', 'd', 'e', 'b'], ['one-1', 'one-2'])).toEqual(['All 5 lessons done in AI Basics.', 'You’ve finished the whole course!']);
    expect(after('y', ['x', 'y'], ['two-1'])).toEqual(['All 2 lessons done in Short.', 'You’ve finished the whole course!']);
  });

  it('doesn’t promise a badge again when a lesson was added after it was earned', () => {
    expect(after('a', ['a', 'b', 'd', 'e'], ['one-1', 'one-2'])).toEqual(['4 of 5 lessons done in AI Basics.', '1 more to finish week 1.']);
  });

  it('leaves out other courses and Master this steps', () => {
    expect(after('a', ['a', 'x', 'y', 'master-ask-well-1'], ['two-1'])[0]).toBe('1 of 5 lessons done in AI Basics.');
  });
});

describe('the note for someone who skipped lessons on the fast track', () => {
  it('counts what is left on their own list, and names no week badge', () => {
    expect(after('a', ['a'], [], ['b', 'd'], 'one')).toEqual(['2 lessons left on your AI Basics list.', 'Finish them for your “Gaps filled” badge.']);
    expect(after('c', ['a', 'c'], [], ['b', 'd'], 'one')).toEqual(['1 lesson left on your AI Basics list.', 'Finish it for your “Gaps filled” badge.']);
    expect(note('a', ['a'], [], ['b', 'd'], 'one').value).toBeCloseTo(1 / 3);
  });

  it('celebrates the end of the list with its badge', () => {
    expect(after('e', ['a', 'c', 'e'], ['fast-track-one'], ['b', 'd'], 'one')).toEqual(['You’ve finished your AI Basics list.', 'The “Gaps filled” badge is yours.']);
    expect(note('e', ['a', 'c', 'e'], [], ['b', 'd'], 'one').value).toBe(1);
  });

  it('promises no badge while cards are unanswered, or once they have it', () => {
    expect(after('a', ['a'], [], ['b'])).toEqual(['3 lessons left on your AI Basics list.', 'You’ve done 1 lesson so far.']);
    expect(after('c', ['a', 'c'], ['fast-track-one'], ['b', 'd'], 'one')).toEqual(['1 lesson left on your AI Basics list.', 'You’ve done 2 lessons so far.']);
  });

  it('goes back to the course once they have done every lesson they skipped, and in other courses', () => {
    expect(after('b', ['a', 'b'], [], ['b'], 'one')[0]).toBe('2 of 5 lessons done in AI Basics.');
    expect(after('x', ['x'], [], ['b', 'd'], 'one')[0]).toBe('1 of 2 lessons done in Short.');
  });
});
