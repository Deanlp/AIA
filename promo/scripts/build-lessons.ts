/**
 * Reads the app's course pack (../app/content) with the app's own loader and validator, and writes
 * the promo data for every lesson: hook, the first teaching screen and the recap.
 */
import { writeFileSync } from 'node:fs';
import { loadCourses } from '../../app/content-pipeline/load.ts';

const dir = new URL('../../app/content', import.meta.url).pathname;
const { courses, lessons, errors } = loadCourses(dir);
if (errors.length) {
  console.error(`Lesson validation failed:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}

const out = lessons.map((l) => {
  const c = courses.find((x) => x.id === l.courseId)!;
  return {
    id: l.id,
    courseId: l.courseId,
    course: c.title.split(':')[0] ?? c.title,
    week: l.week,
    n: l.n,
    theme: l.theme,
    title: l.title,
    minutes: l.minutes,
    hook: l.screens.find((s) => s.kind === 'hook')?.body ?? '',
    teach: l.screens.find((s) => s.kind === 'teach')?.body ?? '',
    recap: l.recap,
  };
});

writeFileSync(new URL('../src/lessons.generated.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(`${out.length} lesson clips ready across ${courses.length} courses.`);
