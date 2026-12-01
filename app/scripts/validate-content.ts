import { loadCourse } from '../content-pipeline/load.ts';

const { lessons, errors } = loadCourse(new URL('../content/lessons', import.meta.url).pathname);
const ready = lessons.filter((l) => l.status === 'ready').length;
if (errors.length) {
  console.error(`Lesson validation failed:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`${lessons.length} lessons OK (${ready} ready, ${lessons.length - ready} draft).`);
