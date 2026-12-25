import { DAY_MS } from './time.ts';

/** Ask for a rating only when there is somewhere to rate, after a week's badge, and at most once per 30 days. */
export function canAskForRating(o: { ratingUrl: string; hasWeekBadge: boolean; askedAt?: number; now: number }): boolean {
  if (!o.ratingUrl || !o.hasWeekBadge) return false;
  return !o.askedAt || o.now - o.askedAt > 30 * DAY_MS;
}
