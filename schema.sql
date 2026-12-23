CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, pass_hash TEXT NOT NULL, salt TEXT NOT NULL,
  profile TEXT NOT NULL DEFAULT '{}', free_used INTEGER NOT NULL DEFAULT 0,
  paid_until INTEGER NOT NULL DEFAULT 0, sub_status TEXT NOT NULL DEFAULT 'none', created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS proposals(
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, title TEXT, job_text TEXT, proposal TEXT,
  fit INTEGER, verdict TEXT, flags TEXT, answers TEXT, questions TEXT, need TEXT,
  status TEXT NOT NULL DEFAULT 'draft', follow_up_at INTEGER, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_prop_user ON proposals(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS usage(user_id INTEGER, period TEXT, count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id, period));
CREATE TABLE IF NOT EXISTS payments(reference TEXT PRIMARY KEY, user_id INTEGER NOT NULL, amount INTEGER, currency TEXT, created_at INTEGER NOT NULL);
