// Admin settings and Free/Premium switches on the phone.
// At start the app shows the last copy it saved (so it works offline), then downloads the latest
// in the background and again whenever the app comes to the front. A change in admin therefore
// reaches the app on its next open, without an app update.
import {
  defaultFeatureTiers,
  defaultSettings,
  isUnlocked,
  mergeConfig,
  NO_PREMIUM,
  type AppConfig,
  type Entitlement,
  type FeatureKey,
  type FeatureTiers,
  type SettingKey,
  type SettingValue,
  type SettingValues,
} from '@hc/shared';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { kvGet, kvSet } from './db';
import { supabase } from './supabase';

/** Downloads the current config. Throws when it can't (offline, server down): the cached copy stays. */
export type ConfigSource = () => Promise<{
  settings?: Record<string, unknown>;
  features?: Record<string, unknown>;
  updatedAt?: unknown;
}>;

export type ConfigState = AppConfig & {
  /** where the values came from: built-in defaults, the saved copy, or a fresh download */
  from: 'defaults' | 'cache' | 'server';
  fetchedAt: string | null;
  lastError: string | null;
  entitlement: Entitlement;
};

const CACHE_KEY = 'config_cache';
const ENTITLEMENT_KEY = 'entitlement';

// ---------------------------------------------------------------------------------------------
// Stand-in server until Supabase: its values live on the phone, and the dev screen changes them
// the way the admin panel will. Refuses when offline, like the real one.
// ---------------------------------------------------------------------------------------------
const DEV_SERVER_KEY = 'dev_server_config';
type DevServer = { settings: SettingValues; features: FeatureTiers; updatedAt: string };

function devServerRead(): DevServer {
  return (
    kvGet<DevServer>(DEV_SERVER_KEY) ?? {
      settings: defaultSettings(),
      features: defaultFeatureTiers(),
      updatedAt: new Date(0).toISOString(),
    }
  );
}

export const devAdmin = {
  read: devServerRead,
  setFeature(key: FeatureKey, premium: boolean) {
    const s = devServerRead();
    kvSet(DEV_SERVER_KEY, {
      ...s,
      features: { ...s.features, [key]: premium },
      updatedAt: new Date().toISOString(),
    });
  },
  setSetting(key: SettingKey, value: SettingValue) {
    const s = devServerRead();
    kvSet(DEV_SERVER_KEY, { ...s, settings: { ...s.settings, [key]: value }, updatedAt: new Date().toISOString() });
  },
};

export const devConfigSource: ConfigSource = async () => {
  const net = await getNetworkStateAsync();
  if (!net.isConnected || net.isInternetReachable === false) throw new Error('offline');
  await new Promise((r) => setTimeout(r, 300)); // network round trip
  return devServerRead();
};

// ---------------------------------------------------------------------------------------------

/** Supabase: get_app_config() is readable before sign-in. */
export const supabaseConfigSource: ConfigSource = async () => {
  if (!supabase) throw new Error('Supabase is not set up');
  const { data, error } = await supabase.rpc('get_app_config');
  if (error) throw new Error(error.message);
  return (data ?? {}) as Awaited<ReturnType<ConfigSource>>;
};

let source: ConfigSource = supabase ? supabaseConfigSource : devConfigSource;
const listeners = new Set<() => void>();
let state: ConfigState = initialState();
let loading: Promise<void> | null = null;
let started = false;

function initialState(): ConfigState {
  let cached: (AppConfig & { fetchedAt: string }) | null = null;
  let entitlement = NO_PREMIUM;
  try {
    cached = kvGet<AppConfig & { fetchedAt: string }>(CACHE_KEY);
    entitlement = kvGet<Entitlement>(ENTITLEMENT_KEY) ?? NO_PREMIUM;
  } catch {
    // database not ready: start from defaults
  }
  if (cached) {
    return { ...mergeConfig(cached), from: 'cache', fetchedAt: cached.fetchedAt, lastError: null, entitlement };
  }
  return {
    settings: defaultSettings(),
    features: defaultFeatureTiers(),
    updatedAt: '',
    from: 'defaults',
    fetchedAt: null,
    lastError: null,
    entitlement,
  };
}

function set(patch: Partial<ConfigState>) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

/** Swap where config comes from (Supabase replaces the stand-in in the Supabase task). */
export function setConfigSource(s: ConfigSource) {
  source = s;
}

/** Download the latest config; on failure keep what we have. Calls made meanwhile share one download. */
export function refreshConfig(): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    try {
      const config = mergeConfig(await source());
      const fetchedAt = new Date().toISOString();
      kvSet(CACHE_KEY, { ...config, fetchedAt });
      set({ ...config, from: 'server', fetchedAt, lastError: null });
    } catch (e) {
      set({ lastError: e instanceof Error ? e.message : String(e) });
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** Call once at app start. Downloads now, each time the app comes back to the front, and when the
 * network returns after a failed download (so an app opened offline catches up without a restart). */
export function startConfig(): () => void {
  if (started) return () => {};
  started = true;
  void refreshConfig();
  const sub = AppState.addEventListener('change', (s) => {
    if (s === 'active') void refreshConfig();
  });
  const net = addNetworkStateListener((n) => {
    const online = !!n.isConnected && n.isInternetReachable !== false;
    if (online && state.lastError) void refreshConfig();
  });
  return () => {
    started = false;
    sub.remove();
    net.remove();
  };
}

/** Premium status. Kept on the server from milestone 7; set by the dev screen until then. */
export function setEntitlement(e: Entitlement) {
  kvSet(ENTITLEMENT_KEY, e);
  set({ entitlement: e });
}

// ---- reading it

export const subscribeConfig = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const snapshot = () => state;

export const getConfig = () => state;
export const useConfig = () => useSyncExternalStore(subscribeConfig, snapshot);

export function useSetting<K extends SettingKey>(key: K): SettingValues[K] {
  return useConfig().settings[key];
}

/** The one check every screen uses. */
export function useUnlocked(feature: FeatureKey): boolean {
  const c = useConfig();
  return isUnlocked(feature, c.features, c.entitlement);
}
