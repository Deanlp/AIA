import { COMEBACK_DAYS, LESSON_STEPS, STREAK_STEPS } from './badges.ts';
import { courses, courseLessons, lessonMeta } from './course.ts';
import { isMasterId } from './masters.ts';
import { streakDays } from './streak.ts';
import { DAY_MS } from './time.ts';
import type { Progress, Session } from './types.ts';

const finished = (s: Session) => s.ended === 'finished' || s.ended === 'stopped_at_boundary';
const endOf = (s: Session) => s.endedAt ?? s.startedAt;

/**
 * Habit and course badges that the learner's history qualifies for.
 * Worked out from what is already stored, so existing learners get the ones they've earned too.
 * Sharp mind, Proud of it and the buddy badges are awarded when they happen, not here.
 */
export function habitBadges(sessions: Session[], progress: Progress[], at: number): string[] {
  const out: string[] = [];
  const streak = streakDays(sessions, at);
  for (const n of STREAK_STEPS) if (streak >= n) out.push(`streak-${n}`);

  const done = new Set(progress.filter((p) => p.status === 'done' && !isMasterId(p.lessonId)).map((p) => p.lessonId));
  for (const n of LESSON_STEPS) if (done.size >= n) out.push(`lessons-${n}`);

  for (const c of courses) {
    const ls = courseLessons(c.id);
    if (ls.length > 0 && ls.every((l) => done.has(l.id))) out.push(`course-${c.id}`);
  }

  const touched = new Set([...done].map((id) => lessonMeta(id)?.courseId).filter(Boolean));
  if (touched.size >= 3) out.push('explorer');

  const ends = sessions.filter(finished).map(endOf).sort((a, b) => a - b);
  if (ends.some((t, i) => i > 0 && t - ends[i - 1]! >= COMEBACK_DAYS * DAY_MS)) out.push('comeback');

  const hours = ends.map((t) => new Date(t).getHours());
  if (hours.some((h) => h < 8)) out.push('early-bird');
  if (hours.some((h) => h >= 20)) out.push('night-owl');
  return out;
}
