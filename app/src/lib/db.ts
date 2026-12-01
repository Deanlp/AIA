import Dexie, { type EntityTable, type Table } from 'dexie';
import type { Badge, Progress, ReviewItem, Session, Settings } from './types.ts';

export const DB_NAME = 'smme-ai-academy';

export class AcademyDB extends Dexie {
  progress!: Table<Progress, [string, string]>;
  reviews!: Table<ReviewItem, [string, string]>;
  sessions!: EntityTable<Session, 'id'>;
  badges!: Table<Badge, [string, string]>;
  settings!: EntityTable<Settings, 'learnerId'>;

  constructor(name = DB_NAME) {
    super(name);
    this.version(1).stores({
      progress: '[learnerId+lessonId], learnerId, updatedAt',
      reviews: '[learnerId+questionId], learnerId, nextDue',
      sessions: 'id, learnerId, startedAt',
      badges: '[learnerId+badgeId], learnerId',
      settings: 'learnerId',
    });
  }
}
