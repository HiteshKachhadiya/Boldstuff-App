// The user's profile (About you, Your day) and what follows from it: daily goal and sip size.
// Saved on the phone first; the sync loop uploads it to the user's Supabase profile.
import { DEFAULT_PROFILE, dailyGoal, sipSize, sipSlots, suggestedGoal, type Profile } from '@hc/shared';
import { useSyncExternalStore } from 'react';
import { useConfig } from './config';
import { kvGet, kvSet } from './db';
import { ensureUser, supabase } from './supabase';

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
  kvSet(DIRTY_KEY, ++version);
  listeners.forEach((fn) => fn());
}

// ---- upload: a version number goes up on every change, so a change made while an upload is
// in flight is uploaded again afterwards.
const DIRTY_KEY = 'profile_dirty';
let version = (() => {
  try {
    return kvGet<number>(DIRTY_KEY) ?? 0;
  } catch {
    return 0;
  }
})();
const UPLOADED_KEY = 'profile_uploaded';

export const profileNeedsUpload = () => !!supabase && state.saved && version > (kvGet<number>(UPLOADED_KEY) ?? 0);

/** Upload the profile if it changed. Throws when offline, so the sync loop retries later. */
export async function uploadProfile(): Promise<void> {
  if (!profileNeedsUpload() || !supabase) return;
  const v = version;
  const p = state.profile;
  const id = await ensureUser();
  const { error } = await supabase.from('profiles').upsert({
    id,
    name: p.name.slice(0, 40),
    age: p.age,
    gender: p.gender,
    weight_kg: p.weightKg,
    activity: p.activity,
    city: p.city.slice(0, 60),
    conditions: p.conditions,
    wake_min: p.wakeMin,
    first_sip_min: p.firstSipMin,
    home_min: p.homeMin,
    bed_min: p.bedMin,
    interval_min: p.intervalMin,
    goal_adj_ml: p.goalAdjMl,
    sip_ml: p.sipMl,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(`Saving profile: ${error.message}`);
  kvSet(UPLOADED_KEY, v);
}

export const subscribeProfile = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const getProfile = () => state.profile;
export const useProfileState = () => useSyncExternalStore(subscribeProfile, () => state);
export const useProfile = () => useProfileState().profile;

export type Goal = { goalMl: number; suggestedMl: number; sipMl: number; slots: number };

/** Goal and sip size from the profile and the admin's goal settings. */
export function useGoal(): Goal {
  const p = useProfile();
  const { settings } = useConfig();
  const goalMl = dailyGoal(p, settings);
  return { goalMl, suggestedMl: suggestedGoal(p, settings), sipMl: sipSize(p, goalMl), slots: sipSlots(p) };
}
