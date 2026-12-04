// Where admin values live. The pages only know this interface, so moving from this browser
// stand-in to Supabase (milestone 1) changes this file and nothing else.
// Every save writes one change-log entry per changed value (founder: every change logged).
import {
  defaultFeatureTiers,
  defaultSettings,
  settingProblem,
  type FeatureKey,
  type FeatureTiers,
  type SettingKey,
  type SettingValue,
  type SettingValues,
} from '@hc/shared';

export type ChangeEntry = {
  id: string;
  at: string;
  by: string;
  what: string; // setting key, or feature:<key>
  from: SettingValue;
  to: SettingValue;
};

export type AdminStore = {
  settings(): SettingValues;
  saveSettings(changes: Partial<SettingValues>, by: string): ChangeEntry[];
  features(): FeatureTiers;
  setFeature(key: FeatureKey, premium: boolean, by: string): ChangeEntry;
  log(): ChangeEntry[];
  subscribe(fn: () => void): () => void;
};

// ---------------------------------------------------------------------------------------------
// Stand-in: localStorage in this browser. Same rules as the server will have (settingProblem).
// ---------------------------------------------------------------------------------------------
const KEY = 'hc-admin-dev-v1';
type Saved = { settings: SettingValues; features: FeatureTiers; log: ChangeEntry[] };

function load(): Saved {
  const base: Saved = { settings: defaultSettings(), features: defaultFeatureTiers(), log: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const s = JSON.parse(raw) as Partial<Saved>;
    // new settings added in code get their default; removed ones are dropped
    return {
      settings: { ...base.settings, ...pick(s.settings, base.settings) },
      features: { ...base.features, ...pick(s.features, base.features) },
      log: Array.isArray(s.log) ? s.log : [],
    };
  } catch {
    return base;
  }
}

function pick<T extends object>(saved: Partial<T> | undefined, shape: T): Partial<T> {
  if (!saved) return {};
  return Object.fromEntries(Object.entries(saved).filter(([k]) => k in shape)) as Partial<T>;
}

let state = load();
const listeners = new Set<() => void>();

function commit(next: Saved) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn());
}

function entry(what: string, from: SettingValue, to: SettingValue, by: string): ChangeEntry {
  return { id: crypto.randomUUID(), at: new Date().toISOString(), by, what, from, to };
}

export const localAdminStore: AdminStore = {
  settings: () => state.settings,

  saveSettings(changes, by) {
    const entries: ChangeEntry[] = [];
    for (const [k, v] of Object.entries(changes) as [SettingKey, SettingValue][]) {
      const problem = settingProblem(k, v);
      if (problem) throw new Error(`${k}: ${problem}`);
      if (state.settings[k] !== v) entries.push(entry(k, state.settings[k], v, by));
    }
    if (entries.length) {
      commit({
        ...state,
        settings: { ...state.settings, ...changes },
        log: [...entries.reverse(), ...state.log],
      });
    }
    return entries;
  },

  features: () => state.features,

  setFeature(key, premium, by) {
    const e = entry(`feature:${key}`, state.features[key], premium, by);
    commit({ ...state, features: { ...state.features, [key]: premium }, log: [e, ...state.log] });
    return e;
  },

  log: () => state.log,

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

export const adminStore: AdminStore = localAdminStore;

/** Who is signed in. In production this comes from Cloudflare Access; one admin role. */
export const currentAdmin = 'admin (dev)';
