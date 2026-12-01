declare module 'virtual:course-index' {
  import type { LessonMeta } from '../content-pipeline/types.ts';
  export const lessons: LessonMeta[];
}
