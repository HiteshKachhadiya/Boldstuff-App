// The phone's own database (SQLite). Sips are written here first, so logging works offline;
// the sync engine uploads them later. Schema changes go in MIGRATIONS, in order, never edited.
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

const MIGRATIONS: string[] = [
  // 1: sips and their upload state
  `CREATE TABLE sips (
     id TEXT PRIMARY KEY NOT NULL,       -- UUID made on the phone
     ml INTEGER NOT NULL,
     source TEXT NOT NULL,               -- 'tap' | 'manual'
     bottle_id TEXT,
     at TEXT NOT NULL,                   -- ISO time the user drank
     day TEXT NOT NULL,                  -- local YYYY-MM-DD, for daily totals
     deleted INTEGER NOT NULL DEFAULT 0, -- removed by the user (kept until the server knows)
     status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'synced' | 'rejected'
     on_server INTEGER NOT NULL DEFAULT 0,   -- the server has had this sip at least once
     version INTEGER NOT NULL DEFAULT 1,     -- bumped on every change, so an upload in flight
                                             -- cannot mark a newer change as synced
     attempts INTEGER NOT NULL DEFAULT 0,
     last_error TEXT
   );
   CREATE INDEX sips_day ON sips(day);
   CREATE INDEX sips_status ON sips(status);`,
  // 2: stand-in server used until Supabase is connected (dev only)
  `CREATE TABLE dev_server_sips (
     id TEXT PRIMARY KEY NOT NULL,
     ml INTEGER NOT NULL,
     source TEXT NOT NULL,
     bottle_id TEXT,
     at TEXT NOT NULL,
     deleted INTEGER NOT NULL DEFAULT 0,
     received INTEGER NOT NULL DEFAULT 1  -- how many times this id arrived (retries)
   );`,
  // 3: small values kept between app starts (cached admin settings, Premium status)
  `CREATE TABLE kv (
     key TEXT PRIMARY KEY NOT NULL,
     value TEXT NOT NULL
   );`,
];

function migrate(db: SQLiteDatabase) {
  const row = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const from = row?.user_version ?? 0;
  for (let v = from; v < MIGRATIONS.length; v++) {
    db.withTransactionSync(() => {
      db.execSync(MIGRATIONS[v]!);
      db.execSync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}

let instance: SQLiteDatabase | null = null;

export function kvGet<T>(key: string): T | null {
  const row = db().getFirstSync<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]);
  if (!row) return null;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return null;
  }
}

export function kvSet(key: string, value: unknown) {
  db().runSync('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [
    key,
    JSON.stringify(value),
  ]);
}

export function db(): SQLiteDatabase {
  if (!instance) {
    instance = openDatabaseSync('hydration.db');
    instance.execSync('PRAGMA journal_mode = WAL;');
    migrate(instance);
  }
  return instance;
}
