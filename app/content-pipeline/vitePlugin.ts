import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { loadCourses, toMeta, weekFileName, weekFiles } from './load.ts';

const VIRTUAL_ID = 'virtual:course-index';
const RESOLVED_ID = '\0' + VIRTUAL_ID;
const MASTERS_ID = 'virtual:masters';
const RESOLVED_MASTERS_ID = '\0' + MASTERS_ID;

/**
 * Reads content/catalogue.json + content/courses/*.json at build time.
 * - Fails the build if any lesson breaks the template rules.
 * - Exposes courses + light lesson metadata as `virtual:course-index`.
 * - Exposes the Master this topics, words included, as `virtual:masters`, so they work offline.
 * - Emits full lessons per course-week as /lessons/<course>/week-N.json (downloadable, cacheable).
 */
export function coursePlugin(contentDir = 'content'): Plugin {
  let dir = contentDir;
  let isBuild = false;

  const build = () => {
    const course = loadCourses(dir);
    if (course.errors.length) {
      const msg = `Lesson validation failed:\n  - ${course.errors.join('\n  - ')}`;
      if (isBuild) throw new Error(msg);
      console.error(msg);
    }
    return course;
  };

  return {
    name: 'smme-course',
    configResolved(cfg) {
      dir = resolve(cfg.root, contentDir);
      isBuild = cfg.command === 'build';
    },
    buildStart() {
      this.addWatchFile(dir);
      for (const w of build().warnings) console.warn(`Master this: ${w}`);
    },
    resolveId(id) {
      if (id === MASTERS_ID) return RESOLVED_MASTERS_ID;
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id === RESOLVED_MASTERS_ID) return `export const masters = ${JSON.stringify(build().masters)};`;
      if (id !== RESOLVED_ID) return undefined;
      const { courses, lessons } = build();
      return `export const courses = ${JSON.stringify(courses)};\nexport const lessons = ${JSON.stringify(lessons.map(toMeta))};`;
    },
    generateBundle() {
      for (const wf of weekFiles(build().lessons)) {
        this.emitFile({ type: 'asset', fileName: weekFileName(wf.courseId, wf.week), source: JSON.stringify(wf) });
      }
    },
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('change', (f) => {
        if (!f.startsWith(dir)) return;
        for (const id of [RESOLVED_ID, RESOLVED_MASTERS_ID]) {
          const mod = server.moduleGraph.getModuleById(id);
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use((req, res, next) => {
        const m = /^\/lessons\/([\w-]+)\/week-(\d+)\.json/.exec(req.url ?? '');
        if (!m) return next();
        const wf = weekFiles(build().lessons).find((w) => w.courseId === m[1] && w.week === Number(m[2]));
        if (!wf) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(wf));
      });
    },
  };
}
