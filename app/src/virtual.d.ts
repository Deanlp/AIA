declare module 'virtual:course-index' {
  import type { CourseMeta, LessonMeta } from '../content-pipeline/types.ts';
  export const courses: CourseMeta[];
  export const lessons: LessonMeta[];
}
declare module 'virtual:masters' {
  import type { MasterTopic } from '../content-pipeline/types.ts';
  export const masters: MasterTopic[];
}
