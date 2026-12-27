import type { Progress, Session } from './types.ts';
import { DAY_MS, dayKey } from './time.ts';

/** A rest day keeps a streak alive. One is allowed in any 7 days in a row. */
export const REST_DAY_EVERY = 7;

/** Each time the learner finished a session or a lesson. A finished lesson counts however its session was closed. */
export function finishedTimes(sessions: Session[], progress: Progress[]): number[] {
  return [
    ...sessions.filter((s) => s.ended === 'finished' || s.ended === 'stopped_at_boundary').map((s) => s.endedAt ?? s.startedAt),
    ...progress.filter((p) => p.status === 'done' && p.updatedAt > 0).map((p) => p.updatedAt),
  ].sort((a, b) => a - b);
}

/** Local dates (YYYY-MM-DD) with a finished session or lesson. */
export function learnedDays(sessions: Session[], progress: Progress[]): Set<string> {
  return new Set(finishedTimes(sessions, progress).map(dayKey));
}

export interface StreakInfo {
  /** Days learned in the streak. Rest days don't count. */
  days: number;
  /** True when a rest day inside the last 7 days is keeping the streak alive. */
  restUsed: boolean;
}

/**
 * Days in a row with learning, ending today or yesterday (today may still come).
 * One missed day in any 7 is a rest day: it doesn't add to the streak and doesn't break it.
 * Two misses in a row, or two inside 7 days, end the streak.
 */
export function streakFromDays(days: Set<string>, at: number): StreakInfo {
  let cursor = at;
  if (!days.has(dayKey(cursor))) cursor -= DAY_MS;
  let n = 0;
  let step = 0;
  let lastRest = -Infinity;
  let restUsed = false;
  // A run can't be longer than the learned days plus their rest days.
  const limit = days.size * 2 + 2;
  while (step < limit) {
    if (days.has(dayKey(cursor))) {
      n++;
    } else {
      if (step - lastRest < REST_DAY_EVERY) break;
      // It's only a rest day if there was learning the day before it.
      if (!days.has(dayKey(cursor - DAY_MS))) break;
      lastRest = step;
      if (step < REST_DAY_EVERY) restUsed = true;
    }
    cursor -= DAY_MS;
    step++;
  }
  return { days: n, restUsed: n > 0 && restUsed };
}

/** The words after "N-day streak." on Rewards. Only someone who hasn't learned today yet is asked to. */
export function streakNote({ restUsed }: StreakInfo, learnedToday: boolean): string {
  if (!restUsed) return "One rest day a week won't break it.";
  return learnedToday ? "You've had this week's rest day, and you've learned today." : "You've had this week's rest day, so learn today to keep it going.";
}

/** Consecutive days (ending today or yesterday) with a finished session or lesson, allowing a weekly rest day. */
export function streakDays(sessions: Session[], progress: Progress[], at: number): number {
  return streakFromDays(learnedDays(sessions, progress), at).days;
}

/** Streaks only show from 2 days: lead with badges, not things to lose. */
export function visibleStreak(sessions: Session[], progress: Progress[], at: number): number | null {
  const n = streakDays(sessions, progress, at);
  return n >= 2 ? n : null;
}

/** Days both buddies learned, as a streak with the same rest-day rule. */
export function sharedStreak(mine: Iterable<string>, theirs: Iterable<string>, at: number): number {
  const a = new Set(mine);
  const both = new Set([...theirs].filter((d) => a.has(d)));
  return streakFromDays(both, at).days;
}
