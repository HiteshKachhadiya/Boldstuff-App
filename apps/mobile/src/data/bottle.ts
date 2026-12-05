// Water left in the bottle (business rules R-30 to R-34). The tag can't measure water, so this is
// an estimate: the bottle starts full, each tap takes one sip out, adding by hand doesn't (it may
// be from a glass). Logging is never blocked by it.
import { localDay, refillCheck, type LeftBefore, type RefillCheck } from '@hc/shared';
import { useSyncExternalStore } from 'react';
import { kvGet, kvSet } from './db';

export type BottleState = {
  leftMl: number;
  refilledAt: string | null;
  tapsSinceRefill: number;
  /** water in the bottle right after the last refill, and the ml tapped since (for the refill check) */
  startMl: number;
  tappedMl: number;
};

const KEY = 'bottle_level';
const listeners = new Set<() => void>();
let capacity = 2100;
let state: BottleState = { leftMl: capacity, refilledAt: null, tapsSinceRefill: 0, startMl: capacity, tappedMl: 0 };
let loaded = false;

function ensure() {
  if (loaded) return;
  loaded = true;
  try {
    state = { ...state, ...(kvGet<Partial<BottleState>>(KEY) ?? {}) };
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
  set({
    ...state,
    leftMl: Math.max(0, state.leftMl - ml),
    tapsSinceRefill: state.tapsSinceRefill + 1,
    tappedMl: state.tappedMl + ml,
  });
}

/** Undo of a tap puts the water back. */
export function untapSip(ml: number) {
  ensure();
  set({
    ...state,
    leftMl: Math.min(capacity, state.leftMl + ml),
    tapsSinceRefill: Math.max(0, state.tapsSinceRefill - 1),
    tappedMl: Math.max(0, state.tappedMl - ml),
  });
}

/**
 * Refill. Before resetting, compares what really left the bottle (from the answer) with what the
 * taps logged since the last refill (R-33); returns a correction to offer, or null.
 */
export function refill(fill: 'full' | 'half', before: LeftBefore, sipMl: number): RefillCheck | null {
  ensure();
  const check = refillCheck({
    startMl: state.startMl,
    capacityMl: capacity,
    leftBefore: before,
    taps: state.tapsSinceRefill,
    tappedMl: state.tappedMl,
    sipMl,
  });
  const ml = fill === 'full' ? capacity : Math.round(capacity / 2);
  set({ leftMl: ml, refilledAt: new Date().toISOString(), tapsSinceRefill: 0, startMl: ml, tappedMl: 0 });
  // the Refill Pro badge counts refills: keep the last few dates
  kvSet(REFILLS_KEY, [...refillDates(), localDay()].slice(-20));
  return check;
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
export type { LeftBefore };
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

const REFILLS_KEY = 'refill_dates';
/** Days of the most recent refills, oldest first. */
export const refillDates = () => kvGet<string[]>(REFILLS_KEY) ?? [];
