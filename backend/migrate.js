/**
 * SQLite migration + optional seed runner for Vibes.
 *
 * Creates all required tables and indexes in data/vibes.db (repo root).
 * Uses sql.js (pure JS / WASM) so it runs without native compilation.
 *
 * Usage (from backend/ or repo root):
 *   node migrate.js
 *   npm run migrate   (after adding the script)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// DB lives in <repo-root>/data/vibes.db (gitignored)
const REPO_ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(REPO_ROOT, 'data');
const DB_PATH = path.join(DATA_DIR, 'vibes.db');

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

-- Personas
CREATE TABLE IF NOT EXISTS personas (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER,
  location TEXT,
  distance TEXT,
  bio TEXT,
  description TEXT,
  pronouns TEXT,
  persona_type TEXT,
  avatar_path TEXT,
  is_online INTEGER DEFAULT 0,
  is_verified INTEGER DEFAULT 0,
  tags TEXT, -- JSON array of strings
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Media items belonging to a persona
CREATE TABLE IF NOT EXISTS media_items (
  id TEXT PRIMARY KEY,
  persona_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('photo', 'video')),
  file_path TEXT NOT NULL,
  thumbnail_path TEXT,
  duration INTEGER,
  unlock_condition TEXT, -- JSON (UnlockCondition object or array of conditions)
  album TEXT,
  sort_order INTEGER DEFAULT 0,
  caption TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE
);

-- Per-persona affinity / progress for the local user
CREATE TABLE IF NOT EXISTS user_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  persona_id TEXT NOT NULL UNIQUE,
  affinity REAL DEFAULT 0 CHECK (affinity >= 0 AND affinity <= 100),
  affinity_level TEXT,
  message_count INTEGER DEFAULT 0,
  scenario_progress INTEGER DEFAULT 0,
  unlocks_remaining_today INTEGER,
  last_interacted_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE
);

-- Junction: which media have been unlocked for which persona
CREATE TABLE IF NOT EXISTS unlocked_media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  persona_id TEXT NOT NULL,
  media_id TEXT NOT NULL,
  unlocked_at TEXT DEFAULT (datetime('now')),
  UNIQUE (persona_id, media_id),
  FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE,
  FOREIGN KEY (media_id) REFERENCES media_items(id) ON DELETE CASCADE
);

-- Chat history
CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  persona_id TEXT NOT NULL,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'persona')),
  content TEXT,
  media_id TEXT,
  message_type TEXT DEFAULT 'text',
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  is_read INTEGER DEFAULT 0,
  status TEXT,
  FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE,
  FOREIGN KEY (media_id) REFERENCES media_items(id) ON DELETE SET NULL
);

-- Recorded player dialogue choices (used by unlock conditions)
CREATE TABLE IF NOT EXISTS dialogue_choices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  persona_id TEXT NOT NULL,
  choice_key TEXT NOT NULL,
  answer TEXT NOT NULL,
  made_at TEXT DEFAULT (datetime('now')),
  UNIQUE (persona_id, choice_key),
  FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_media_items_persona ON media_items(persona_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_persona ON user_progress(persona_id);
CREATE INDEX IF NOT EXISTS idx_unlocked_media_persona ON unlocked_media(persona_id);
CREATE INDEX IF NOT EXISTS idx_unlocked_media_media ON unlocked_media(media_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_persona_timestamp ON chat_messages(persona_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_dialogue_choices_persona ON dialogue_choices(persona_id);
CREATE INDEX IF NOT EXISTS idx_dialogue_choices_key ON dialogue_choices(choice_key);
`;

async function runMigration() {
  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log(`Created data directory: ${DATA_DIR}`);
  }

  const SQL = await initSqlJs();

  let db;
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log(`Opened existing database: ${DB_PATH}`);
  } else {
    db = new SQL.Database();
    console.log(`Creating new database: ${DB_PATH}`);
  }

  // Run schema (idempotent)
  db.run(SCHEMA_SQL);

  // Persist to disk
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
  db.close();

  console.log('Migration complete. Tables and indexes created/verified.');

  // Optional: basic seed from content-example if present and tables are empty
  await seedFromContentExample(SQL);
}

async function seedFromContentExample(SQL) {
  const contentExample = path.join(REPO_ROOT, 'content-example');
  if (!fs.existsSync(contentExample)) {
    console.log('No content-example folder found; skipping seed.');
    return;
  }

  // Reload DB for seeding
  const fileBuffer = fs.readFileSync(DB_PATH);
  const db = new SQL.Database(fileBuffer);

  // Check if already seeded
  const countResult = db.exec('SELECT COUNT(*) AS c FROM personas');
  const count = countResult.length ? countResult[0].values[0][0] : 0;
  if (count > 0) {
    console.log(`Database already has ${count} persona(s); skipping seed.`);
    db.close();
    return;
  }

  const personaDirs = fs.readdirSync(contentExample, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  let seeded = 0;
  for (const dir of personaDirs) {
    const metaPath = path.join(contentExample, dir, 'metadata.json');
    if (!fs.existsSync(metaPath)) continue;

    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      const id = meta.id || dir;
      const tags = meta.tags ? JSON.stringify(meta.tags) : null;

      db.run(
        `INSERT OR IGNORE INTO personas
         (id, name, age, location, distance, bio, description, pronouns, persona_type, avatar_path, is_online, is_verified, tags)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          meta.name || dir,
          meta.age ?? null,
          meta.location ?? null,
          meta.distance ?? null,
          meta.bio ?? null,
          meta.description ?? null,
          meta.pronouns ?? null,
          meta.personaType ?? meta.persona_type ?? null,
          meta.avatar || meta.avatarPath || null,
          meta.isOnline ? 1 : 0,
          meta.isVerified ? 1 : 0,
          tags,
        ]
      );

      // Media
      if (Array.isArray(meta.media)) {
        meta.media.forEach((item, idx) => {
          const unlock = item.unlockConditions || item.unlockCondition || null;
          db.run(
            `INSERT OR IGNORE INTO media_items
             (id, persona_id, type, file_path, thumbnail_path, duration, unlock_condition, album, sort_order, caption)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              item.id,
              id,
              item.type,
              item.path || item.filePath,
              item.thumbnailPath ?? null,
              item.durationSec ?? item.duration ?? null,
              unlock ? JSON.stringify(unlock) : null,
              item.album ?? null,
              item.sortOrder ?? idx,
              item.caption ?? null,
            ]
          );
        });
      }

      // Initialize empty progress row
      db.run(
        `INSERT OR IGNORE INTO user_progress (persona_id, affinity, message_count) VALUES (?, 0, 0)`,
        [id]
      );

      seeded++;
    } catch (err) {
      console.warn(`Failed to seed ${dir}:`, err.message);
    }
  }

  if (seeded > 0) {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
    console.log(`Seeded ${seeded} persona(s) from content-example.`);
  } else {
    console.log('No personas seeded (no valid metadata.json found).');
  }

  db.close();
}

runMigration().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
