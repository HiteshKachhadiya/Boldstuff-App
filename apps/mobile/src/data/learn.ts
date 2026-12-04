// What you've read in Learn and which tips you added to your day. Kept on the phone; tips will feed
// reminders later.
import { useSyncExternalStore } from 'react';
import { kvGet, kvSet } from './db';

type LearnState = { read: Record<string, boolean>; tips: Record<string, boolean> };

const KEY = 'learn_state';
const listeners = new Set<() => void>();
let state: LearnState = { read: {}, tips: {} };
let loaded = false;

function ensure() {
  if (loaded) return;
  loaded = true;
  try {
    state = { ...state, ...(kvGet<Partial<LearnState>>(KEY) ?? {}) };
  } catch {
    // database not ready
  }
}

function set(next: LearnState) {
  state = next;
  kvSet(KEY, state);
  listeners.forEach((fn) => fn());
}

export function markRead(...ids: string[]) {
  ensure();
  if (ids.every((id) => state.read[id])) return;
  const read = { ...state.read };
  for (const id of ids) read[id] = true;
  set({ ...state, read });
}

export function toggleTip(id: string): boolean {
  ensure();
  const on = !state.tips[id];
  set({ read: { ...state.read, [id]: true }, tips: { ...state.tips, [id]: on } });
  return on;
}

export function devResetLearn() {
  set({ read: {}, tips: {} });
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const snap = () => {
  ensure();
  return state;
};
export const useLearn = () => useSyncExternalStore(subscribe, snap);
