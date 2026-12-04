// The Supabase connection for the admin panel. Used when VITE_SUPABASE_URL and VITE_SUPABASE_KEY are
// set (apps/admin/.env, never committed); without them the panel keeps its browser-only stand-in.
// Only users listed in public.admins can change anything: the database checks it in admin_save().
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined; // publishable key

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

export type AuthState = {
  /** still checking for a saved session */
  loading: boolean;
  session: Session | null;
  /** the signed-in user is in public.admins */
  isAdmin: boolean;
};

let auth: AuthState = { loading: !!supabase, session: null, isAdmin: false };
const listeners = new Set<() => void>();

function set(next: AuthState) {
  auth = next;
  listeners.forEach((fn) => fn());
}

async function update(session: Session | null) {
  // anonymous users (the app's phones) are never admins
  if (!supabase || !session || session.user.is_anonymous) {
    set({ loading: false, session, isAdmin: false });
    return;
  }
  const { data, error } = await supabase.rpc('is_admin');
  set({ loading: false, session, isAdmin: !error && data === true });
}

if (supabase) {
  void supabase.auth.getSession().then(({ data }) => update(data.session));
  supabase.auth.onAuthStateChange((event, session) => {
    // token refreshes keep the same user: no need to ask is_admin() again
    if (event === 'TOKEN_REFRESHED' && session?.user.id === auth.session?.user.id) {
      set({ ...auth, session });
      return;
    }
    // run outside the auth callback (Supabase advises against awaiting inside it)
    setTimeout(() => void update(session), 0);
  });
}

export async function signIn(email: string, password: string): Promise<string | null> {
  if (!supabase) return 'Supabase is not set up';
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? error.message : null;
}

export async function signOut() {
  await supabase?.auth.signOut();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
export const useAuth = () => useSyncExternalStore(subscribe, () => auth);
export const getAuth = () => auth;
