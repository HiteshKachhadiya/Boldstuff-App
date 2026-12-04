// What you've read in Learn and which tips you added to your day. Kept on the phone; tips will feed
// reminders later.
import { useSyncExternalStore } from 'react';
import { localDay } from '@hc/shared';
import { kvGet, kvSet } from './db';

type LearnState = {
  read: Record<string, boolean>;
  tips: Record<string, boolean>;
  /** "Learned something?": 1 = 🤩, -1 = 😐 */
  help: Record<string, 1 | -1>;
  /** days (YYYY-MM-DD) you read at least one card, for the Learn streak */
  days: Record<string, boolean>;
};

const KEY = 'learn_state';
const listeners = new Set<() => void>();
let state: LearnState = { read: {}, tips: {}, help: {}, days: {} };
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
  set({ ...state, read, days: { ...state.days, [localDay()]: true } });
}

export function toggleTip(id: string): boolean {
  ensure();
  const on = !state.tips[id];
  set({ ...state, read: { ...state.read, [id]: true }, tips: { ...state.tips, [id]: on } });
  return on;
}

export function setHelp(id: string, v: 1 | -1) {
  ensure();
  set({ ...state, help: { ...state.help, [id]: v } });
}

/** Days in a row with at least one card read, ending today or yesterday. */
export function learnStreak(days: Record<string, boolean>, today = localDay()): number {
  const d = new Date(`${today}T12:00:00`);
  if (!days[today]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[localDay(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function devResetLearn() {
  set({ read: {}, tips: {}, help: {}, days: {} });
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
