import { readFileSync } from 'node:fs';
import { loadCourses } from '../content-pipeline/load.ts';
import { FAIR_COURSES, quizFairness } from '../content-pipeline/fairness.ts';
import type { RawCourse } from '../content-pipeline/parse.ts';

const { courses, lessons, masters, errors, warnings } = loadCourses(new URL('../content', import.meta.url).pathname);
if (errors.length) {
  console.error(`Lesson validation failed:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`${courses.length} courses, ${lessons.length} lessons OK.`);
console.log(`${masters.length} Master this topics OK${masters.length ? `: ${masters.map((m) => m.title).join(', ')}` : ''}.`);
for (const w of warnings) console.warn(`  Check: ${w}`);
for (const c of courses) console.log(`  ${c.id}: ${c.weekCount} weeks, ${c.lessonCount} lessons`);

console.log('\nQuiz fairness: how often the right answer stands out by length');
let unfair = false;
for (const c of courses) {
  const raw = JSON.parse(readFileSync(new URL(`../content/courses/${c.id}.json`, import.meta.url), 'utf8')) as RawCourse;
  const f = quizFairness(raw);
  const enforced = FAIR_COURSES.includes(c.id);
  console.log(`  ${c.id}: longest in ${f.longest} of ${f.quizzes}, shortest in ${f.shortest} of ${f.quizzes}${enforced ? '' : ' (not enforced yet)'}`);
  for (const p of f.problems) console.log(`    - ${p}`);
  if (enforced && f.problems.length) unfair = true;
}
if (unfair) {
  console.error('\nQuiz fairness failed. Even out the answers above, so length gives nothing away.');
  process.exit(1);
}
