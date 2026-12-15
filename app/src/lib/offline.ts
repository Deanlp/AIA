import { course, weekUrl } from './course.ts';
import { LESSON_CACHE } from './week-cache.ts';

export async function isWeekDownloaded(courseId: string, week: number): Promise<boolean> {
  if (!('caches' in globalThis)) return false;
  // Precached weeks carry a revision query string, so ignore the search part.
  const hit = await caches.match(weekUrl(courseId, week), { ignoreSearch: true });
  return Boolean(hit);
}

export async function downloadWeek(courseId: string, week: number): Promise<void> {
  const url = weekUrl(courseId, week);
  const controlled = Boolean(navigator.serviceWorker?.controller);
  const res = await fetch(url, { cache: 'reload' });
  if (!res.ok) throw new Error('Download failed. Try again on Wi-Fi.');
  // The worker owns writes once it controls the page. A stale fallback must
  // never overwrite a newer copy, and a failed cache write must be reported.
  if (controlled || navigator.serviceWorker?.controller) {
    if (!await isWeekDownloaded(courseId, week)) throw new Error('Download failed. Try again on Wi-Fi.');
  } else if ('caches' in globalThis) {
    if (!res.headers.get('Content-Type')?.includes('application/json')) throw new Error('Download failed. Try again on Wi-Fi.');
    const cache = await caches.open(LESSON_CACHE);
    await cache.put(url, res);
  }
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
