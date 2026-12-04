// Sips on the phone: add, remove, undo, daily totals, and what still has to be uploaded.
import { clampSip, localDay, type SipLog, type SipSource } from '@hc/shared';
import { randomUUID } from 'expo-crypto';
import { db } from './db';

type Row = {
  id: string;
  ml: number;
  source: SipSource;
  bottle_id: string | null;
  at: string;
  day: string;
  deleted: number;
  status: 'pending' | 'synced' | 'rejected';
  on_server: number;
  version: number;
};

export type StoredSip = SipLog & { status: Row['status']; version: number };

const toSip = (r: Row): StoredSip => ({
  id: r.id,
  ml: r.ml,
  source: r.source,
  ...(r.bottle_id ? { bottleId: r.bottle_id } : {}),
  at: r.at,
  ...(r.deleted ? { deleted: true } : {}),
  status: r.status,
  version: r.version,
});

// ---- change events, so screens update when the store changes
const listeners = new Set<() => void>();
let revision = 0;
export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const getRevision = () => revision;
function changed() {
  revision++;
  listeners.forEach((fn) => fn());
}

// ---- writes
export function addSip(ml: number, source: SipSource, bottleId?: string, at: Date = new Date()): StoredSip {
  const row: Row = {
    id: randomUUID(),
    ml: clampSip(ml),
    source,
    bottle_id: bottleId ?? null,
    at: at.toISOString(),
    day: localDay(at),
    deleted: 0,
    status: 'pending',
    on_server: 0,
    version: 1,
  };
  db().runSync('INSERT INTO sips (id, ml, source, bottle_id, at, day) VALUES (?, ?, ?, ?, ?, ?)', [
    row.id,
    row.ml,
    row.source,
    row.bottle_id,
    row.at,
    row.day,
  ]);
  changed();
  return toSip(row);
}

/** Remove a sip. If the server never had it, it is simply dropped; otherwise the deletion is queued. */
export function removeSip(id: string) {
  const d = db();
  d.withTransactionSync(() => {
    d.runSync('DELETE FROM sips WHERE id = ? AND on_server = 0', [id]);
    d.runSync(
      "UPDATE sips SET deleted = 1, status = 'pending', version = version + 1, attempts = 0, last_error = NULL WHERE id = ?",
      [id],
    );
  });
  changed();
}

// ---- reads
export function totalForDay(day: string = localDay()): number {
  const r = db().getFirstSync<{ total: number | null }>(
    "SELECT SUM(ml) AS total FROM sips WHERE day = ? AND deleted = 0 AND status != 'rejected'",
    [day],
  );
  return r?.total ?? 0;
}

export function sipsForDay(day: string = localDay()): StoredSip[] {
  return db()
    .getAllSync<Row>("SELECT * FROM sips WHERE day = ? AND deleted = 0 AND status != 'rejected' ORDER BY at DESC", [
      day,
    ])
    .map(toSip);
}

/** Times of the latest sips, newest first (for the repeat-tap wait). */
export function recentSipTimes(limit = 2): Date[] {
  return db()
    .getAllSync<{ at: string }>(
      "SELECT at FROM sips WHERE deleted = 0 AND status != 'rejected' ORDER BY at DESC LIMIT ?",
      [limit],
    )
    .map((r) => new Date(r.at));
}

/** Sips at or after a time (for the rolling safety limits). */
export function sipsSince(iso: string): { ml: number; at: string }[] {
  return db().getAllSync<{ ml: number; at: string }>(
    "SELECT ml, at FROM sips WHERE at >= ? AND deleted = 0 AND status != 'rejected'",
    [iso],
  );
}

export function pendingCount(): number {
  return db().getFirstSync<{ n: number }>("SELECT COUNT(*) AS n FROM sips WHERE status = 'pending'")?.n ?? 0;
}

/** Oldest first, so the server receives sips in the order they were drunk. */
export function pendingBatch(limit = 50): StoredSip[] {
  return db()
    .getAllSync<Row>("SELECT * FROM sips WHERE status = 'pending' ORDER BY at ASC LIMIT ?", [limit])
    .map(toSip);
}

// ---- results of an upload
/** Mark uploaded sips as synced, unless they changed while the upload was in flight. */
export function markSynced(sips: Pick<StoredSip, 'id' | 'version'>[]) {
  if (!sips.length) return;
  const d = db();
  d.withTransactionSync(() => {
    for (const s of sips) {
      d.runSync("UPDATE sips SET status = 'synced', on_server = 1, last_error = NULL WHERE id = ? AND version = ?", [
        s.id,
        s.version,
      ]);
    }
  });
  changed();
}

/** The server refused these (too old, in the future...): stop retrying, keep the reason. */
export function markRejected(items: { id: string; version: number; reason: string }[]) {
  if (!items.length) return;
  const d = db();
  d.withTransactionSync(() => {
    for (const r of items) {
      d.runSync("UPDATE sips SET status = 'rejected', last_error = ? WHERE id = ? AND version = ?", [
        r.reason,
        r.id,
        r.version,
      ]);
    }
  });
  changed();
}

export function markFailed(ids: string[], error: string) {
  if (!ids.length) return;
  const d = db();
  d.withTransactionSync(() => {
    for (const id of ids)
      d.runSync('UPDATE sips SET attempts = attempts + 1, last_error = ? WHERE id = ?', [error, id]);
  });
}
