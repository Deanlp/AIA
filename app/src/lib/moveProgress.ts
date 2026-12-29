import type { ProgressStore } from './progressStore.ts';
import { cleanSnapshot, mergeSnapshots, toSnapshot } from './syncMerge.ts';

/** Where the app lived until 28 December 2026. Its page (old-address/) sends learners here with their progress. */
export const OLD_ORIGIN: string = import.meta.env.VITE_OLD_ORIGIN ?? 'https://smme-ai-academy.dean-lepere.workers.dev';

/** Set once progress has come from the old address, so "Delete everything" can remove the copy there too. */
const MOVED_KEY = 'aia.movedFromOldAddress';

/**
 * Adds progress from the old address to what's here. What's here counts as the newer side, so nothing done
 * at this address is lost, and doing it twice changes nothing. It's saved in one go: all of it or none of it.
 */
export async function takeIn(store: ProgressStore, raw: unknown): Promise<void> {
  const old = cleanSnapshot(raw);
  const here = toSnapshot(await store.exportAll());
  await store.importSnapshot(mergeSnapshots(old, here));
}

/** Answers a message from the old address. "moved" means it's saved, so the old address may stop sending it. */
export async function answerMove(store: ProgressStore, message: unknown): Promise<{ type: 'moved' | 'failed' } | undefined> {
  const { type, snapshot } = (message ?? {}) as { type?: unknown; snapshot?: unknown };
  if (type !== 'move') return undefined;
  try {
    await takeIn(store, snapshot);
    localStorage.setItem(MOVED_KEY, '1');
    return { type: 'moved' };
  } catch {
    return { type: 'failed' };
  }
}

/** The page of the app to open next. Never another site. */
export function pathInApp(to: unknown): string {
  return typeof to === 'string' && /^\/(?![/\\])/.test(to) ? to : '/';
}

/**
 * Where "Delete everything" ends. For someone whose progress came from the old address, that's a page there
 * that removes the copy and comes straight back. Not when the old address can't be reached: they'd be stuck on it.
 */
export async function afterDelete(): Promise<string> {
  try {
    if (!localStorage.getItem(MOVED_KEY)) return '/';
    const page = await fetch(`${OLD_ORIGIN}/move.js`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    return page.ok ? `${OLD_ORIGIN}/?delete-copy` : '/';
  } catch {
    return '/';
  }
}
