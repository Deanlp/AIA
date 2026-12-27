/** Data model (section 5). Extra optional fields are marked v1-extension and documented in the README. */

export type ProgressStatus = 'not_started' | 'in_progress' | 'done';
export type LengthChoice = 'quick' | 'standard' | 'long';
export type SessionEnd = 'finished' | 'stopped_at_boundary' | 'interrupted';
export type ThemeChoice = 'system' | 'light' | 'dark';
export type AnswerResult = 'correct' | 'wrong';

export interface Progress {
  learnerId: string;
  lessonId: string;
  lastScreen: number;
  status: ProgressStatus;
  updatedAt: number;
}

export interface ReviewItem {
  learnerId: string;
  questionId: string;
  nextDue: number;
  intervalDays: number;
  /** null until it's answered: planned for a lesson the learner skipped on the fast track. */
  lastResult: AnswerResult | null;
  /** v1-extension: when it was last answered, for 7-day accuracy. */
  lastReviewedAt?: number;
}

export interface Session {
  id: string;
  learnerId: string;
  startedAt: number;
  lengthChoice: LengthChoice;
  blocksDone: number;
  ended?: SessionEnd;
  /** v1-extension: for minutes-per-week and resume metrics. */
  lastActiveAt?: number;
  endedAt?: number;
  /** v1-extension: set when the learner came back to this session within 24 hours. */
  resumedAt?: number;
  /** v1-extension: the course this session is in. */
  courseId?: string;
  /** v1-extension: number of blocks planned (1 for the guest first lesson). */
  blocksPlanned?: number;
}

export interface Badge {
  learnerId: string;
  badgeId: string;
  earnedAt: number;
}

/** The fast track: what the learner said about each card. A skipped lesson is never counted as done. */
export interface FastTrack {
  courseId: string;
  /** When it last changed. Between two phones, the newest one wins as a whole. */
  at: number;
  /** "I know this" */
  known: string[];
  /** "Teach me this" */
  learn: string[];
  /** Every card answered. */
  finishedAt?: number;
}

/** "How's it going?", asked once: 'asked' until it's answered. */
export type Pace = 'asked' | 'easy' | 'right' | 'much';

export interface Settings {
  learnerId: string;
  firstName?: string;
  goal: string;
  comfort: string;
  reminderTime?: string;
  theme: ThemeChoice;
  notificationsAsked: boolean;
  /** v1-extensions */
  onboarded?: boolean;
  lengthChoice?: LengthChoice;
  notificationsDenied?: boolean;
  lastReminderDay?: string;
  ratingAskedAt?: number;
  rewardsSeenAt?: number;
  downloadAsked?: boolean;
  muteTipDismissedAt?: number;
  signupStubDone?: boolean;
  /** The course the learner is on now. */
  courseId?: string;
  /** Answers right in a row, for the Sharp mind badge. */
  answerRun?: number;
  /** Buddy mode: "<id>.<secret>" for the buddy server. Only set once the learner invites or joins someone. */
  buddyAuth?: string;
  /** Buddy mode: the buddy's first name and learning days, as last seen (shown offline). */
  buddyName?: string;
  buddyDays?: string[];
  buddyCheckedAt?: number;
  fastTrack?: FastTrack;
  pace?: Pace;
}
