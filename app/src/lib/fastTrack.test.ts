import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('virtual:course-index', () => {
  const meta = (id: string, courseId: string, week: number, n: number, extra = {}) => ({
    id, courseId, week, n, theme: 'T', title: id, minutes: 2, outcome: 'Do it', task: false, recap: 'Done', reviewQuestionIds: [], question: null, screenCount: 4, ...extra,
  });
  const c = (id: string, count: number, extra = {}) => ({
    id, title: id, level: 'Beginner', audience: 'All', description: '', prerequisites: [], weekCount: 1, lessonCount: count,
    weeks: [{ week: 1, theme: 'T', intro: '', badge: { id: `${id}-w1`, name: id, line: 'I did it' } }], ...extra,
  });
  return {
    courses: [c('beginner-ai', 7, { fastTrack: true }), c('everyday-ai', 2)],
    lessons: [
      ...['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'].map((id, i) => meta(id, 'beginner-ai', 1, i + 1, id === 'b2' ? { readInFull: true } : {})),
      ...['e1', 'e2'].map((id, i) => meta(id, 'everyday-ai', 1, i + 1)),
    ],
  };
});

import { courseLessons, nextUnfinishedLesson } from './course.ts';
import { AcademyDB } from './db.ts';
import { answerCard, asksPace, cardMinutes, cardsLeft, clearedTrack, coveredLessons, fastTrackCards, fastTrackFinished, fastTrackState, hasFastTrack, lessonsLeft, marksFor, skippedLessons } from './fastTrack.ts';
import { awardHabits } from './finish.ts';
import { fastTrackSessionId, finishCards } from './fastTrackProgress.ts';
import { DexieProgressStore } from './progressStore.ts';
import { habitBadges } from './rewards.ts';
import { lessonsDone } from './badges.ts';
import { scheduleAnswer } from './scheduler.ts';
import { DAY_MS } from './time.ts';
import { nextAfter, openSession, planBlocks } from './sessionPlan.ts';
import { learnedDays } from './streak.ts';
import type { FastTrack, Progress } from './types.ts';

const C = 'beginner-ai';
const rows = (status: Progress['status'], ...ids: string[]): Progress[] => ids.map((lessonId) => ({ learnerId: 'me', lessonId, status, lastScreen: 1, updatedAt: 1 }));
const done = (...ids: string[]) => rows('done', ...ids);
const track = (known: string[], learn: string[] = [], finishedAt?: number): FastTrack => ({ courseId: C, at: 5, known, learn, ...(finishedAt ? { finishedAt } : {}) });
const ids = (ls: { id: string }[]) => ls.map((l) => l.id);
const all = ids(courseLessons(C));

describe('the cards', () => {
  it('are one per lesson, in course order, without the ones everyone reads in full', () => {
    expect(ids(fastTrackCards(C, []))).toEqual(['b1', 'b3', 'b4', 'b5', 'b6', 'b7']);
  });
  it('leave out a lesson that is finished or started', () => {
    expect(ids(fastTrackCards(C, [...done('b1'), ...rows('in_progress', 'b3')]))).toEqual(['b4', 'b5', 'b6', 'b7']);
  });
  it('are only for a course that has a fast track', () => {
    expect(hasFastTrack('everyday-ai')).toBe(false);
    expect(hasFastTrack(undefined)).toBe(false);
    expect(fastTrackCards('everyday-ai', [])).toEqual([]);
  });
  it('take an answer, a changed answer and a taken-back answer', () => {
    let t = answerCard(C, undefined, 'b1', 'known', 10);
    t = answerCard(C, t, 'b3', 'learn', 11);
    expect(t).toEqual({ courseId: C, at: 11, known: ['b1'], learn: ['b3'] });
    expect(ids(cardsLeft(C, [], t))).toEqual(['b4', 'b5', 'b6', 'b7']);
    t = answerCard(C, t, 'b1', 'learn', 12);
    expect(t).toMatchObject({ known: [], learn: ['b3', 'b1'] });
    expect(ids(cardsLeft(C, [], answerCard(C, t, 'b3', null, 13)))[0]).toBe('b3');
  });
  it('start fresh for another course', () => {
    expect(marksFor('everyday-ai', track(['b1']))).toBeUndefined();
    expect(answerCard('other', track(['b1']), 'x1', 'known', 9)).toEqual({ courseId: 'other', at: 9, known: ['x1'], learn: [] });
  });
  it('take about 10 seconds each', () => {
    expect([1, 6, 7, 16, 18, 19].map(cardMinutes)).toEqual([1, 1, 2, 3, 3, 4]);
  });
});

describe('what a skipped lesson changes', () => {
  const next = (progress: Progress[], t?: FastTrack) => {
    const skipped = skippedLessons(progress, t);
    return planBlocks(all.filter((id) => !skipped.has(id)), progress, 3);
  };

  it('nothing at all for someone who never opens the fast track', () => {
    for (const p of [[], done('b1', 'b2'), [...done('b1'), ...rows('in_progress', 'b2')], done(...all)]) {
      expect(next(p)).toEqual(planBlocks(all, p, 3));
      expect([...coveredLessons(p, undefined)]).toEqual(p.filter((r) => r.status === 'done').map((r) => r.lessonId));
    }
  });
  it('the next lessons leave out the known ones', () => {
    const t = track(['b1', 'b3', 'b5']);
    expect(next([], t)).toEqual(['b2', 'b4', 'b6']);
    expect(nextAfter(all, coveredLessons(done('b2'), t), 'b2')).toBe('b4');
  });
  it('the course counts as covered, so the next one can start', () => {
    const t = track(['b1', 'b3', 'b4', 'b5', 'b6']);
    expect(ids(lessonsLeft(C, done('b2'), t))).toEqual(['b7']);
    expect(nextUnfinishedLesson(C, coveredLessons(done('b2', 'b7'), t))).toBeUndefined();
  });
  it('no lesson count and no badge', () => {
    const p = done('b2', 'b7');
    expect(lessonsDone(p)).toBe(2);
    expect(habitBadges([], p, 100)).not.toContain('course-beginner-ai');
  });
  it('a lesson everyone reads in full is never skipped, whatever is saved', () => {
    expect([...skippedLessons([], track(['b1', 'b2']))]).toEqual(['b1']);
  });
  it('opening a skipped lesson and leaving it puts it back on the list; finishing it counts', () => {
    const t = track(['b1', 'b3']);
    expect(ids(lessonsLeft(C, rows('in_progress', 'b3'), t))).toContain('b3');
    expect(skippedLessons(done('b3'), t).has('b3')).toBe(false);
    expect(ids(lessonsLeft(C, done('b3'), t))).not.toContain('b3');
  });
});

describe('the panel on the course page', () => {
  it('offers the cards while there are enough of them', () => {
    expect(fastTrackState(C, [], undefined)).toBe('offer');
    expect(fastTrackState(C, done('b1', 'b3'), undefined)).toBe('offer');
    expect(fastTrackState(C, done('b1', 'b3', 'b4'), undefined)).toBeNull();
    expect(fastTrackState('everyday-ai', [], undefined)).toBeNull();
  });
  it('leads back into the cards halfway, then says where the learner is', () => {
    expect(fastTrackState(C, [], track(['b1']))).toBe('busy');
    expect(fastTrackState(C, [], track(['b1', 'b3', 'b4'], ['b5', 'b6', 'b7'], 9))).toBe('on');
  });
  it('stays on the fast track when a lesson is added to the course later', () => {
    expect(fastTrackState(C, [], track(['b1', 'b3', 'b4'], ['b5', 'b6'], 9))).toBe('on');
    expect(ids(lessonsLeft(C, [], track(['b1', 'b3', 'b4'], ['b5', 'b6'], 9)))).toContain('b7');
  });
  it('says nothing once nothing is skipped', () => {
    expect(fastTrackState(C, [], track([], ['b1', 'b3', 'b4', 'b5', 'b6', 'b7'], 9))).toBeNull();
    expect(fastTrackState(C, done(...all), track(['b1'], [], 9))).toBeNull();
  });
  it('offers the cards again after going back to the full course', () => {
    const cleared = clearedTrack(C, 20);
    expect(fastTrackState(C, done('b2'), cleared)).toBe('offer');
    expect(ids(lessonsLeft(C, done('b2'), cleared))).toEqual(all.filter((id) => id !== 'b2'));
  });
});

describe('the badge', () => {
  const known = ['b1', 'b3', 'b4', 'b5'];
  it('needs every card answered and nothing left', () => {
    expect(fastTrackFinished(done('b2', 'b6', 'b7'), track(known, ['b6', 'b7'], 9))).toBe(true);
    expect(fastTrackFinished(done('b2', 'b6', 'b7'), track(known, ['b6', 'b7']))).toBe(false);
    expect(fastTrackFinished(done('b2', 'b6'), track(known, ['b6', 'b7'], 9))).toBe(false);
  });
  it('is not for the cards alone, for knowing nothing, or for the full course', () => {
    expect(fastTrackFinished([], track(['b1', 'b3', 'b4', 'b5', 'b6', 'b7'], [], 9))).toBe(false);
    expect(fastTrackFinished(done(...all), track([], ['b1', 'b3', 'b4', 'b5', 'b6', 'b7'], 9))).toBe(false);
    expect(fastTrackFinished(done(...all), undefined)).toBe(false);
    expect(fastTrackFinished(done(...all), clearedTrack(C, 9))).toBe(false);
  });
});

describe('"How\'s it going?"', () => {
  it('is asked once three lessons of the course are finished', () => {
    expect(asksPace(C, done('b1', 'b2'), undefined)).toBe(false);
    expect(asksPace(C, [...done('b1', 'b2'), ...rows('in_progress', 'b3')], undefined)).toBe(false);
    expect(asksPace(C, done('b1', 'b2', 'b3'), undefined)).toBe(true);
    expect(asksPace(C, done('b1', 'e1', 'e2'), undefined)).toBe(false);
    expect(asksPace('everyday-ai', done('b1', 'b2', 'b3', 'e1'), undefined)).toBe(false);
  });
  it('is asked once, also when it was left unanswered', () => {
    for (const pace of ['asked', 'easy', 'right', 'much'] as const) expect(asksPace(C, done('b1', 'b2', 'b3'), { pace })).toBe(false);
  });
  it('is not asked on the fast track, or with too few cards left to save time', () => {
    expect(asksPace(C, done('b1', 'b2', 'b3'), { fastTrack: track(['b4']) })).toBe(false);
    expect(asksPace(C, done('b1', 'b2', 'b3'), { fastTrack: clearedTrack(C, 1) })).toBe(true);
    expect(asksPace(C, done('b1', 'b2', 'b3', 'b4'), undefined)).toBe(false);
  });
});

describe('answering the last card', () => {
  let store: DexieProgressStore;
  let n = 0;
  beforeEach(() => {
    store = new DexieProgressStore('me', new AcademyDB(`fast-track-${n++}`));
  });

  it('counts for one learning day, once, and leaves no session open', async () => {
    const day1 = new Date(2026, 11, 1, 12).getTime();
    await finishCards(store, C, [], day1 - 60_000, day1);
    await finishCards(store, C, [], day1, day1 + 86_400_000);
    const sessions = await store.allSessions();
    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({ id: fastTrackSessionId(C), ended: 'finished', blocksDone: 0, blocksPlanned: 0 });
    expect(learnedDays(sessions, []).size).toBe(1);
    expect(openSession(sessions)).toBeUndefined();
    expect(await store.allProgress()).toEqual([]);
  });

  it('awards Gaps filled once, when the last lesson on the list is finished, and keeps it', async () => {
    const at = 1_000_000;
    await store.saveSettings({ fastTrack: track(['b1', 'b3', 'b4', 'b5', 'b6', 'b7'], [], at) });
    expect((await finishCards(store, C, [], at, at)).map((b) => b.id)).not.toContain('fast-track-beginner-ai');
    await store.saveProgress({ lessonId: 'b2', lastScreen: 4, status: 'done', updatedAt: at });
    expect((await awardHabits(store, at)).map((b) => b.id)).toContain('fast-track-beginner-ai');
    expect((await awardHabits(store, at)).map((b) => b.id)).not.toContain('fast-track-beginner-ai');
    await store.saveSettings({ fastTrack: clearedTrack(C, at + 1) });
    expect((await store.allBadges()).map((b) => b.badgeId)).toContain('fast-track-beginner-ai');
    expect((await store.allBadges()).map((b) => b.badgeId)).not.toContain('course-beginner-ai');
  });

  it('plans the questions of known lessons, and leaves an answered one alone when the cards are done again', async () => {
    const at = 1_000_000;
    await finishCards(store, C, ['b1-q1', 'b3-q1'], at, at);
    expect((await store.allReviews()).map((r) => [r.questionId, r.lastResult])).toEqual([['b1-q1', null], ['b3-q1', null]]);
    await store.saveReview(scheduleAnswer(await store.getReview('b1-q1'), 'me', 'b1-q1', 'wrong', at + DAY_MS));
    await finishCards(store, C, ['b1-q1', 'b3-q1', 'b4-q1'], at, at + 5 * DAY_MS);
    expect(await store.getReview('b1-q1')).toMatchObject({ lastResult: 'wrong', nextDue: at + 2 * DAY_MS });
    expect(await store.getReview('b3-q1')).toMatchObject({ nextDue: at + DAY_MS });
    expect(await store.getReview('b4-q1')).toMatchObject({ lastResult: null, nextDue: at + 6 * DAY_MS });
  });
});
