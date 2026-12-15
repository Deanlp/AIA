import { course, weekUrl } from './course.ts';

/** Must match the runtime cache name in sw.ts. */
export const LESSON_CACHE = 'lessons-v3';

/** Ask the active worker what it can actually serve, including the current precache revision. */
async function workerHasWeek(worker: ServiceWorker, url: string): Promise<boolean> {
  if (typeof MessageChannel === 'undefined') return false;
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => { channel.port1.close(); resolve(false); }, 500);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(event.data === true);
    };
    try {
      worker.postMessage({ type: 'LESSON_DOWNLOAD_STATUS', url }, [channel.port2]);
    } catch {
      clearTimeout(timer);
      channel.port1.close();
      resolve(false);
    }
  });
}

export async function isWeekDownloaded(courseId: string, week: number): Promise<boolean> {
  if (!('caches' in globalThis)) return false;
  const url = weekUrl(courseId, week);
  const sw = globalThis.navigator?.serviceWorker;
  if (sw) return sw.controller ? workerHasWeek(sw.controller, url) : false;
  // Without service worker support there is no manifest to consult; never search old caches.
  return Boolean(await caches.match(url, { cacheName: LESSON_CACHE }));
}

export async function downloadWeek(courseId: string, week: number): Promise<void> {
  if (!('caches' in globalThis)) throw new Error('Downloads are not available on this phone.');
  const url = weekUrl(courseId, week);
  // Bypass even an older controlling CacheFirst worker, which ignores fetch's reload option.
  const fetchUrl = globalThis.navigator?.serviceWorker?.controller
    ? `${url}?__download=${Date.now()}-${Math.random().toString(36).slice(2)}`
    : url;
  const res = await fetch(fetchUrl, { cache: 'reload' });
  if (!res.ok) throw new Error('Download failed. Try again on Wi-Fi.');
  const cache = await caches.open(LESSON_CACHE);
  await cache.put(url, res);
}

interface NetworkInformationLike {
  type?: string;
}

/** 'wifi' | 'cellular' | 'unknown' (Network Information API is Chromium/Android only). */
export function connectionType(): 'wifi' | 'cellular' | 'unknown' {
  const c = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!c || !c.type) return 'unknown';
  if (c.type === 'wifi' || c.type === 'ethernet') return 'wifi';
  if (c.type === 'cellular') return 'cellular';
  return 'unknown';
}

/** Current and next week download on Wi-Fi without asking. Returns the weeks fetched. */
export async function autoDownload(courseId: string, currentWeek: number): Promise<number[]> {
  const done: number[] = [];
  const max = course(courseId)?.weekCount ?? 0;
  for (const w of [currentWeek, currentWeek + 1]) {
    if (w > max) continue;
    if (await isWeekDownloaded(courseId, w)) continue;
    try {
      await downloadWeek(courseId, w);
      done.push(w);
    } catch {
      /* try again next time */
    }
  }
  return done;
}
