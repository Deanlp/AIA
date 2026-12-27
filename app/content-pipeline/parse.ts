import type { Lesson, LessonQuestion, WeekInfo } from './types.ts';

export const HOOK_MAX_WORDS = 40;
export const SCREEN_MAX_WORDS = 60;
/** A slow, careful reader. Most people finish sooner than the time a lesson shows. */
export const WORDS_PER_MINUTE = 100;
export const LEAST_MINUTES = 2;

/** Count words the learner reads: strips Markdown markers first. */
export function countWords(text: string): number {
  const plain = text.replace(/[*_`#>]/g, ' ').replace(/\[(.*?)\]\(.*?\)/g, '$1').trim();
  if (!plain) return 0;
  return plain.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** The most minutes a lesson may claim: its text, question and answers at a slow pace. "Try it" is optional and timed apart. */
export function mostMinutes(raw: Pick<RawLesson, 'hook' | 'teach' | 'check'>): number {
  const read = [raw.hook, ...(raw.teach ?? []), raw.check?.q, ...(raw.check?.options ?? [])];
  const words = read.reduce((sum, text) => sum + countWords(text ?? ''), 0);
  return Math.max(LEAST_MINUTES, Math.ceil(words / WORDS_PER_MINUTE));
}

/* Raw shapes of the course pack JSON (content/courses/<id>.json). */
export interface RawCheck {
  q: string;
  options: string[];
  correct: number;
  why: Record<string, string>;
}
export interface RawLesson {
  id: string;
  title: string;
  minutes: number;
  outcome: string;
  hook: string;
  teach: string[];
  check: RawCheck;
  try?: string | null;
  recap: string;
  task?: boolean;
  /** Never offered as a fast track card: everyone reads it. */
  readInFull?: boolean;
}
export interface RawWeek {
  week: number;
  theme: string;
  intro: string;
  badge: { id: string; name: string; line: string };
  lessons: RawLesson[];
}
export interface RawCourse {
  id: string;
  title: string;
  level: string;
  audience: string;
  description: string;
  prerequisites: string[];
  /** Learners can go through a card per lesson and skip what they know. */
  fastTrack?: boolean;
  weeks: RawWeek[];
}

const LETTERS = 'ABCD';

/** A question as the app uses it: options with letter keys. */
export function toQuestion(id: string, at: { lessonId: string; courseId: string; week: number }, c: RawCheck): LessonQuestion {
  return {
    id,
    lessonId: at.lessonId,
    courseId: at.courseId,
    week: at.week,
    question: c.q,
    options: (c.options ?? []).map((text, i) => ({ key: LETTERS[i] ?? String(i), text })),
    correct: LETTERS[c.correct] ?? '?',
    why: Object.fromEntries(Object.entries(c.why ?? {}).map(([i, s]) => [LETTERS[Number(i)] ?? i, s])),
  };
}

/** Rules for every question, in a lesson or a topic. */
export function validateCheck(c: RawCheck | undefined): string[] {
  const p: string[] = [];
  if (!c || !c.q) return ['no Check'];
  if (!Array.isArray(c.options) || c.options.length < 2 || c.options.length > 4) p.push('Check needs 2 to 4 options');
  if (!(Number.isInteger(c.correct) && c.correct >= 0 && c.correct < (c.options?.length ?? 0))) p.push('Check: "correct" must point at an option');
  (c.options ?? []).forEach((_, i) => {
    if (i !== c.correct && !c.why?.[String(i)]?.trim()) p.push(`Check: wrong option ${LETTERS[i]} has no "why"`);
  });
  const qw = countWords(c.q);
  if (qw > SCREEN_MAX_WORDS) p.push(`Check question has ${qw} words (max ${SCREEN_MAX_WORDS})`);
  return p;
}

export function toLesson(courseId: string, week: RawWeek, raw: RawLesson, n: number): Lesson {
  const qid = `${raw.id}-q1`;
  const c = raw.check;
  const question: LessonQuestion | null = c ? toQuestion(qid, { lessonId: raw.id, courseId, week: week.week }, c) : null;
  const screens = [{ kind: 'hook' as const, body: raw.hook ?? '' }, ...(raw.teach ?? []).map((body) => ({ kind: 'teach' as const, body }))];
  const tryIt = raw.try?.trim() ? raw.try : null;
  return {
    id: raw.id,
    courseId,
    week: week.week,
    n,
    theme: week.theme,
    title: raw.title,
    minutes: raw.minutes,
    outcome: raw.outcome,
    task: Boolean(raw.task),
    ...(raw.readInFull ? { readInFull: true } : {}),
    recap: raw.recap ?? '',
    reviewQuestionIds: question ? [qid] : [],
    question,
    screens,
    tryIt,
    screenCount: screens.length + (question ? 1 : 0) + (tryIt ? 1 : 0),
  };
}

/** Template rules for every lesson. Returns human-readable problems; empty means valid. */
export function validateLesson(raw: RawLesson): string[] {
  const p: string[] = [];
  if (!raw.id) p.push('missing id');
  if (!raw.title) p.push('missing title');
  if (!raw.outcome) p.push('missing outcome');
  if (!(raw.minutes >= 1 && raw.minutes <= 10)) p.push('minutes should be 1 to 10');
  else if (raw.minutes > mostMinutes(raw)) p.push(`says ${raw.minutes} minutes, but its words take about ${mostMinutes(raw)}`);
  const hw = countWords(raw.hook ?? '');
  if (!hw) p.push('no Hook');
  if (hw > HOOK_MAX_WORDS) p.push(`Hook has ${hw} words (max ${HOOK_MAX_WORDS})`);
  const teach = raw.teach ?? [];
  if (teach.length < 2 || teach.length > 4) p.push(`has ${teach.length} Teach screens (needs 2 to 4)`);
  teach.forEach((t, i) => {
    const w = countWords(t);
    if (w === 0) p.push(`Teach screen ${i + 1} is empty`);
    if (w > SCREEN_MAX_WORDS) p.push(`Teach screen ${i + 1} has ${w} words (max ${SCREEN_MAX_WORDS})`);
  });
  p.push(...validateCheck(raw.check));
  if (raw.try && countWords(raw.try) > SCREEN_MAX_WORDS) p.push(`Try it has ${countWords(raw.try)} words (max ${SCREEN_MAX_WORDS})`);
  if (!raw.recap?.trim()) p.push('no Recap');
  return p;
}

export function validateWeek(w: RawWeek): string[] {
  const p: string[] = [];
  if (!w.theme) p.push('missing theme');
  if (!w.badge?.id || !w.badge?.name || !w.badge?.line) p.push('badge needs id, name and line');
  if ((w.lessons ?? []).length === 0) p.push('has no lessons');
  return p;
}

export function weekInfo(w: RawWeek): WeekInfo {
  return { week: w.week, theme: w.theme, intro: w.intro, badge: w.badge };
}
