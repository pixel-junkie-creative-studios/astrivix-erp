-- Initial D1 schema for Astrivix ERP multi-device sync

CREATE TABLE IF NOT EXISTS erp_collections (
  collection_key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS erp_meta (
  id INTEGER PRIMARY KEY,
  global_version INTEGER NOT NULL DEFAULT 1
);

INSERT OR IGNORE INTO erp_meta (id, global_version) VALUES (1, 1);

CREATE TABLE IF NOT EXISTS device_sessions (
  device_id TEXT PRIMARY KEY,
  employee_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  last_seen TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  collection_key TEXT NOT NULL,
  actor_id TEXT,
  ip_address TEXT,
  version INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
