import type { Session } from './types.ts';
import { DAY_MS, dayKey } from './time.ts';

/** Consecutive days (ending today or yesterday) with a finished session. */
export function streakDays(sessions: Session[], at: number): number {
  const days = new Set(
    sessions
      .filter((s) => s.ended === 'finished' || s.ended === 'stopped_at_boundary')
      .map((s) => dayKey(s.endedAt ?? s.startedAt)),
  );
  let cursor = at;
  if (!days.has(dayKey(cursor))) cursor -= DAY_MS;
  let n = 0;
  while (days.has(dayKey(cursor))) {
    n++;
    cursor -= DAY_MS;
  }
  return n;
}

/** Streaks only show from 2 days: lead with badges, not things to lose. */
export function visibleStreak(sessions: Session[], at: number): number | null {
  const n = streakDays(sessions, at);
  return n >= 2 ? n : null;
}
