-- BetterGetter buddy mode (D1 database "bettergetter-buddies").
-- Only learners who invite or join a buddy have a row. Lessons, answers and badges never leave the phone.

CREATE TABLE IF NOT EXISTS buddy_learners (
  id TEXT PRIMARY KEY,            -- random id, not the phone's learner id
  secret_hash TEXT NOT NULL,      -- SHA-256 of the secret kept on the phone
  first_name TEXT NOT NULL DEFAULT '',
  days TEXT NOT NULL DEFAULT '[]', -- JSON array of local dates (YYYY-MM-DD) with learning, last 60 days
  buddy_id TEXT,                  -- the paired learner, if any
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS buddy_invites (
  code TEXT PRIMARY KEY,
  inviter_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS buddy_invites_inviter ON buddy_invites (inviter_id);
