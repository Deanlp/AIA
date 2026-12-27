import type { LengthChoice, Progress, Session } from './types.ts';
import { DAY_MS } from './time.ts';

export const BLOCKS: Record<LengthChoice, number> = { quick: 1, standard: 2, long: 3 };
/** One lesson a day, unless the learner picks more. */
export const DEFAULT_LENGTH: LengthChoice = 'quick';
export const LENGTH_LABEL: Record<LengthChoice, string> = { quick: 'Quick', standard: 'Standard', long: 'Long' };
/** Reading time of a lesson and its question. The content check keeps every lesson's own `minutes` honest. */
export const LESSON_MINUTES = 2;
export const LENGTH_MINUTES: Record<LengthChoice, number> = {
  quick: BLOCKS.quick * LESSON_MINUTES,
  standard: BLOCKS.standard * LESSON_MINUTES,
  long: BLOCKS.long * LESSON_MINUTES,
};

export const RESUME_WINDOW_MS = DAY_MS;

/** The mute tip asks for 15 minutes of quiet, so it isn't shown again to someone carrying straight on. */
export const MUTE_TIP_MS = 15 * 60 * 1000;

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

/**
 * The lesson to carry on with: the first unfinished one after the lesson just finished, or else the
 * first unfinished one in the course. Someone who opened lesson 5 from the list goes on to 6, not back to 2.
 */
export function nextAfter(orderedReadyIds: string[], doneIds: Set<string>, finishedId?: string): string | undefined {
  const from = finishedId ? orderedReadyIds.indexOf(finishedId) + 1 : 0;
  return [...orderedReadyIds.slice(from), ...orderedReadyIds.slice(0, from)].find((id) => !doneIds.has(id));
}

/** True when another session ended a moment ago, so this one is the learner carrying on. */
export function carryingOn(sessions: Session[], at: number): boolean {
  return sessions.some((s) => s.endedAt !== undefined && at - s.endedAt < MUTE_TIP_MS);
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

export type LessonRequest =
  | { kind: 'none' }
  | { kind: 'unknown' }
  /** Already finished: open it to read again, and change nothing that's saved. */
  | { kind: 'reread'; lessonId: string }
  /** Not finished yet: a session of just this lesson. */
  | { kind: 'single'; lessonId: string };

/** What `/session?course=…&lesson=…` asks for. `courseIds` are the lessons of the course in the address. */
export function lessonRequest(asked: string | null, courseIds: string[], doneIds: Set<string>): LessonRequest {
  if (!asked) return { kind: 'none' };
  if (!courseIds.includes(asked)) return { kind: 'unknown' };
  return { kind: doneIds.has(asked) ? 'reread' : 'single', lessonId: asked };
}
