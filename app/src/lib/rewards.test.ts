import { describe, expect, it, vi } from 'vitest';

vi.mock('virtual:course-index', () => {
  const badge = (id: string) => ({ id, name: id, line: 'I did it' });
  const meta = (id: string, courseId: string) => ({
    id, courseId, week: 1, n: 1, theme: 'Theme', title: id, minutes: 4, outcome: 'Done', task: false,
    recap: 'Done', reviewQuestionIds: [], question: null, screenCount: 4,
  });
  const c = (id: string) => ({ id, title: id, level: 'Beginner', audience: 'All', description: '', prerequisites: [], weekCount: 1, lessonCount: 2, weeks: [{ week: 1, theme: 'T', intro: '', badge: badge(`${id}-w1`) }] });
  return {
    courses: [c('a'), c('b'), c('c')],
    lessons: [meta('a1', 'a'), meta('a2', 'a'), meta('b1', 'b'), meta('b2', 'b'), meta('c1', 'c'), meta('c2', 'c')],
  };
});

import { sharedStreak, streakDays, streakFromDays, streakNote } from './streak.ts';
import { habitBadges } from './rewards.ts';
import { badgeDef, BADGES, courseBadges } from './badges.ts';
import { dayKey } from './time.ts';
import type { Progress, Session } from './types.ts';

/** Local noon on 1-31 December 2026. */
const day = (d: number, hour = 12) => new Date(2026, 11, d, hour).getTime();
const sess = (endedAt: number, ended: Session['ended'] = 'finished'): Session => ({
  id: String(endedAt), learnerId: 'me', startedAt: endedAt - 600000, endedAt, ended, lengthChoice: 'standard', blocksDone: 1,
});
const days = (...ds: number[]) => new Set(ds.map((d) => dayKey(day(d))));
const done = (...ids: string[]): Progress[] => ids.map((lessonId) => ({ learnerId: 'me', lessonId, status: 'done', lastScreen: 4, updatedAt: 0 }));

describe('streak with a weekly rest day', () => {
  it('counts days in a row, and today may still come', () => {
    expect(streakFromDays(days(10, 11, 12), day(12)).days).toBe(3);
    expect(streakFromDays(days(10, 11, 12), day(13)).days).toBe(3);
  });
  it('one missed day keeps the streak but does not add to it', () => {
    const s = streakFromDays(days(8, 9, 11, 12), day(12));
    expect(s).toEqual({ days: 4, restUsed: true });
  });
  it('two missed days in a row end it', () => {
    expect(streakFromDays(days(8, 9, 12), day(12)).days).toBe(1);
  });
  it('a second rest day inside 7 days ends it', () => {
    // Rest on the 10th; missing the 7th as well is one too many.
    expect(streakFromDays(days(5, 6, 8, 9, 11, 12), day(12)).days).toBe(4);
  });
  it('rest days 7 or more days apart are both fine', () => {
    // Rest on the 4th and the 11th.
    expect(streakFromDays(days(2, 3, 5, 6, 7, 8, 9, 10, 12, 13), day(13)).days).toBe(10);
  });
  it('yesterday as a rest day keeps a streak alive until today ends', () => {
    expect(streakFromDays(days(9, 10), day(12)).days).toBe(2);
    expect(streakFromDays(days(9, 10), day(13)).days).toBe(0);
  });
  it('an old rest day is not reported as used', () => {
    expect(streakFromDays(days(1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12), day(12)).restUsed).toBe(false);
  });
  it('asks for learning today only when there has been none yet', () => {
    const note = (learned: Set<string>, d: number) => streakNote(streakFromDays(learned, day(d)), learned.has(dayKey(day(d))));
    // Rest on the 10th: learned today, then the morning after.
    expect(note(days(8, 9, 11, 12), 12)).toBe("You've had this week's rest day, and you've learned today.");
    expect(note(days(8, 9, 11, 12), 13)).toContain('learn today to keep it going');
    expect(note(days(11, 12), 12)).toBe("One rest day a week won't break it.");
  });
  it('no learning, no streak', () => {
    expect(streakFromDays(new Set(), day(12))).toEqual({ days: 0, restUsed: false });
  });
  it('leaves out a session that was closed before a lesson was finished', () => {
    const halfway: Progress = { learnerId: 'me', lessonId: 'a1', status: 'in_progress', lastScreen: 2, updatedAt: day(12) };
    expect(streakDays([sess(day(11)), sess(day(12), 'interrupted')], [halfway], day(12))).toBe(1);
  });
  it('counts a finished lesson, however its session was closed', () => {
    const lesson = (lessonId: string, d: number): Progress => ({ learnerId: 'me', lessonId, status: 'done', lastScreen: 4, updatedAt: day(d) });
    // Closed with the X on the 11th. On the 12th the app was closed after a lesson and never opened again.
    const sessions = [sess(day(10)), sess(day(11), 'interrupted'), sess(day(12), undefined)];
    expect(streakDays(sessions, [lesson('a1', 11), lesson('a2', 12)], day(12))).toBe(3);
  });
  it('buddy streak counts days both learned', () => {
    const mine = [...days(9, 10, 11, 12)];
    const theirs = [...days(10, 11, 12)];
    expect(sharedStreak(mine, theirs, day(12))).toBe(3);
    expect(sharedStreak(mine, [], day(12))).toBe(0);
  });
});

describe('habit and course badges', () => {
  it('awards streak steps', () => {
    const ss = [1, 2, 3, 4, 5, 6, 7].map((d) => sess(day(d)));
    expect(habitBadges(ss, [], day(7))).toEqual(expect.arrayContaining(['streak-3', 'streak-7']));
    expect(habitBadges(ss, [], day(7))).not.toContain('streak-14');
  });
  it('awards course finishes and explorer', () => {
    const out = habitBadges([], done('a1', 'a2', 'b1', 'c1'), day(12));
    expect(out).toContain('course-a');
    expect(out).not.toContain('course-b');
    expect(out).toContain('explorer');
    expect(habitBadges([], done('a1', 'b1'), day(12))).not.toContain('explorer');
  });
  it('awards a comeback after a week away, early bird and night owl', () => {
    const out = habitBadges([sess(day(1, 7)), sess(day(9, 21))], [], day(9));
    expect(out).toEqual(expect.arrayContaining(['comeback', 'early-bird', 'night-owl']));
    expect(habitBadges([sess(day(1)), sess(day(5))], [], day(5))).toEqual([]);
  });
  it('every awarded id has a definition, and ids are unique', () => {
    const ids = BADGES.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    const all = habitBadges([1, 2, 3, 4, 5, 6, 7].map((d) => sess(day(d, 6))).concat(sess(day(20, 22))), done('a1', 'a2', 'b1', 'c1'), day(20));
    for (const id of all) expect(badgeDef(id)).toBeDefined();
  });
  it('lists the course finisher after the week badges', () => {
    expect(courseBadges('a').map((b) => b.id)).toEqual(['a-w1', 'course-a']);
  });
});
