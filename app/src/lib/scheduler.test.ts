import { describe, expect, it } from 'vitest';
import { INTERVALS, nextInterval, pickWarmup, scheduleAnswer } from './scheduler.ts';
import { DAY_MS } from './time.ts';
import type { ReviewItem } from './types.ts';

const T0 = Date.UTC(2026, 11, 1, 18, 0);

describe('review scheduler', () => {
  it('first meeting schedules the question for tomorrow', () => {
    const r = scheduleAnswer(undefined, 'me', 'q1', 'correct', T0);
    expect(r.intervalDays).toBe(1);
    expect(r.nextDue).toBe(T0 + DAY_MS);
  });

  it('questions return at 1, 3 and 7 days when answered correctly', () => {
    let item = scheduleAnswer(undefined, 'me', 'q1', 'correct', T0);
    const returns: number[] = [item.intervalDays];
    let at = item.nextDue;
    for (let i = 0; i < 2; i++) {
      item = scheduleAnswer(item, 'me', 'q1', 'correct', at);
      returns.push(item.intervalDays);
      at = item.nextDue;
    }
    expect(returns).toEqual([1, 3, 7]);
  });

  it('climbs the full ladder 1 -> 3 -> 7 -> 14 -> 30 and stays at 30', () => {
    expect(INTERVALS).toEqual([1, 3, 7, 14, 30]);
    expect(nextInterval(1, true)).toBe(3);
    expect(nextInterval(3, true)).toBe(7);
    expect(nextInterval(7, true)).toBe(14);
    expect(nextInterval(14, true)).toBe(30);
    expect(nextInterval(30, true)).toBe(30);
  });

  it('a wrong answer resets the interval to 1 day', () => {
    const item: ReviewItem = { learnerId: 'me', questionId: 'q1', intervalDays: 14, nextDue: T0, lastResult: 'correct' };
    const r = scheduleAnswer(item, 'me', 'q1', 'wrong', T0);
    expect(r.intervalDays).toBe(1);
    expect(r.nextDue).toBe(T0 + DAY_MS);
    expect(r.lastResult).toBe('wrong');
    expect(nextInterval(7, false)).toBe(1);
  });

  it('warm-up takes due items oldest first, max 5, and mixes weeks', () => {
    const mk = (id: string, daysAgo: number): ReviewItem => ({
      learnerId: 'me',
      questionId: id,
      intervalDays: 1,
      nextDue: T0 - daysAgo * DAY_MS,
      lastResult: 'correct',
    });
    const items = [mk('w1-a', 6), mk('w1-b', 5), mk('w1-c', 4), mk('w2-a', 3), mk('w2-b', 2), mk('w3-a', 1), { ...mk('w1-z', 0), nextDue: T0 + DAY_MS }];
    const weekOf = (id: string) => Number(id[1]);
    const picked = pickWarmup(items, T0, weekOf);
    expect(picked).toHaveLength(5);
    expect(picked.map((i) => i.questionId)).not.toContain('w3-a'); // 6th oldest is left out
    expect(picked.map((i) => i.questionId)).not.toContain('w1-z'); // not due yet
    expect(picked.map((i) => i.questionId)).toEqual(['w1-a', 'w2-a', 'w1-b', 'w2-b', 'w1-c']);
  });

  it('returns nothing when no reviews are due', () => {
    const item: ReviewItem = { learnerId: 'me', questionId: 'q', intervalDays: 3, nextDue: T0 + DAY_MS, lastResult: 'correct' };
    expect(pickWarmup([item], T0, () => 1)).toEqual([]);
  });

  it('a skipped review brings back only the questions that were not answered', () => {
    const mk = (id: string): ReviewItem => ({ learnerId: 'me', questionId: id, intervalDays: 3, nextDue: T0 - DAY_MS, lastResult: 'correct' });
    const [first, ...skipped] = pickWarmup([mk('w1-a'), mk('w1-b'), mk('w1-c')], T0, () => 1);
    // One answered, then "Skip review": nothing is saved for the rest.
    const saved = [scheduleAnswer(first, 'me', first!.questionId, 'correct', T0), ...skipped];
    expect(pickWarmup(saved, T0 + DAY_MS, () => 1).map((i) => i.questionId)).toEqual(['w1-b', 'w1-c']);
  });
});
