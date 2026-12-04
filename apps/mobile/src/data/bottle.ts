// Water left in the bottle (business rules R-30 to R-34). The tag can't measure water, so this is
// an estimate: the bottle starts full, each tap takes one sip out, adding by hand doesn't (it may
// be from a glass). Logging is never blocked by it.
import { useSyncExternalStore } from 'react';
import { kvGet, kvSet } from './db';

export type BottleState = { leftMl: number; refilledAt: string | null; tapsSinceRefill: number };

const KEY = 'bottle_level';
const listeners = new Set<() => void>();
let capacity = 2100;
let state: BottleState = { leftMl: capacity, refilledAt: null, tapsSinceRefill: 0 };
let loaded = false;

function ensure() {
  if (loaded) return;
  loaded = true;
  try {
    state = kvGet<BottleState>(KEY) ?? state;
  } catch {
    // database not ready
  }
}

function set(next: BottleState) {
  state = next;
  kvSet(KEY, state);
  listeners.forEach((fn) => fn());
}

/** The bottle's size (from its model). One bottle until the bottles task. */
export function setCapacity(ml: number) {
  capacity = ml;
}

export function tapSip(ml: number) {
  ensure();
  set({ ...state, leftMl: Math.max(0, state.leftMl - ml), tapsSinceRefill: state.tapsSinceRefill + 1 });
}

/** Undo of a tap puts the water back. */
export function untapSip(ml: number) {
  ensure();
  set({
    ...state,
    leftMl: Math.min(capacity, state.leftMl + ml),
    tapsSinceRefill: Math.max(0, state.tapsSinceRefill - 1),
  });
}

export function refill(fill: 'full' | 'half') {
  ensure();
  set({
    leftMl: fill === 'full' ? capacity : Math.round(capacity / 2),
    refilledAt: new Date().toISOString(),
    tapsSinceRefill: 0,
  });
}

/** "Still has water": keep about two sips in the bottle. */
export function stillHasWater(sipMl: number) {
  ensure();
  set({ ...state, leftMl: Math.min(capacity, 2 * sipMl) });
}

export type BottleLevel = 'ok' | 'low' | 'empty';
export const bottleLevel = (leftMl: number, sipMl: number): BottleLevel =>
  leftMl <= 0 ? 'empty' : leftMl <= sipMl * 1.5 ? 'low' : 'ok';

/** For the refill question, pre-picked from our estimate. */
export type LeftBefore = 'empty' | 'little' | 'half' | 'most';
export function estimateLeft(leftMl: number): LeftBefore {
  const f = leftMl / capacity;
  return f < 0.08 ? 'empty' : f < 0.35 ? 'little' : f < 0.65 ? 'half' : 'most';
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
export const useBottle = () => useSyncExternalStore(subscribe, snap);
export const bottleCapacity = () => capacity;
