import type { ReviewItem, Session } from './types.ts';
import { DAY_MS } from './time.ts';

export interface Metrics {
  sessionsStarted: number;
  completionRate: number | null;
  endedAtBoundary: number;
  finishedAllBlocks: number;
  interrupted: number;
  resumedWithin24h: number;
  resumeRate: number | null;
  reviewAccuracy7d: number | null;
  reviewsAnswered7d: number;
  minutesThisWeek: number;
}

const pct = (a: number, b: number) => (b === 0 ? null : Math.round((a / b) * 100));

/** All computed on the device. Nothing is sent anywhere. */
export function computeMetrics(sessions: Session[], reviews: ReviewItem[], at: number): Metrics {
  const closed = sessions.filter((s) => s.ended);
  const finishedAllBlocks = closed.filter((s) => s.ended === 'finished').length;
  const endedAtBoundary = closed.filter((s) => s.ended === 'stopped_at_boundary').length;
  const interrupted = closed.filter((s) => s.ended === 'interrupted').length;
  const resumedWithin24h = sessions.filter((s) => s.resumedAt).length;
  const recent = reviews.filter((r) => r.lastReviewedAt && at - r.lastReviewedAt <= 7 * DAY_MS);
  const weekAgo = at - 7 * DAY_MS;
  const minutes = sessions
    .filter((s) => s.startedAt >= weekAgo)
    .reduce((sum, s) => {
      const end = s.endedAt ?? s.lastActiveAt ?? s.startedAt;
      return sum + Math.max(0, Math.min(end - s.startedAt, 45 * 60 * 1000)) / 60000;
    }, 0);
  return {
    sessionsStarted: sessions.length,
    completionRate: pct(finishedAllBlocks + endedAtBoundary, closed.length),
    endedAtBoundary,
    finishedAllBlocks,
    interrupted,
    resumedWithin24h,
    resumeRate: pct(resumedWithin24h, resumedWithin24h + interrupted),
    reviewAccuracy7d: pct(recent.filter((r) => r.lastResult === 'correct').length, recent.length),
    reviewsAnswered7d: recent.length,
    minutesThisWeek: Math.round(minutes),
  };
}
