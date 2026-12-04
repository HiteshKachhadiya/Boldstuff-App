// Sync engine: uploads pending sips in batches, oldest first.
// Runs after every change, when the network comes back, when the app comes to the front,
// and on retry with growing waits (5 s, 10 s, 20 s ... up to 5 min) after a failure.
import { useSyncExternalStore } from 'react';
import { profileNeedsUpload, subscribeProfile, uploadProfile } from './profile';
import { AppState } from 'react-native';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import * as store from './sipStore';
import { supabase } from './supabase';
import { devUploader, supabaseUploader, type Uploader } from './uploader';

export type SyncStatus = {
  online: boolean;
  syncing: boolean;
  pending: number;
  lastSyncAt: string | null;
  lastError: string | null;
};

const BATCH = 50;
const FIRST_RETRY_MS = 5_000;
const MAX_RETRY_MS = 5 * 60_000;

let uploader: Uploader = supabase ? supabaseUploader : devUploader;
let status: SyncStatus = { online: true, syncing: false, pending: 0, lastSyncAt: null, lastError: null };
const listeners = new Set<() => void>();
let running = false;
let again = false;
let failures = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;

function set(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch };
  listeners.forEach((fn) => fn());
}

/** Swap where sips go (the Supabase uploader replaces the stand-in in the Supabase task). */
export function setUploader(u: Uploader) {
  uploader = u;
}

/** Ask for a sync. Safe to call often: runs at most one at a time, and once more if asked meanwhile. */
export function requestSync() {
  if (running) {
    again = true;
    return;
  }
  void run();
}

async function run() {
  running = true;
  set({ syncing: true });
  try {
    do {
      again = false;
      for (;;) {
        const batch = store.pendingBatch(BATCH);
        if (!batch.length) break;
        const versions = new Map(batch.map((s) => [s.id, s.version]));
        const result = await uploader(batch.map(({ status: _s, version: _v, ...sip }) => sip));
        store.markSynced(result.accepted.map((id) => ({ id, version: versions.get(id)! })));
        store.markRejected(result.rejected.map((r) => ({ ...r, version: versions.get(r.id)! })));
        if (result.accepted.length + result.rejected.length === 0) break; // nothing moved: avoid a loop
      }
      await uploadProfile();
    } while (again);
    failures = 0;
    set({ lastSyncAt: new Date().toISOString(), lastError: null });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    store.markFailed(
      store.pendingBatch(BATCH).map((s) => s.id),
      message,
    );
    failures++;
    set({ lastError: message });
    scheduleRetry();
  } finally {
    running = false;
    set({ syncing: false, pending: store.pendingCount() });
  }
}

function scheduleRetry() {
  if (retryTimer) clearTimeout(retryTimer);
  const wait = Math.min(MAX_RETRY_MS, FIRST_RETRY_MS * 2 ** (failures - 1));
  retryTimer = setTimeout(() => {
    retryTimer = null;
    requestSync();
  }, wait);
}

/** Start once, at app start. */
export function startSync() {
  if (started) return;
  started = true;
  set({ pending: store.pendingCount() });

  store.subscribe(() => {
    set({ pending: store.pendingCount() });
    requestSync();
  });
  subscribeProfile(() => {
    if (profileNeedsUpload()) requestSync();
  });

  void getNetworkStateAsync().then((n) => set({ online: !!n.isConnected && n.isInternetReachable !== false }));
  addNetworkStateListener((n) => {
    const online = !!n.isConnected && n.isInternetReachable !== false;
    const cameBack = online && !status.online;
    set({ online });
    if (cameBack) {
      failures = 0; // back online: try now, not after the backoff
      requestSync();
    }
  });

  AppState.addEventListener('change', (s) => {
    if (s === 'active') requestSync();
  });

  requestSync();
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => status,
  );
}
