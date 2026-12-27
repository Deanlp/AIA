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
  /** Shown after any answer, right or wrong. Master this questions only. */
  tip?: string;
  /** The Master this topic it belongs to, when it isn't a lesson's question. */
  topicId?: string;
}

export interface TextScreen {
  kind: 'hook' | 'teach';
  body: string;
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
  /** Learners can go through a card per lesson and skip what they know. */
  fastTrack?: boolean;
  weekCount: number;
  lessonCount: number;
  weeks: WeekInfo[];
}

/** Light metadata bundled into the app so menus, resume and reviews work without fetching a week. */
export interface LessonMeta {
  /** Globally unique lesson id (the course pack guarantees this). */
  id: string;
  courseId: string;
  week: number;
  /** Position inside the week, starting at 1 */
  n: number;
  theme: string;
  title: string;
  minutes: number;
  outcome: string;
  /** A real task; teach screens show as steps. */
  task: boolean;
  /** Never offered as a fast track card: everyone reads it. */
  readInFull?: boolean;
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

/* Master this: in-depth topics (content/masters/<id>.json). */

/** One turn of a request that grows: what is added, what the AI writes back, and what to notice. */
export interface BuildTurn {
  add?: string;
  answer: string;
  note: string;
  /** The button that leads to the next turn. */
  next?: string;
  good?: boolean;
}

export type MasterScreen =
  | { kind: 'build'; heading: string; askLabel: string; ask: string; replyLabel: string; turns: BuildTurn[] }
  | { kind: 'check'; heading: string; text?: string; replyLabel?: string; answer?: string; question: LessonQuestion }
  | { kind: 'prompts'; heading: string; text: string; fillHeading: string; fillText: string; jobs: { name: string; prompt: string }[] }
  | { kind: 'ticks'; heading: string; text: string; items: string[]; all: string; some: string }
  | { kind: 'task'; heading: string; text: string; hint: string; items: string[] };

export interface MasterStep {
  /** "master-<topic>-<1 to 4>". Saved as progress, so it never changes. */
  id: string;
  title: string;
  summary: string;
  minutes: number;
  screens: MasterScreen[];
  /** The last check, in the last step only. */
  final?: { pass: number; questions: LessonQuestion[] };
}

export interface MasterTopic {
  id: string;
  /** The course and week it grows from. */
  courseId: string;
  week: number;
  title: string;
  promise: string;
  /** Lessons whose recap offers this topic. */
  lessons: string[];
  /** Shown as advice, never a lock. */
  bestAfter: string[];
  /** The lesson whose "Session done" offers it. */
  offerAfter: string;
  /** The last day a person checked the facts, YYYY-MM-DD. */
  checkedOn: string;
  sources: string[];
  badge: { id: string; name: string; line: string };
  steps: MasterStep[];
}
