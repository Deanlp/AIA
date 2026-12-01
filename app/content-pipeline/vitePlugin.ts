import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { loadCourse, toMeta, weekFiles } from './load.ts';

const VIRTUAL_ID = 'virtual:course-index';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

/**
 * Parses content/lessons/*.md at build time.
 * - Fails the build if a `status: ready` lesson breaks the template rules.
 * - Exposes light metadata as `virtual:course-index`.
 * - Emits full lessons per week as /lessons/week-N.json (downloadable, cacheable).
 */
export function coursePlugin(contentDir = 'content/lessons'): Plugin {
  let dir = contentDir;
  let isBuild = false;

  const build = () => {
    const course = loadCourse(dir);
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
      build();
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const { lessons } = build();
      return `export const lessons = ${JSON.stringify(lessons.map(toMeta))};`;
    },
    generateBundle() {
      const { lessons } = build();
      for (const wf of weekFiles(lessons)) {
        this.emitFile({ type: 'asset', fileName: `lessons/week-${wf.week}.json`, source: JSON.stringify(wf) });
      }
    },
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('change', (f) => {
        if (!f.startsWith(dir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use((req, res, next) => {
        const m = /^\/lessons\/week-(\d+)\.json/.exec(req.url ?? '');
        if (!m) return next();
        const wf = weekFiles(build().lessons).find((w) => w.week === Number(m[1]));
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
