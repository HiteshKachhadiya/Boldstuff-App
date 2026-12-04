// Time targets on the phone: the list and "paused today", saved in the phone's database.
import { localDay, type TimeTarget } from '@hc/shared';
import { useSyncExternalStore } from 'react';
import { kvGet, kvSet } from './db';

const LIST_KEY = 'timeTargets';
const SKIP_KEY = 'timeTargetsSkip';
type State = { list: TimeTarget[]; skipDay: string | null };

let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (!state) {
    try {
      state = { list: kvGet<TimeTarget[]>(LIST_KEY) ?? [], skipDay: kvGet<string>(SKIP_KEY) ?? null };
    } catch {
      state = { list: [], skipDay: null };
    }
  }
  return state;
}

function save(next: State) {
  state = next;
  kvSet(LIST_KEY, next.list);
  kvSet(SKIP_KEY, next.skipDay);
  listeners.forEach((l) => l());
}

export function useTimeTargets(): { list: TimeTarget[]; pausedToday: boolean } {
  const s = useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, load);
  return { list: s.list, pausedToday: s.skipDay === localDay() };
}

export function saveTarget(t: TimeTarget) {
  const s = load();
  const i = s.list.findIndex((x) => x.id === t.id);
  save({ ...s, list: i < 0 ? [...s.list, t] : s.list.map((x) => (x.id === t.id ? t : x)) });
}

export function deleteTarget(id: string): TimeTarget | undefined {
  const s = load();
  const gone = s.list.find((x) => x.id === id);
  save({ ...s, list: s.list.filter((x) => x.id !== id) });
  return gone;
}

export function setTargets(list: TimeTarget[]) {
  save({ ...load(), list });
}

export function setPausedToday(paused: boolean) {
  save({ ...load(), skipDay: paused ? localDay() : null });
}
