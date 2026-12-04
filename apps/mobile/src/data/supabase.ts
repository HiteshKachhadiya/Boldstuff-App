// The Supabase connection. Used only when the project URL and publishable key are set
// (apps/mobile/.env, never committed); without them the app keeps using the stand-in server.
// Until phone sign-in (milestone 3) each phone signs in anonymously, so its rows are its own.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import Storage from 'expo-sqlite/kv-store';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY; // publishable key: safe in the app

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: { storage: Storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
      })
    : null;

if (supabase) {
  // refresh the session only while the app is in front (Supabase's advice for React Native)
  AppState.addEventListener('change', (s) => {
    if (s === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

let signingIn: Promise<string> | null = null;

/** The signed-in user's id, signing in anonymously the first time. Throws when offline. */
export async function ensureUser(): Promise<string> {
  if (!supabase) throw new Error('Supabase is not set up');
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user.id;
  signingIn ??= (async () => {
    try {
      const { data: d, error } = await supabase.auth.signInAnonymously();
      if (error || !d.user) throw new Error(error?.message ?? 'sign-in failed');
      return d.user.id;
    } finally {
      signingIn = null;
    }
  })();
  return signingIn;
}
