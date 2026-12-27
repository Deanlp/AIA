import { AcademyDB } from './db.ts';
import type { Badge, Progress, ReviewItem, Session, Settings } from './types.ts';
import { SYNCED_SETTINGS, type SyncSnapshot } from './syncMerge.ts';

export interface ExportedData {
  exportedAt: string;
  learnerId: string;
  settings: Settings | null;
  progress: Progress[];
  reviews: ReviewItem[];
  sessions: Session[];
  badges: Badge[];
}

/**
 * All persistence goes through this interface. v1 uses IndexedDB on the device;
 * a server-sync implementation can be added later without touching screens.
 */
export interface ProgressStore {
  readonly learnerId: string;
  getSettings(): Promise<Settings | undefined>;
  saveSettings(patch: Partial<Omit<Settings, 'learnerId'>>): Promise<Settings>;

  getProgress(lessonId: string): Promise<Progress | undefined>;
  allProgress(): Promise<Progress[]>;
  saveProgress(p: Omit<Progress, 'learnerId'>): Promise<void>;

  getReview(questionId: string): Promise<ReviewItem | undefined>;
  allReviews(): Promise<ReviewItem[]>;
  saveReview(item: ReviewItem): Promise<void>;

  saveSession(s: Session): Promise<void>;
  updateSession(id: string, patch: Partial<Session>): Promise<void>;
  allSessions(): Promise<Session[]>;

  allBadges(): Promise<Badge[]>;
  /** Returns true when the badge is new. */
  addBadge(badgeId: string, at: number): Promise<boolean>;

  exportAll(): Promise<ExportedData>;
  /** Writes a merged account snapshot into this phone's data (sign-in sync). Rows are replaced; nothing is removed. */
  importSnapshot(snap: SyncSnapshot): Promise<void>;
  deleteAll(): Promise<void>;
}

export const DEFAULT_SETTINGS: Omit<Settings, 'learnerId'> = {
  goal: '',
  comfort: '',
  theme: 'system',
};

/** Settings of the daily reminder, which the app no longer has. Phones from before can still hold them. */
const OLD_SETTINGS = ['reminderTime', 'notificationsAsked', 'notificationsDenied', 'lastReminderDay'];

/** Leaves out old settings, so they're neither shown in a download nor saved again. */
function current(row: Settings): Settings {
  return Object.fromEntries(Object.entries(row).filter(([k]) => !OLD_SETTINGS.includes(k))) as unknown as Settings;
}

export class DexieProgressStore implements ProgressStore {
  readonly learnerId: string;
  private db: AcademyDB;

  constructor(learnerId: string, db = new AcademyDB()) {
    this.learnerId = learnerId;
    this.db = db;
  }

  async getSettings() {
    const row = await this.db.settings.get(this.learnerId);
    return row && current(row);
  }

  async saveSettings(patch: Partial<Omit<Settings, 'learnerId'>>) {
    return this.db.transaction('rw', this.db.settings, async () => {
      const saved = (await this.getSettings()) ?? { ...DEFAULT_SETTINGS, learnerId: this.learnerId };
      const next: Settings = { ...saved, ...patch, learnerId: this.learnerId };
      await this.db.settings.put(next);
      return next;
    });
  }

  async getProgress(lessonId: string) {
    return this.db.progress.get([this.learnerId, lessonId]);
  }

  async allProgress() {
    return this.db.progress.where('learnerId').equals(this.learnerId).toArray();
  }

  async saveProgress(p: Omit<Progress, 'learnerId'>) {
    await this.db.progress.put({ ...p, learnerId: this.learnerId });
  }

  async getReview(questionId: string) {
    return this.db.reviews.get([this.learnerId, questionId]);
  }

  async allReviews() {
    return this.db.reviews.where('learnerId').equals(this.learnerId).toArray();
  }

  async saveReview(item: ReviewItem) {
    await this.db.reviews.put({ ...item, learnerId: this.learnerId });
  }

  async saveSession(s: Session) {
    await this.db.sessions.put({ ...s, learnerId: this.learnerId });
  }

  async updateSession(id: string, patch: Partial<Session>) {
    await this.db.sessions.update(id, patch);
  }

  async allSessions() {
    const rows = await this.db.sessions.where('learnerId').equals(this.learnerId).toArray();
    return rows.sort((a, b) => a.startedAt - b.startedAt);
  }

  async allBadges() {
    return this.db.badges.where('learnerId').equals(this.learnerId).toArray();
  }

  async addBadge(badgeId: string, at: number) {
    return this.db.transaction('rw', this.db.badges, async () => {
      const existing = await this.db.badges.get([this.learnerId, badgeId]);
      if (existing) return false;
      await this.db.badges.put({ learnerId: this.learnerId, badgeId, earnedAt: at });
      return true;
    });
  }

  async exportAll(): Promise<ExportedData> {
    return {
      exportedAt: new Date().toISOString(),
      learnerId: this.learnerId,
      settings: (await this.getSettings()) ?? null,
      progress: await this.allProgress(),
      reviews: await this.allReviews(),
      sessions: await this.allSessions(),
      badges: await this.allBadges(),
    };
  }

  async importSnapshot(snap: SyncSnapshot) {
    const learnerId = this.learnerId;
    const db = this.db;
    await db.transaction('rw', [db.progress, db.reviews, db.sessions, db.badges, db.settings], async () => {
      await db.progress.bulkPut(snap.progress.map((p) => ({ ...p, learnerId })));
      await db.reviews.bulkPut(snap.reviews.map((r) => ({ ...r, learnerId })));
      await db.sessions.bulkPut(snap.sessions.map((s) => ({ ...s, learnerId })));
      await db.badges.bulkPut(snap.badges.map((b) => ({ ...b, learnerId })));
      const saved = (await this.getSettings()) ?? { ...DEFAULT_SETTINGS, learnerId };
      const next: Settings = { ...saved, learnerId };
      for (const k of SYNCED_SETTINGS) {
        const v = snap.settings[k];
        if (v !== undefined) (next as unknown as Record<string, unknown>)[k] = v;
      }
      await db.settings.put(next);
    });
  }

  /** Deletes the whole local database. The store must not be used afterwards (reload the app). */
  async deleteAll() {
    await this.db.delete();
  }
}

const LEARNER_KEY = 'aia.learnerId';

function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function guestLearnerId(): string {
  try {
    let id = localStorage.getItem(LEARNER_KEY);
    if (!id) {
      id = `guest-${newId()}`;
      localStorage.setItem(LEARNER_KEY, id);
    }
    return id;
  } catch {
    return 'guest-local';
  }
}

export { newId };

let store: ProgressStore | null = null;
export function getStore(): ProgressStore {
  store ??= new DexieProgressStore(guestLearnerId());
  return store;
}
export function resetStoreSingleton(): void {
  store = null;
}
