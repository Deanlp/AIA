import type { LengthChoice, Progress, Session } from './types.ts';
import { DAY_MS } from './time.ts';

export const BLOCKS: Record<LengthChoice, number> = { quick: 2, standard: 3, long: 4 };
export const LENGTH_LABEL: Record<LengthChoice, string> = { quick: 'Quick', standard: 'Standard', long: 'Long' };
export const LENGTH_MINUTES: Record<LengthChoice, number> = { quick: 10, standard: 15, long: 20 };

export const RESUME_WINDOW_MS = DAY_MS;

/** The lesson to continue: the most recently touched in-progress lesson. */
export function currentLesson(progress: Progress[]): Progress | undefined {
  return progress
    .filter((p) => p.status === 'in_progress')
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
}

/**
 * Lessons for the next `count` blocks: the in-progress lesson first, then the next
 * not-done ready lessons in course order. Drafts never appear (orderedReadyIds has none).
 */
export function planBlocks(orderedReadyIds: string[], progress: Progress[], count: number): string[] {
  const status = new Map(progress.map((p) => [p.lessonId, p.status]));
  const current = currentLesson(progress)?.lessonId;
  const out: string[] = [];
  if (current && orderedReadyIds.includes(current)) out.push(current);
  for (const id of orderedReadyIds) {
    if (out.length >= count) break;
    if (out.includes(id)) continue;
    if (status.get(id) === 'done') continue;
    out.push(id);
  }
  return out.slice(0, count);
}

export interface ResumePoint {
  screen: number;
  showRecap: boolean;
}

/**
 * Resume rules: back within 24 hours -> recap, then the exact screen.
 * Away longer -> restart the current block at screen 1 (index 0). Finished blocks stay finished.
 */
export function resumePoint(p: Progress | undefined, at: number): ResumePoint {
  if (!p || p.status !== 'in_progress') return { screen: 0, showRecap: false };
  if (at - p.updatedAt <= RESUME_WINDOW_MS) return { screen: p.lastScreen, showRecap: true };
  return { screen: 0, showRecap: false };
}

/** A session left open is either resumable (within 24h) or counted as interrupted. */
export function openSession(sessions: Session[]): Session | undefined {
  return [...sessions].reverse().find((s) => !s.ended);
}

export function isResumable(s: Session, at: number): boolean {
  return at - (s.lastActiveAt ?? s.startedAt) <= RESUME_WINDOW_MS;
}
