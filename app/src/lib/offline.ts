import { course, weekUrl } from './course.ts';

/** Must match the runtime cache name in sw.ts. */
export const LESSON_CACHE = 'lessons-v2';

export async function isWeekDownloaded(courseId: string, week: number): Promise<boolean> {
  if (!('caches' in globalThis)) return false;
  // Precached weeks carry a revision query string, so ignore the search part.
  const hit = await caches.match(weekUrl(courseId, week), { ignoreSearch: true });
  return Boolean(hit);
}

export async function downloadWeek(courseId: string, week: number): Promise<void> {
  const res = await fetch(weekUrl(courseId, week), { cache: 'reload' });
  if (!res.ok) throw new Error('Download failed. Try again on Wi-Fi.');
  if ('caches' in globalThis) {
    const cache = await caches.open(LESSON_CACHE);
    await cache.put(weekUrl(courseId, week), res);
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
