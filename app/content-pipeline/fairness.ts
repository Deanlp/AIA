import type { RawCheck, RawCourse } from './parse.ts';

/**
 * Quiz fairness: a learner shouldn't be able to pass by picking the longest (or the shortest) option.
 * Every course listed here must pass. New courses start off the list and only print their numbers.
 */
export const FAIR_COURSES: readonly string[] = [
  'beginner-ai',
  'everyday-ai',
  'stay-safe',
  'ai-words',
  'ai-small-business',
  'whatsapp-business',
  'ai-at-work',
  'side-hustle',
];

/** The right answer may be at most this much longer than the longest wrong answer. */
export const MAX_LENGTH_RATIO = 1.2;
/** The right answer may stand out as the longest, or as the shortest, in at most this share of a course's quizzes. */
export const MAX_STANDOUT_SHARE = 0.4;

export interface QuizFairness {
  courseId: string;
  quizzes: number;
  longest: number;
  shortest: number;
  problems: string[];
}

function optionLengths(check: RawCheck): { right: number; wrong: number[] } {
  const lengths = check.options.map((o) => o.length);
  return { right: lengths[check.correct] ?? 0, wrong: lengths.filter((_, i) => i !== check.correct) };
}

export function quizFairness(course: Pick<RawCourse, 'id' | 'weeks'>): QuizFairness {
  return questionFairness(course.id, course.weeks.flatMap((w) => w.lessons).filter((l) => l.check));
}

/** The same rules for any set of questions that belong together. */
export function questionFairness(setId: string, lessons: { id: string; check: RawCheck }[]): QuizFairness {
  const problems: string[] = [];
  let longest = 0;
  let shortest = 0;
  for (const l of lessons) {
    const { right, wrong } = optionLengths(l.check);
    const longestWrong = Math.max(...wrong);
    if (right > longestWrong) longest++;
    if (right < Math.min(...wrong)) shortest++;
    if (right > longestWrong * MAX_LENGTH_RATIO) {
      problems.push(`${l.id}: the right answer has ${right} letters, the longest wrong answer has ${longestWrong}`);
    }
  }
  const quizzes = lessons.length;
  for (const [word, count] of [['longest', longest], ['shortest', shortest]] as const) {
    if (count > quizzes * MAX_STANDOUT_SHARE) {
      problems.push(`the right answer is the ${word} option in ${count} of ${quizzes} quizzes (at most ${Math.floor(quizzes * MAX_STANDOUT_SHARE)})`);
    }
  }
  return { courseId: setId, quizzes, longest, shortest, problems };
}
