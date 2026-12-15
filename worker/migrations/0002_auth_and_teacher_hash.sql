-- S2 Mathematics Interactive Studio — Auth, User Progress & Hashed Teacher Password

CREATE TABLE IF NOT EXISTS teacher_credentials (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Seed hashed teacher password (PBKDF2-SHA256, 100,000 iterations, random 16-byte salt)
INSERT INTO teacher_credentials (id, password_hash, updated_at)
VALUES (
  1,
  'pbkdf2_sha256$100000$02e34e5e70521352da0b0d72b6d7eb30$21588244de0080476d53e28db6709916c5061d32e0656810f8370aa56188edaf',
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  password_hash = excluded.password_hash,
  updated_at = datetime('now');

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  class_no INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_lower ON users(LOWER(username));

CREATE TABLE IF NOT EXISTS user_progress (
  user_id TEXT NOT NULL,
  chapter_id TEXT NOT NULL,
  visited INTEGER NOT NULL DEFAULT 1,
  best_score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  best_percent INTEGER NOT NULL DEFAULT 0,
  mastered INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, chapter_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_progress_chapter ON user_progress(chapter_id);
