-- Life withAI Academy buddy mode and optional sign-in (D1 database "bettergetter-buddies").
-- Buddy mode: only learners who invite or join a buddy have a row, with no lessons, answers or badges.
-- Sign-in (bottom of this file): only learners who choose to sign in have an account.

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

-- Optional sign-in (worker/account.ts creates these itself on first use; kept here for reference).
-- An account holds an email, an optional Google id and first name, and one merged copy of the learner's progress.
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  google_sub TEXT UNIQUE,          -- Google's id for the person, when they used Google
  first_name TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS account_sessions (
  token_hash TEXT PRIMARY KEY,     -- SHA-256 of the cookie; the cookie itself is never stored
  account_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS account_sessions_account ON account_sessions (account_id);

CREATE TABLE IF NOT EXISTS sign_in_codes (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,         -- SHA-256 of id + the 6-digit code
  link_hash TEXT NOT NULL UNIQUE,  -- SHA-256 of the emailed link's token
  created_at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  used_at INTEGER
);
CREATE INDEX IF NOT EXISTS sign_in_codes_email ON sign_in_codes (email, created_at);
CREATE INDEX IF NOT EXISTS sign_in_codes_created ON sign_in_codes (created_at);

CREATE TABLE IF NOT EXISTS account_progress (
  account_id TEXT PRIMARY KEY,
  data TEXT NOT NULL,              -- JSON snapshot: lessons, reviews, sessions, badges, synced settings (src/lib/syncMerge.ts)
  updated_at INTEGER NOT NULL
);
