import { describe, expect, it } from 'vitest';
import { BLOCKS, carryingOn, DEFAULT_LENGTH, isResumable, LENGTH_MINUTES, lessonRequest, MUTE_TIP_MS, nextAfter, planBlocks, resumePoint } from './sessionPlan.ts';
import { computeMetrics } from './metrics.ts';
import { streakDays, visibleStreak } from './streak.ts';
import { DAY_MS, HOUR_MS, formatRand } from './time.ts';
import type { Progress, Session } from './types.ts';

const T = Date.UTC(2026, 11, 1, 18, 0);
const p = (lessonId: string, status: Progress['status'], lastScreen = 0, updatedAt = T): Progress => ({ learnerId: 'me', lessonId, status, lastScreen, updatedAt });

describe('session planning and resume', () => {
  const ids = ['w1-l1', 'w1-l2', 'w1-l3', 'w1-l4'];
  it('puts the in-progress lesson first and skips finished ones', () => {
    expect(planBlocks(ids, [p('w1-l1', 'done'), p('w1-l3', 'in_progress', 2)], 3)).toEqual(['w1-l3', 'w1-l2', 'w1-l4']);
  });
  it('within 24 hours: recap, then the exact screen', () => {
    expect(resumePoint(p('w1-l3', 'in_progress', 3, T - 23 * HOUR_MS), T)).toEqual({ screen: 3, showRecap: true });
  });
  it('after 24 hours: restart the block at screen 1', () => {
    expect(resumePoint(p('w1-l3', 'in_progress', 3, T - 25 * HOUR_MS), T)).toEqual({ screen: 0, showRecap: false });
  });
  it('finished lessons stay finished', () => {
    expect(planBlocks(ids, [p('w1-l1', 'done', 5, T - 3 * DAY_MS)], 2)).toEqual(['w1-l2', 'w1-l3']);
  });
  it('a new learner gets one lesson a session', () => {
    expect(BLOCKS[DEFAULT_LENGTH]).toBe(1);
  });
  it('a session takes about 2 minutes a lesson', () => {
    expect(LENGTH_MINUTES).toEqual({ quick: 2, standard: 4, long: 6 });
  });
  it('opening one lesson: a finished one is only read again, others make a session of one', () => {
    const done = new Set(['w1-l1']);
    expect(lessonRequest(null, ids, done)).toEqual({ kind: 'none' });
    expect(lessonRequest('w1-l1', ids, done)).toEqual({ kind: 'reread', lessonId: 'w1-l1' });
    expect(lessonRequest('w1-l3', ids, done)).toEqual({ kind: 'single', lessonId: 'w1-l3' });
    expect(lessonRequest('no-such-lesson', ids, done)).toEqual({ kind: 'unknown' });
  });
  it('carries on with the next unfinished lesson after the one just finished', () => {
    expect(nextAfter(ids, new Set(['w1-l1']), 'w1-l1')).toBe('w1-l2');
    // Opened out of order: on to 4, not back to 1.
    expect(nextAfter(ids, new Set(['w1-l3']), 'w1-l3')).toBe('w1-l4');
    expect(nextAfter(ids, new Set(['w1-l1', 'w1-l2']), 'w1-l1')).toBe('w1-l3');
    // Nothing left after it: back to the first one that was missed.
    expect(nextAfter(ids, new Set(['w1-l1', 'w1-l3', 'w1-l4']), 'w1-l4')).toBe('w1-l2');
    expect(nextAfter(ids, new Set(ids), 'w1-l4')).toBeUndefined();
    // A resumed wrap-up doesn't know the last lesson.
    expect(nextAfter(ids, new Set(['w1-l1']))).toBe('w1-l2');
  });
  it('knows when a session follows straight on from another', () => {
    const s: Session = { id: 'a', learnerId: 'me', startedAt: T - HOUR_MS, endedAt: T - 1000, lengthChoice: 'quick', blocksDone: 1, ended: 'finished' };
    expect(carryingOn([], T)).toBe(false);
    expect(carryingOn([{ ...s, endedAt: undefined, ended: undefined }], T)).toBe(false);
    expect(carryingOn([s], T)).toBe(true);
    expect(carryingOn([{ ...s, endedAt: T - MUTE_TIP_MS }], T)).toBe(false);
  });
  it('open sessions are resumable for 24 hours', () => {
    const s: Session = { id: 'a', learnerId: 'me', startedAt: T - 2 * HOUR_MS, lastActiveAt: T - HOUR_MS, lengthChoice: 'quick', blocksDone: 0 };
    expect(isResumable(s, T)).toBe(true);
    expect(isResumable({ ...s, lastActiveAt: T - 25 * HOUR_MS }, T)).toBe(false);
  });
});

describe('metrics and streaks', () => {
  const sess = (startedAt: number, ended?: Session['ended'], extra: Partial<Session> = {}): Session => ({
    id: String(startedAt),
    learnerId: 'me',
    startedAt,
    endedAt: ended ? startedAt + 10 * 60000 : undefined,
    lengthChoice: 'standard',
    blocksDone: 1,
    ended,
    ...extra,
  });
  it('counts stopped-at-boundary as finished', () => {
    const m = computeMetrics([sess(T - 3 * HOUR_MS, 'stopped_at_boundary'), sess(T - 2 * HOUR_MS, 'finished'), sess(T - HOUR_MS, 'interrupted')], [], T);
    expect(m.completionRate).toBe(67);
    expect(m.endedAtBoundary).toBe(1);
    expect(m.interrupted).toBe(1);
    expect(m.minutesThisWeek).toBe(30);
  });
  it('shows no streak below 2 days', () => {
    expect(visibleStreak([sess(T, 'finished')], T)).toBeNull();
    const two = [sess(T - DAY_MS, 'finished'), sess(T, 'stopped_at_boundary')];
    expect(streakDays(two, T)).toBe(2);
    expect(visibleStreak(two, T)).toBe(2);
  });
  it('formats rand with a space separator', () => {
    expect(formatRand(1499)).toBe('R1 499');
  });
});
