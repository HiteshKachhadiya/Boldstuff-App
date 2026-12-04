// Where pending sips are sent. The sync engine only knows this interface, so moving from the
// stand-in server to Supabase changes this file and nothing else.
import { localDay, sipProblem, type SipLog } from '@hc/shared';
import { getNetworkStateAsync } from 'expo-network';
import { db } from './db';

export type UploadResult = {
  /** ids the server now has (new, already known, or deletion applied) */
  accepted: string[];
  /** ids the server will never take, with the reason */
  rejected: { id: string; reason: string }[];
};

/** Throws when the upload could not happen at all (offline, server down): the sync engine retries. */
export type Uploader = (sips: SipLog[]) => Promise<UploadResult>;

// ---------------------------------------------------------------------------------------------
// Stand-in server, kept in its own table on the phone. It behaves like the real one will:
// - refuses the upload when the phone is offline
// - checks each sip with the same rules (sipProblem) the server will use
// - is idempotent: the same id twice is stored once (and `received` counts the retries)
// ---------------------------------------------------------------------------------------------

/** Dev switch: make every upload fail, to test retries without airplane mode. */
export const devServer = {
  failUploads: false,
  /** the server saves the sips but the reply is lost, so the phone sends them again */
  loseReplies: false,
};

export const devUploader: Uploader = async (sips) => {
  const net = await getNetworkStateAsync();
  if (!net.isConnected || net.isInternetReachable === false) throw new Error('offline');
  await new Promise((r) => setTimeout(r, 300)); // network round trip
  if (devServer.failUploads) throw new Error('server error (simulated)');

  const accepted: string[] = [];
  const rejected: UploadResult['rejected'] = [];
  const d = db();
  d.withTransactionSync(() => {
    for (const s of sips) {
      const problem = s.deleted ? null : sipProblem(s);
      if (problem) {
        rejected.push({ id: s.id, reason: problem });
        continue;
      }
      d.runSync(
        `INSERT INTO dev_server_sips (id, ml, source, bottle_id, at, deleted) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           deleted = excluded.deleted,
           -- a repeat of what the server already has (lost reply, retry); a deletion is not a repeat
           received = received + (CASE WHEN deleted = excluded.deleted THEN 1 ELSE 0 END)`,
        [s.id, s.ml, s.source, s.bottleId ?? null, s.at, s.deleted ? 1 : 0],
      );
      accepted.push(s.id);
    }
  });
  if (devServer.loseReplies) throw new Error('reply lost (simulated)');
  return { accepted, rejected };
};

export type DevServerStats = { sips: number; ml: number; retries: number };

export function devServerStats(day: string): DevServerStats {
  // the stand-in server has no day column; match by the same local-day rule the phone uses
  const rows = db().getAllSync<{ at: string; ml: number; deleted: number; received: number }>(
    'SELECT at, ml, deleted, received FROM dev_server_sips',
  );
  let sips = 0;
  let ml = 0;
  let retries = 0;
  for (const r of rows) {
    retries += r.received - 1;
    if (r.deleted || localDay(new Date(r.at)) !== day) continue;
    sips++;
    ml += r.ml;
  }
  return { sips, ml, retries };
}
