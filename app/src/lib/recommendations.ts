/** Suggestions are editorial links, never prerequisites or access controls. */
const NEXT_COURSES: Record<string, readonly string[]> = {
  'beginner-ai': ['ai-words', 'stay-safe', 'ai-small-business', 'ai-at-work'],
  'ai-words': ['beginner-ai', 'ai-periodic-table', 'ai-at-work'],
  'stay-safe': ['beginner-ai', 'whatsapp-business', 'ai-at-work'],
  'ai-small-business': ['whatsapp-business', 'side-hustle', 'stay-safe'],
  'ai-periodic-table': ['ai-at-work', 'ai-small-business', 'stay-safe'],
  'ai-at-work': ['stay-safe', 'ai-small-business', 'ai-words'],
  'side-hustle': ['whatsapp-business', 'ai-small-business', 'stay-safe'],
  'whatsapp-business': ['ai-small-business', 'stay-safe', 'side-hustle'],
};

type Course = { id: string; title: string };
type Lesson = { id: string; courseId: string };

/** A course with no published lessons is not complete (nor a viable recommendation). */
export function isCourseComplete(id: string, lessons: readonly Lesson[], done: ReadonlySet<string>): boolean {
  const own = lessons.filter((lesson) => lesson.courseId === id);
  return own.length > 0 && own.every((lesson) => done.has(lesson.id));
}

export function recommendedCourses<T extends Course>(
  sourceId: string,
  courses: readonly T[],
  lessons: readonly Lesson[],
  done: ReadonlySet<string>,
): T[] {
  if (!courses.some((course) => course.id === sourceId) || !isCourseComplete(sourceId, lessons, done)) return [];
  return (NEXT_COURSES[sourceId] ?? []).flatMap((id) => {
    const candidate = courses.find((course) => course.id === id);
    return candidate && id !== sourceId && lessons.some((lesson) => lesson.courseId === id) && !isCourseComplete(id, lessons, done)
      ? [candidate]
      : [];
  });
}
