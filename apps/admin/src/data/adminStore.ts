// Where admin values live. The pages only know this interface: Supabase when it is set up
// (apps/admin/.env), otherwise a stand-in kept in this browser.
// Every save writes one change-log entry per changed value (founder: every change logged).
import {
  defaultFeatureTiers,
  defaultSettings,
  FEATURES,
  mergeConfig,
  settingProblem,
  SETTING_KEYS,
  type FeatureKey,
  type FeatureTiers,
  type SettingKey,
  type SettingValue,
  type SettingValues,
} from '@hc/shared';
import { getAuth, supabase } from './supabase';

export type ChangeEntry = {
  id: string;
  at: string;
  by: string;
  what: string; // setting key, or feature:<key>
  from: SettingValue;
  to: SettingValue;
};

export type StoreStatus = {
  /** first load finished (or failed) */
  ready: boolean;
  error: string | null;
};

export type AdminStore = {
  /** where values are saved, shown in the header */
  where: 'supabase' | 'browser';
  settings(): SettingValues;
  features(): FeatureTiers;
  log(): ChangeEntry[];
  status(): StoreStatus;
  /** read everything again from where it is kept */
  reload(): Promise<void>;
  /** saves only values that changed; returns how many changed */
  saveSettings(changes: Partial<SettingValues>): Promise<number>;
  setFeature(key: FeatureKey, premium: boolean): Promise<void>;
  subscribe(fn: () => void): () => void;
};

type State = { settings: SettingValues; features: FeatureTiers; log: ChangeEntry[]; status: StoreStatus };

/** Shared by both stores: state, listeners and the same value checks (settingProblem). */
function makeState(initial: State) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch: Partial<State>) {
      state = { ...state, ...patch };
      listeners.forEach((fn) => fn());
    },
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}

function check(changes: Partial<SettingValues>) {
  for (const [k, v] of Object.entries(changes) as [SettingKey, SettingValue][]) {
    const problem = settingProblem(k, v);
    if (problem) throw new Error(`${k}: ${problem}`);
  }
}

const who = () => getAuth().session?.user.email ?? 'admin (dev)';

// ---------------------------------------------------------------------------------------------
// Stand-in: localStorage in this browser.
// ---------------------------------------------------------------------------------------------
const KEY = 'hc-admin-dev-v1';
type Saved = { settings: SettingValues; features: FeatureTiers; log: ChangeEntry[] };

function loadLocal(): Saved {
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

function entry(what: string, from: SettingValue, to: SettingValue): ChangeEntry {
  return { id: crypto.randomUUID(), at: new Date().toISOString(), by: who(), what, from, to };
}

function localStore(): AdminStore {
  const s = makeState({ ...loadLocal(), status: { ready: true, error: null } });
  const commit = (patch: Partial<Saved>) => {
    s.set(patch);
    const { settings, features, log } = s.get();
    localStorage.setItem(KEY, JSON.stringify({ settings, features, log }));
  };
  return {
    where: 'browser',
    settings: () => s.get().settings,
    features: () => s.get().features,
    log: () => s.get().log,
    status: () => s.get().status,
    reload: async () => s.set(loadLocal()),
    async saveSettings(changes) {
      check(changes);
      const cur = s.get();
      const entries = (Object.entries(changes) as [SettingKey, SettingValue][])
        .filter(([k, v]) => cur.settings[k] !== v)
        .map(([k, v]) => entry(k, cur.settings[k], v));
      if (entries.length) {
        commit({ settings: { ...cur.settings, ...changes }, log: [...entries.reverse(), ...cur.log] });
      }
      return entries.length;
    },
    async setFeature(key, premium) {
      const cur = s.get();
      if (cur.features[key] === premium) return;
      const e = entry(`feature:${key}`, cur.features[key], premium);
      commit({ features: { ...cur.features, [key]: premium }, log: [e, ...cur.log] });
    },
    subscribe: s.subscribe,
  };
}

// ---------------------------------------------------------------------------------------------
// Supabase: values from get_app_config(), saves through admin_save() (admins only, logged).
// ---------------------------------------------------------------------------------------------
type LogRow = {
  id: number;
  at: string;
  by_email: string | null;
  what: string;
  old_value: SettingValue | null;
  new_value: SettingValue;
};

const LOG_LIMIT = 300;

function supabaseStore(db: NonNullable<typeof supabase>): AdminStore {
  const s = makeState({
    settings: defaultSettings(),
    features: defaultFeatureTiers(),
    log: [],
    status: { ready: false, error: null },
  });

  // a change from the default has no old value on the server: show the default instead
  const defaultOf = (what: string): SettingValue => {
    if (what.startsWith('feature:')) {
      const k = what.slice(8) as FeatureKey;
      return k in FEATURES ? defaultFeatureTiers()[k] : '';
    }
    return (SETTING_KEYS as readonly string[]).includes(what) ? defaultSettings()[what as SettingKey] : '';
  };

  async function reload() {
    try {
      const [config, log] = await Promise.all([
        db.rpc('get_app_config'),
        db
          .from('admin_changes')
          .select('id, at, by_email, what, old_value, new_value')
          .order('at', { ascending: false })
          .limit(LOG_LIMIT),
      ]);
      if (config.error) throw new Error(config.error.message);
      if (log.error) throw new Error(log.error.message);
      const merged = mergeConfig((config.data ?? {}) as Parameters<typeof mergeConfig>[0]);
      s.set({
        settings: merged.settings,
        features: merged.features,
        log: (log.data as LogRow[]).map((r) => ({
          id: String(r.id),
          at: r.at,
          by: r.by_email ?? 'unknown',
          what: r.what,
          from: r.old_value ?? defaultOf(r.what),
          to: r.new_value,
        })),
        status: { ready: true, error: null },
      });
    } catch (e) {
      s.set({ status: { ready: true, error: e instanceof Error ? e.message : String(e) } });
    }
  }

  async function save(settings: Partial<SettingValues>, features: Partial<FeatureTiers>): Promise<number> {
    const { data, error } = await db.rpc('admin_save', { settings, features });
    if (error) throw new Error(error.message);
    await reload();
    return typeof data === 'number' ? data : 0;
  }

  return {
    where: 'supabase',
    settings: () => s.get().settings,
    features: () => s.get().features,
    log: () => s.get().log,
    status: () => s.get().status,
    reload,
    async saveSettings(changes) {
      check(changes);
      const cur = s.get().settings;
      const changed = Object.fromEntries(
        (Object.entries(changes) as [SettingKey, SettingValue][]).filter(([k, v]) => cur[k] !== v),
      );
      if (Object.keys(changed).length === 0) return 0;
      return save(changed, {});
    },
    async setFeature(key, premium) {
      if (s.get().features[key] === premium) return;
      // show it at once; reload() puts back the server's value if the save fails
      s.set({ features: { ...s.get().features, [key]: premium } });
      try {
        await save({}, { [key]: premium });
      } catch (e) {
        await reload();
        throw e;
      }
    },
    subscribe: s.subscribe,
  };
}

export const adminStore: AdminStore = supabase ? supabaseStore(supabase) : localStore();
