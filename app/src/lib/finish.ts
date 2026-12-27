import { badgeDef, type BadgeDef } from './badges.ts';
import { fastTrackFinished } from './fastTrack.ts';
import type { ProgressStore } from './progressStore.ts';
import { habitBadges } from './rewards.ts';

/** Streaks, lesson counts, course finishes, a finished fast track and other habits, worked out from the history. Returns the new ones. */
export async function awardHabits(store: ProgressStore, at: number): Promise<BadgeDef[]> {
  const [sessions, progress, settings] = await Promise.all([store.allSessions(), store.allProgress(), store.getSettings()]);
  const track = settings?.fastTrack;
  const fresh: BadgeDef[] = [];
  const ids = [...habitBadges(sessions, progress, at), ...(track && fastTrackFinished(progress, track) ? [`fast-track-${track.courseId}`] : [])];
  for (const id of ids) {
    const def = badgeDef(id);
    if (def && (await store.addBadge(id, at))) fresh.push(def);
  }
  return fresh;
}
