// The user's profile (About you, Your day) and what follows from it: daily goal and sip size.
// Saved on the phone; uploaded to their account with the Supabase task.
import { DEFAULT_PROFILE, dailyGoal, sipSize, sipSlots, suggestedGoal, type Profile } from '@hc/shared';
import { useSyncExternalStore } from 'react';
import { useConfig } from './config';
import { kvGet, kvSet } from './db';

const KEY = 'profile';
const listeners = new Set<() => void>();

function load(): { profile: Profile; saved: boolean } {
  try {
    const p = kvGet<Partial<Profile>>(KEY);
    if (p) return { profile: { ...DEFAULT_PROFILE, ...p }, saved: true };
  } catch {
    // database not ready
  }
  return { profile: DEFAULT_PROFILE, saved: false };
}

let state = load();

export function setProfile(patch: Partial<Profile>) {
  state = { profile: { ...state.profile, ...patch }, saved: true };
  kvSet(KEY, state.profile);
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const getProfile = () => state.profile;
export const useProfileState = () => useSyncExternalStore(subscribe, () => state);
export const useProfile = () => useProfileState().profile;

export type Goal = { goalMl: number; suggestedMl: number; sipMl: number; slots: number };

/** Goal and sip size from the profile and the admin's goal settings. */
export function useGoal(): Goal {
  const p = useProfile();
  const { settings } = useConfig();
  const goalMl = dailyGoal(p, settings);
  return { goalMl, suggestedMl: suggestedGoal(p, settings), sipMl: sipSize(p, goalMl), slots: sipSlots(p) };
}
