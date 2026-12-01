import type { AnswerResult, ReviewItem } from './types.ts';
import { DAY_MS } from './time.ts';

/** Spaced-review ladder in days. */
export const INTERVALS = [1, 3, 7, 14, 30] as const;

export function nextInterval(current: number | null, correct: boolean): number {
  if (!correct || current === null) return INTERVALS[0];
  const idx = INTERVALS.findIndex((d) => d >= current);
  if (idx === -1) return INTERVALS[INTERVALS.length - 1]!;
  // current matches a rung: step up; otherwise snap to the next rung up.
  const rung = INTERVALS[idx]!;
  if (rung === current) return INTERVALS[Math.min(idx + 1, INTERVALS.length - 1)]!;
  return rung;
}

/**
 * Records an answer. The first time a learner meets a question (in a lesson) it is scheduled for
 * tomorrow whatever the result. In reviews: correct moves 1 -> 3 -> 7 -> 14 -> 30, wrong resets to 1.
 */
export function scheduleAnswer(
  existing: ReviewItem | undefined,
  learnerId: string,
  questionId: string,
  result: AnswerResult,
  at: number,
): ReviewItem {
  const correct = result === 'correct';
  const intervalDays = existing ? nextInterval(existing.intervalDays, correct) : INTERVALS[0];
  return {
    learnerId,
    questionId,
    intervalDays,
    nextDue: at + intervalDays * DAY_MS,
    lastResult: result,
    lastReviewedAt: at,
  };
}

export function isDue(item: ReviewItem, at: number): boolean {
  return item.nextDue <= at;
}

/**
 * Picks the warm-up: due items, oldest first, at most `max`, then interleaved by week so
 * consecutive questions come from different weeks where possible.
 */
export function pickWarmup(
  items: ReviewItem[],
  at: number,
  weekOf: (questionId: string) => number | string,
  max = 5,
): ReviewItem[] {
  const due = items
    .filter((i) => isDue(i, at))
    .sort((a, b) => a.nextDue - b.nextDue || a.questionId.localeCompare(b.questionId))
    .slice(0, max);
  const byWeek = new Map<number | string, ReviewItem[]>();
  for (const i of due) {
    const w = weekOf(i.questionId);
    byWeek.set(w, [...(byWeek.get(w) ?? []), i]);
  }
  const queues = [...byWeek.values()];
  const mixed: ReviewItem[] = [];
  while (mixed.length < due.length) {
    for (const q of queues) {
      const next = q.shift();
      if (next) mixed.push(next);
    }
  }
  return mixed;
}
