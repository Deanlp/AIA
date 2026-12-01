/** Shared course types: used by the build-time pipeline and by the app. */

export interface CheckOption {
  key: string; // "A", "B", ...
  text: string;
}

export interface LessonQuestion {
  id: string; // e.g. "w2-l1-q1"
  lessonId: string;
  courseId: string;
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

export interface Element {
  symbol: string;
  name: string;
  row: string;
  family: string;
}

export interface WeekInfo {
  week: number;
  theme: string;
  intro: string;
  badge: { id: string; name: string; line: string };
}

export interface CourseMeta {
  id: string;
  title: string;
  level: string;
  audience: string;
  description: string;
  prerequisites: string[];
  weekCount: number;
  lessonCount: number;
  weeks: WeekInfo[];
  credit?: string;
  elements?: Element[];
}

/** Light metadata bundled into the app so menus, resume and reviews work without fetching a week. */
export interface LessonMeta {
  /** Globally unique lesson id (the course pack guarantees this). */
  id: string;
  courseId: string;
  week: number;
  /** Position inside the week, 1..8 */
  n: number;
  theme: string;
  title: string;
  minutes: number;
  outcome: string;
  /** Lesson 8: a real task; teach screens show as steps. */
  task: boolean;
  element: string | null;
  recap: string;
  reviewQuestionIds: string[];
  question: LessonQuestion | null;
  /** Number of player screens: text screens + check + optional try-it. */
  screenCount: number;
}

/** Full lesson, delivered per course-week as /lessons/<course>/week-N.json. */
export interface Lesson extends LessonMeta {
  screens: TextScreen[];
  tryIt: string | null;
}

export interface WeekFile {
  courseId: string;
  week: number;
  lessons: Lesson[];
}

export interface CourseIndex {
  courses: CourseMeta[];
  lessons: LessonMeta[];
}
