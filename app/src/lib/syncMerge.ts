/**
 * Progress sync for signed-in learners: the shape that is saved to the account, input checks,
 * and the merge used both on the phone and on the server. No imports with side effects, so the
 * Worker (worker/account.ts) can use this file too.
 *
 * The merge never loses work: a lesson keeps its furthest status, a badge keeps its first date,
 * and sessions from every phone are kept.
 */
import type { Badge, FastTrack, LengthChoice, Pace, Progress, ProgressStatus, ReviewItem, Session, SessionEnd, Settings } from './types.ts';

/** Settings that follow the learner to another phone. Theme, reminders and notification answers stay per phone. */
export const SYNCED_SETTINGS = [
  'firstName',
  'goal',
  'comfort',
  'onboarded',
  'courseId',
  'lengthChoice',
  'rewardsSeenAt',
  'buddyAuth',
  'buddyName',
  'buddyDays',
  'buddyCheckedAt',
  'fastTrack',
  'pace',
] as const;
export type SyncedSettings = Partial<Pick<Settings, (typeof SYNCED_SETTINGS)[number]>>;

type NoLearner<T> = Omit<T, 'learnerId'>;

export interface SyncSnapshot {
  v: 1;
  settings: SyncedSettings;
  progress: NoLearner<Progress>[];
  reviews: NoLearner<ReviewItem>[];
  sessions: NoLearner<Session>[];
  badges: NoLearner<Badge>[];
}

export const EMPTY_SNAPSHOT: SyncSnapshot = { v: 1, settings: {}, progress: [], reviews: [], sessions: [], badges: [] };

/** Caps that keep one account's saved progress well under 1 MB. */
export const LIMITS = { progress: 3000, reviews: 6000, sessions: 10000, badges: 500, cards: 100, id: 120, text: 200 } as const;

// ---------- input checks (the server never trusts what a phone sends) ----------

const isObj = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max: number = LIMITS.text): string | undefined =>
  typeof v === 'string' && v.length > 0 && v.length <= max ? v : undefined;
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);
const oneOf = <T extends string>(v: unknown, ok: readonly T[]): T | undefined => (ok.includes(v as T) ? (v as T) : undefined);

const STATUSES: readonly ProgressStatus[] = ['not_started', 'in_progress', 'done'];
const LENGTHS: readonly LengthChoice[] = ['quick', 'standard', 'long'];
const ENDS: readonly SessionEnd[] = ['finished', 'stopped_at_boundary', 'interrupted'];
const PACES: readonly Pace[] = ['asked', 'easy', 'right', 'much'];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanFastTrack(raw: unknown): FastTrack | undefined {
  if (!isObj(raw)) return undefined;
  const courseId = str(raw.courseId, LIMITS.id);
  const at = num(raw.at);
  if (!courseId || at === undefined || !Array.isArray(raw.known) || !Array.isArray(raw.learn)) return undefined;
  const ids = (list: unknown[]) => [...new Set(list.filter((id): id is string => str(id, LIMITS.id) !== undefined))].slice(0, LIMITS.cards);
  const known = ids(raw.known);
  const track: FastTrack = { courseId, at, known, learn: ids(raw.learn).filter((id) => !known.includes(id)) };
  const finishedAt = num(raw.finishedAt);
  if (finishedAt !== undefined) track.finishedAt = finishedAt;
  return track;
}

function cleanSettings(raw: unknown): SyncedSettings {
  if (!isObj(raw)) return {};
  const out: SyncedSettings = {};
  const firstName = str(raw.firstName, 40);
  if (firstName) out.firstName = firstName;
  const goal = str(raw.goal, 60);
  if (goal) out.goal = goal;
  const comfort = str(raw.comfort, 60);
  if (comfort) out.comfort = comfort;
  if (raw.onboarded === true) out.onboarded = true;
  const courseId = str(raw.courseId, LIMITS.id);
  if (courseId) out.courseId = courseId;
  const lengthChoice = oneOf(raw.lengthChoice, LENGTHS);
  if (lengthChoice) out.lengthChoice = lengthChoice;
  const rewardsSeenAt = num(raw.rewardsSeenAt);
  if (rewardsSeenAt !== undefined) out.rewardsSeenAt = rewardsSeenAt;
  const buddyAuth = typeof raw.buddyAuth === 'string' && /^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(raw.buddyAuth) ? raw.buddyAuth : undefined;
  if (buddyAuth) out.buddyAuth = buddyAuth;
  const buddyName = str(raw.buddyName, 40);
  if (buddyName) out.buddyName = buddyName;
  if (Array.isArray(raw.buddyDays)) out.buddyDays = raw.buddyDays.filter((d): d is string => typeof d === 'string' && DAY_RE.test(d)).slice(-60);
  const buddyCheckedAt = num(raw.buddyCheckedAt);
  if (buddyCheckedAt !== undefined) out.buddyCheckedAt = buddyCheckedAt;
  const fastTrack = cleanFastTrack(raw.fastTrack);
  if (fastTrack) out.fastTrack = fastTrack;
  const pace = oneOf(raw.pace, PACES);
  if (pace) out.pace = pace;
  return out;
}

function cleanList<T>(raw: unknown, max: number, one: (v: Record<string, unknown>) => T | undefined): T[] {
  if (!Array.isArray(raw)) return [];
  const out: T[] = [];
  for (const v of raw) {
    if (out.length >= max) break;
    const item = isObj(v) ? one(v) : undefined;
    if (item) out.push(item);
  }
  return out;
}

/** Keeps only known fields with the right types, within the caps. Anything else is dropped. */
export function cleanSnapshot(raw: unknown): SyncSnapshot {
  if (!isObj(raw)) return { ...EMPTY_SNAPSHOT, settings: {} };
  return {
    v: 1,
    settings: cleanSettings(raw.settings),
    progress: cleanList(raw.progress, LIMITS.progress, (p) => {
      const lessonId = str(p.lessonId, LIMITS.id);
      const status = oneOf(p.status, STATUSES);
      const lastScreen = num(p.lastScreen);
      const updatedAt = num(p.updatedAt);
      if (!lessonId || !status || lastScreen === undefined || updatedAt === undefined) return undefined;
      return { lessonId, status, lastScreen: Math.floor(lastScreen), updatedAt };
    }),
    reviews: cleanList(raw.reviews, LIMITS.reviews, (r) => {
      const questionId = str(r.questionId, LIMITS.id);
      const nextDue = num(r.nextDue);
      const intervalDays = num(r.intervalDays);
      if (!questionId || nextDue === undefined || intervalDays === undefined) return undefined;
      const item: NoLearner<ReviewItem> = { questionId, nextDue, intervalDays, lastResult: oneOf(r.lastResult, ['correct', 'wrong'] as const) ?? null };
      const lastReviewedAt = num(r.lastReviewedAt);
      if (lastReviewedAt !== undefined) item.lastReviewedAt = lastReviewedAt;
      return item;
    }),
    sessions: cleanList(raw.sessions, LIMITS.sessions, (s) => {
      const id = str(s.id, LIMITS.id);
      const startedAt = num(s.startedAt);
      const lengthChoice = oneOf(s.lengthChoice, LENGTHS);
      const blocksDone = num(s.blocksDone);
      if (!id || startedAt === undefined || !lengthChoice || blocksDone === undefined) return undefined;
      const item: NoLearner<Session> = { id, startedAt, lengthChoice, blocksDone: Math.floor(blocksDone) };
      const ended = oneOf(s.ended, ENDS);
      if (ended) item.ended = ended;
      for (const k of ['lastActiveAt', 'endedAt', 'resumedAt', 'blocksPlanned'] as const) {
        const n = num(s[k]);
        if (n !== undefined) item[k] = n;
      }
      const courseId = str(s.courseId, LIMITS.id);
      if (courseId) item.courseId = courseId;
      return item;
    }),
    badges: cleanList(raw.badges, LIMITS.badges, (b) => {
      const badgeId = str(b.badgeId, LIMITS.id);
      const earnedAt = num(b.earnedAt);
      return badgeId && earnedAt !== undefined ? { badgeId, earnedAt } : undefined;
    }),
  };
}

// ---------- merge ----------

const RANK: Record<ProgressStatus, number> = { not_started: 0, in_progress: 1, done: 2 };
const lastSeen = (s: NoLearner<Session>) => s.lastActiveAt ?? s.endedAt ?? s.startedAt;

function mergeBy<T>(a: T[], b: T[], key: (x: T) => string, pick: (x: T, y: T) => T): T[] {
  const map = new Map<string, T>();
  for (const x of a) map.set(key(x), x);
  for (const y of b) {
    const k = key(y);
    const x = map.get(k);
    map.set(k, x === undefined ? y : pick(x, y));
  }
  return [...map.values()];
}

/**
 * Combines two snapshots. Lists are merged item by item; for settings, `incoming` wins
 * where it has a value (so the phone in hand keeps its own name and goal).
 */
export function mergeSnapshots(base: SyncSnapshot, incoming: SyncSnapshot): SyncSnapshot {
  const settings: SyncedSettings = { ...base.settings };
  for (const k of SYNCED_SETTINGS) {
    const v = incoming.settings[k];
    if (v !== undefined && v !== '') (settings as Record<string, unknown>)[k] = v;
  }
  if (base.settings.onboarded || incoming.settings.onboarded) settings.onboarded = true;
  const seen = Math.max(base.settings.rewardsSeenAt ?? 0, incoming.settings.rewardsSeenAt ?? 0);
  if (seen) settings.rewardsSeenAt = seen;
  // The newest change wins as a whole. Joining the lists would undo going back to the full course.
  const older = base.settings.fastTrack;
  if (older && older.at > (incoming.settings.fastTrack?.at ?? 0)) settings.fastTrack = older;
  // An answer beats "asked", so a phone that only showed the question doesn't wipe it.
  if (settings.pace === 'asked' && base.settings.pace) settings.pace = base.settings.pace;

  return {
    v: 1,
    settings,
    progress: mergeBy(base.progress, incoming.progress, (p) => p.lessonId, (x, y) => {
      if (RANK[y.status] !== RANK[x.status]) return RANK[y.status] > RANK[x.status] ? y : x;
      return y.updatedAt >= x.updatedAt ? y : x;
    }),
    reviews: mergeBy(base.reviews, incoming.reviews, (r) => r.questionId, (x, y) =>
      (y.lastReviewedAt ?? 0) !== (x.lastReviewedAt ?? 0) ? ((y.lastReviewedAt ?? 0) > (x.lastReviewedAt ?? 0) ? y : x) : y.nextDue >= x.nextDue ? y : x,
    ),
    sessions: mergeBy(base.sessions, incoming.sessions, (s) => s.id, (x, y) => {
      if (y.blocksDone !== x.blocksDone) return y.blocksDone > x.blocksDone ? y : x;
      return lastSeen(y) >= lastSeen(x) ? y : x;
    }).sort((a, b) => a.startedAt - b.startedAt),
    badges: mergeBy(base.badges, incoming.badges, (b) => b.badgeId, (x, y) => (y.earnedAt < x.earnedAt ? y : x)),
  };
}

/** Builds a snapshot from what the phone holds (strips learner ids and per-phone settings). */
export function toSnapshot(data: {
  settings: Settings | null;
  progress: Progress[];
  reviews: ReviewItem[];
  sessions: Session[];
  badges: Badge[];
}): SyncSnapshot {
  const strip = <T extends { learnerId: string }>(rows: T[]): NoLearner<T>[] =>
    rows.map((r) => {
      const { learnerId: _l, ...rest } = r;
      void _l;
      return rest;
    });
  const settings: SyncedSettings = {};
  if (data.settings) for (const k of SYNCED_SETTINGS) if (data.settings[k] !== undefined) (settings as Record<string, unknown>)[k] = data.settings[k];
  return cleanSnapshot({
    v: 1,
    settings,
    progress: strip(data.progress),
    reviews: strip(data.reviews),
    sessions: strip(data.sessions),
    badges: strip(data.badges),
  });
}
