import { readyCount, weekUrl } from './course.ts';

/** Must match the runtime cache name in sw.ts. */
export const LESSON_CACHE = 'lessons-v1';

export async function isWeekDownloaded(week: number): Promise<boolean> {
  if (!('caches' in globalThis)) return false;
  // Precached weeks carry a revision query string, so ignore the search part.
  const hit = await caches.match(weekUrl(week), { ignoreSearch: true });
  return Boolean(hit);
}

export async function downloadWeek(week: number): Promise<void> {
  if (readyCount(week) === 0) throw new Error('This week is coming soon.');
  const res = await fetch(weekUrl(week), { cache: 'reload' });
  if (!res.ok) throw new Error('Download failed. Try again on Wi-Fi.');
  if ('caches' in globalThis) {
    const cache = await caches.open(LESSON_CACHE);
    await cache.put(weekUrl(week), res);
  }
}

interface NetworkInformationLike {
  type?: string;
  saveData?: boolean;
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
export async function autoDownload(currentWeek: number): Promise<number[]> {
  const done: number[] = [];
  for (const w of [currentWeek, currentWeek + 1]) {
    if (w > 6 || readyCount(w) === 0) continue;
    if (await isWeekDownloaded(w)) continue;
    try {
      await downloadWeek(w);
      done.push(w);
    } catch {
      /* try again next time */
    }
  }
  return done;
}
