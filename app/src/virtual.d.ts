declare module 'virtual:course-index' {
  import type { CourseMeta, LessonMeta } from '../content-pipeline/types.ts';
  export const courses: CourseMeta[];
  export const lessons: LessonMeta[];
}
