import { badgeDef, type BadgeDef } from './badges.ts';
import type { ProgressStore } from './progressStore.ts';
import { habitBadges } from './rewards.ts';

/** Streaks, lesson counts, course finishes and other habits, worked out from the history. Returns the new ones. */
export async function awardHabits(store: ProgressStore, at: number): Promise<BadgeDef[]> {
  const [sessions, progress] = await Promise.all([store.allSessions(), store.allProgress()]);
  const fresh: BadgeDef[] = [];
  for (const id of habitBadges(sessions, progress, at)) {
    const def = badgeDef(id);
    if (def && (await store.addBadge(id, at))) fresh.push(def);
  }
  return fresh;
}
