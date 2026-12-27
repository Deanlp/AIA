import { courses, nextUnfinishedLesson } from './course.ts';

/** AI Basics comes first for everyone who hasn't done it. */
const START = 'beginner-ai';

/** The course that goes best after each one. AI Basics leads to the course the learner's goal points to. */
const AFTER: Record<string, string> = {
  'everyday-ai': 'stay-safe',
  'stay-safe': 'ai-words',
  'ai-words': 'stay-safe',
  'ai-at-work': 'ai-small-business',
  'side-hustle': 'whatsapp-business',
  'ai-small-business': 'whatsapp-business',
  'whatsapp-business': 'ai-small-business',
};

const FOR_GOAL: Record<string, string> = { business: 'ai-small-business', work: 'ai-at-work' };
const afterBasics = (goal: string | undefined) => FOR_GOAL[goal ?? ''] ?? 'everyday-ai';

/**
 * The course to carry on with after `courseId`: never one with nothing left to do.
 * `covered` are the lessons that are done, or that the learner said they know. Undefined once every other course is finished.
 */
export function nextCourse(courseId: string, goal: string | undefined, covered: Set<string>): string | undefined {
  const order = [START, courseId === START ? afterBasics(goal) : AFTER[courseId], afterBasics(goal), ...courses.map((c) => c.id)];
  return order.find((id) => id !== undefined && id !== courseId && nextUnfinishedLesson(id, covered) !== undefined);
}
