import { loadCourses } from '../content-pipeline/load.ts';

const { courses, lessons, errors } = loadCourses(new URL('../content', import.meta.url).pathname);
if (errors.length) {
  console.error(`Lesson validation failed:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`${courses.length} courses, ${lessons.length} lessons OK.`);
for (const c of courses) console.log(`  ${c.id}: ${c.weekCount} weeks, ${c.lessonCount} lessons`);
