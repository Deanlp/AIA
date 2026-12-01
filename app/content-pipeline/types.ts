/** Shared lesson types: used by the build-time pipeline and by the app. */

export type LessonStatus = 'ready' | 'draft';

export interface CheckOption {
  key: string; // "A", "B", ...
  text: string;
}

export interface LessonQuestion {
  id: string; // e.g. "w2-l1-q1"
  lessonId: string;
  week: number;
  question: string;
  options: CheckOption[];
  correct: string;
  why: Record<string, string>; // one kind sentence per wrong option
}

export interface TextScreen {
  kind: 'hook' | 'teach';
  body: string;
}

/** Light metadata bundled into the app so menus, resume and reviews work without fetching a week. */
export interface LessonMeta {
  id: string;
  week: number;
  /** Position inside the week, 1..8 */
  n: number;
  theme: string;
  title: string;
  minutes: number;
  outcome: string;
  status: LessonStatus;
  recap: string;
  reviewQuestionIds: string[];
  question: LessonQuestion | null;
  /** Number of player screens: text screens + check + optional try-it. */
  screenCount: number;
}

/** Full lesson, delivered per week as /lessons/week-N.json so weeks can be downloaded separately. */
export interface Lesson extends LessonMeta {
  screens: TextScreen[];
  tryIt: string | null;
}

export interface WeekFile {
  week: number;
  lessons: Lesson[];
}
