import { readFile, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { extname, resolve, sep } from 'node:path';
import { expect, test } from '@playwright/test';
import { onboard, readTable } from './helpers.ts';

const budget = '/lessons/everyday-ai/week-2.json';
const business = '/lessons/ai-small-business/week-2.json';
const unopened = '/lessons/stay-safe/week-2.json';
const cacheName = 'lessons-v2';
const staleText = 'Old fixture: use your real financial figures.';
const dist = resolve('dist');

// Reproduce the former runtime worker on a local test origin. The actual
// application shell, new worker, and new lessons served below are build output.
const legacyWorker = `
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (!new URL(event.request.url).pathname.startsWith('/lessons/')) return;
  event.respondWith((async () => {
    const cache = await caches.open('${cacheName}');
    const saved = await cache.match(event.request);
    if (saved) return saved;
    const response = await fetch(event.request);
    if (response.ok) await cache.put(event.request, response.clone());
    return response;
  })());
});`;

const types: Record<string, string> = {
  '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

function builtWeek(path: string) {
  return JSON.parse(readFileSync(dist + path, 'utf8')) as { lessons: { id: string; tryIt: string }[] };
}

test('old saved weeks and an interrupted session survive a worker upgrade and reconnect', async ({ page, context }) => {
  let upgrade = false;
  let businessAvailable = false;
  let serveLessons = true;
  const businessId = 'sb-w2-l5';
  const budgetId = 'w4-l1';
  const released = new Map([[budget, budgetId], [business, businessId]]);
  const oldWeeks = new Map([...released].map(([path, id]) => {
    const old = builtWeek(path);
    old.lessons.find((lesson) => lesson.id === id)!.tryIt = staleText;
    return [path, JSON.stringify(old)] as const;
  }));
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url!, 'http://127.0.0.1');
    res.setHeader('Cache-Control', 'no-store');
    if (!upgrade && pathname === '/sw.js') {
      res.setHeader('Content-Type', 'text/javascript');
      return res.end(legacyWorker);
    }
    if (pathname.startsWith('/lessons/') && (!serveLessons || (upgrade && pathname === business && !businessAvailable))) {
      res.statusCode = 503;
      return res.end();
    }
    const oldWeek = oldWeeks.get(pathname);
    if (!upgrade && oldWeek) {
      res.setHeader('Content-Type', 'application/json');
      return res.end(oldWeek);
    }
    const file = extname(pathname) ? resolve(dist, `.${pathname}`) : resolve(dist, 'index.html');
    if (!file.startsWith(dist + sep)) {
      res.statusCode = 404;
      return res.end();
    }
    readFile(file, (err, data) => {
      if (err) res.statusCode = 404;
      else res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
      res.end(data);
    });
  });
  server.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('No preview origin');
    const origin = `http://127.0.0.1:${address.port}`;
    const fetchTask = (path: string, id: string) => page.evaluate(async ({ path, id }) => {
      const response = await fetch(path);
      if (!response.ok) return `HTTP ${response.status}`;
      const week = await response.json() as { lessons: { id: string; tryIt: string }[] };
      return week.lessons.find((lesson) => lesson.id === id)?.tryIt;
    }, { path, id });
    const cachedTask = (path: string, id: string) => page.evaluate(async ({ path, id, name }) => {
      const response = await (await caches.open(name)).match(path);
      const week = await response?.json() as { lessons: { id: string; tryIt: string }[] } | undefined;
      return week?.lessons.find((lesson) => lesson.id === id)?.tryIt;
    }, { path, id, name: cacheName });

    await onboard(page, { url: origin });
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    expect(await fetchTask(budget, budgetId)).toBe(staleText);
    expect(await fetchTask(business, businessId)).toBe(staleText);

    const finished = ['beginner-ai/week-1', 'beginner-ai/week-2', 'everyday-ai/week-1'].flatMap((w) => builtWeek(`/lessons/${w}.json`).lessons.map((l) => l.id));
    const learnerId = await page.evaluate(({ finished, budgetId }) => new Promise<string>((resolve, reject) => {
      const request = indexedDB.open('smme-ai-academy');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const learnerId = localStorage.getItem('aia.learnerId')!;
        const now = Date.now();
        const tx = db.transaction(['progress', 'badges', 'sessions'], 'readwrite');
        for (const lessonId of finished) tx.objectStore('progress').put({ learnerId, lessonId, status: 'done', lastScreen: 6, updatedAt: now });
        tx.objectStore('progress').put({ learnerId, lessonId: budgetId, status: 'in_progress', lastScreen: 5, updatedAt: now });
        tx.objectStore('badges').put({ learnerId, badgeId: 'first-lesson', earnedAt: now });
        tx.objectStore('sessions').put({ learnerId, id: 'interrupted', courseId: 'everyday-ai', startedAt: now, lastActiveAt: now, lengthChoice: 'quick', blocksPlanned: 1, blocksDone: 0 });
        tx.oncomplete = () => { db.close(); resolve(learnerId); };
        tx.onerror = () => reject(tx.error);
      };
    }), { finished, budgetId });
    const resume = async (exercise: string | RegExp) => {
      await page.goto(`${origin}/session`);
      await expect(page.getByTestId('resume-recap')).toBeVisible();
      await page.getByRole('button', { name: 'Carry on' }).click();
      await expect(page.getByTestId('screen')).toHaveAttribute('data-screen', '5');
      await expect(page.getByTestId('screen')).toContainText(exercise);
    };
    await resume(staleText);
    await expect.poll(() => readTable<{ lessonId: string; lastScreen: number }>(page, 'progress').then((rows) => rows.find((row) => row.lessonId === budgetId)?.lastScreen)).toBe(5);
    await page.goto(`${origin}/me`);
    const snapshot = await Promise.all(['progress', 'badges', 'sessions'].map((table) => readTable(page, table)));
    upgrade = true;
    await page.evaluate(async () => {
      const changed = new Promise<void>((resolve) => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
      await (await navigator.serviceWorker.ready).update();
      await changed;
    });
    await expect.poll(() => cachedTask(budget, budgetId)).toMatch(/rough monthly figures/);
    // The new worker must not discard this saved week when the first refresh fails.
    expect(await fetchTask(business, businessId)).toBe(staleText);
    expect(await Promise.all(['progress', 'badges', 'sessions'].map((table) => readTable(page, table)))).toEqual(snapshot);
    expect(await page.evaluate(() => localStorage.getItem('aia.learnerId'))).toBe(learnerId);

    serveLessons = false;
    await context.setOffline(true);
    expect(await fetchTask(business, businessId)).toBe(staleText);
    await resume(/rough monthly figures/);
    serveLessons = true;
    businessAvailable = true;
    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect.poll(() => cachedTask(business, businessId)).toMatch(/money in and out in round numbers/);

    serveLessons = false;
    await context.setOffline(true);
    await resume(/rough monthly figures/);
    expect(await fetchTask(business, businessId)).toMatch(/money in and out in round numbers/);
    expect(await fetchTask(unopened, 'irrelevant')).toBe('HTTP 503');
    const firstWeekId = builtWeek('/lessons/ai-at-work/week-1.json').lessons[0]!.id;
    expect(await fetchTask('/lessons/ai-at-work/week-1.json', firstWeekId)).toBe(builtWeek('/lessons/ai-at-work/week-1.json').lessons[0]!.tryIt);
    expect(await readTable(page, 'badges')).toEqual(snapshot[1]);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
