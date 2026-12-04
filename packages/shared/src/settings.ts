// Settings the founder changes from the admin panel. The app reads the same list, so every
// value here is a default only: the live value comes from the server (milestone 1).
// Numbers are the founder's answers of 3 Dec 2026 (docs/founder/founder-answers.html).

export type SettingType = 'int' | 'rupees' | 'text' | 'email' | 'phone' | 'bool';

export type SettingDef = {
  label: string;
  help?: string;
  type: SettingType;
  default: number | string | boolean;
  min?: number;
  max?: number;
  unit?: string;
  group: SettingGroup;
};

export const SETTING_GROUPS = {
  goal: 'Daily goal',
  safety: 'Logging and safety limits',
  premium: 'Premium and free months',
  points: 'Points and coupons',
  support: 'Help and support',
} as const;
export type SettingGroup = keyof typeof SETTING_GROUPS;

export const SETTINGS = {
  // Goal and safety numbers: research report §3-4 and business rules R-27/R-28/R-36.
  // To be signed off by a nutritionist; changeable here without an app update.
  'goal.minMl': {
    group: 'goal',
    label: 'Lowest daily goal',
    type: 'int',
    default: 1800,
    min: 1000,
    max: 3000,
    unit: 'ml',
  },
  'goal.maxMl': {
    group: 'goal',
    label: 'Highest daily goal',
    type: 'int',
    default: 4000,
    min: 2500,
    max: 6000,
    unit: 'ml',
  },
  'goal.activityModerateMl': {
    group: 'goal',
    label: 'Extra for "somewhat active"',
    type: 'int',
    default: 350,
    min: 0,
    max: 1500,
    unit: 'ml',
  },
  'goal.activityHighMl': {
    group: 'goal',
    label: 'Extra for "very active"',
    type: 'int',
    default: 700,
    min: 0,
    max: 2000,
    unit: 'ml',
  },
  'goal.pregnancyMl': {
    group: 'goal',
    label: 'Extra in pregnancy',
    type: 'int',
    default: 300,
    min: 0,
    max: 1000,
    unit: 'ml',
  },
  'goal.breastfeedingMl': {
    group: 'goal',
    label: 'Extra while breastfeeding',
    type: 'int',
    default: 700,
    min: 0,
    max: 1500,
    unit: 'ml',
  },
  'safety.repeatGapSeconds': {
    group: 'safety',
    label: 'Wait before a third quick sip',
    help: 'Two sips back to back are fine; a third within this time of the second waits.',
    type: 'int',
    default: 45,
    min: 0,
    max: 600,
    unit: 'seconds',
  },
  'safety.noPoints10MinMl': {
    group: 'safety',
    label: 'In 10 minutes, over this: saved, no points',
    type: 'int',
    default: 500,
    min: 100,
    max: 3000,
    unit: 'ml',
  },
  'safety.gentle30MinMl': {
    group: 'safety',
    label: 'In 30 minutes, over this: gentle note',
    type: 'int',
    default: 750,
    min: 100,
    max: 3000,
    unit: 'ml',
  },
  'safety.caution60MinMl': {
    group: 'safety',
    label: 'In 1 hour, over this: caution',
    type: 'int',
    default: 1000,
    min: 200,
    max: 4000,
    unit: 'ml',
  },
  'safety.strong3HourMl': {
    group: 'safety',
    label: 'In 3 hours, over this: stronger caution',
    type: 'int',
    default: 2000,
    min: 500,
    max: 6000,
    unit: 'ml',
  },
  'safety.pointsCapPct': {
    group: 'safety',
    label: 'No points above this share of the daily goal',
    type: 'int',
    default: 150,
    min: 100,
    max: 300,
    unit: '%',
  },
  'premium.freeMonthsPerBottle': {
    group: 'premium',
    label: 'Free Premium months for a new bottle',
    help: 'Once per bottle, for its first registered user. Adds to Premium they already have.',
    type: 'int',
    default: 6,
    min: 0,
    max: 24,
    unit: 'months',
  },
  'premium.inviteMonths': {
    group: 'premium',
    label: 'Months for inviting a friend',
    help: 'Both people get this many Premium months.',
    type: 'int',
    default: 2,
    min: 0,
    max: 12,
    unit: 'months',
  },
  'points.perPremiumMonth': {
    group: 'points',
    label: 'Points for 1 month of Premium',
    type: 'int',
    default: 500,
    min: 1,
    max: 100000,
    unit: 'points',
  },
  'points.perRupee': {
    group: 'points',
    label: 'Points for Rs. 1 of coupon value',
    type: 'int',
    default: 4,
    min: 1,
    max: 1000,
    unit: 'points',
  },
  'coupons.validMonths': {
    group: 'points',
    label: 'Coupon valid for',
    type: 'int',
    default: 6,
    min: 1,
    max: 24,
    unit: 'months',
  },
  'coupons.minOrder': {
    group: 'points',
    label: 'Coupon needs an order above',
    type: 'rupees',
    default: 1599,
    min: 0,
    max: 100000,
  },
  'support.whatsapp': {
    group: 'support',
    label: 'Support WhatsApp number',
    help: '10-digit Indian mobile number.',
    type: 'phone',
    default: '9601296715',
  },
  'support.email': {
    group: 'support',
    label: 'Support email',
    type: 'email',
    default: 'care@boldstuff.in',
  },
} as const satisfies Record<string, SettingDef>;

export type SettingKey = keyof typeof SETTINGS;
export type SettingValue = number | string | boolean;
export type SettingValues = Record<SettingKey, SettingValue>;

export const SETTING_KEYS = Object.keys(SETTINGS) as SettingKey[];

export function defaultSettings(): SettingValues {
  return Object.fromEntries(SETTING_KEYS.map((k) => [k, SETTINGS[k].default])) as SettingValues;
}

/** Why a value can't be saved, or null if it is fine. Used by the admin form and by the server. */
export function settingProblem(key: SettingKey, value: SettingValue): string | null {
  const def: SettingDef = SETTINGS[key];
  switch (def.type) {
    case 'int':
    case 'rupees': {
      if (typeof value !== 'number' || !Number.isInteger(value)) return 'Enter a whole number.';
      if (def.min !== undefined && value < def.min) return `Must be at least ${def.min}.`;
      if (def.max !== undefined && value > def.max) return `Must be at most ${def.max}.`;
      return null;
    }
    case 'bool':
      return typeof value === 'boolean' ? null : 'Must be on or off.';
    case 'phone':
      return typeof value === 'string' && /^[6-9]\d{9}$/.test(value) ? null : 'Enter a 10-digit mobile number.';
    case 'email':
      return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Enter a valid email.';
    case 'text':
      return typeof value === 'string' && value.trim() ? null : 'Cannot be empty.';
  }
}

// ---- Free / Premium switch per feature (founder: the split must be changeable from admin)

export const FEATURES = {
  tapToLog: { label: 'Log by tapping the bottle', premium: true },
  manualLog: { label: 'Add water by hand', premium: false },
  extraReminders: { label: 'More than 2 reminders', premium: true },
  smartReminders: { label: 'Smart and hot-day reminders', premium: true },
  timeTargets: { label: 'More than 2 time targets', premium: true },
  points: { label: 'Points and rewards', premium: true },
  learnFull: { label: 'All Learn cards', premium: true },
  family: { label: 'Family (join and create)', premium: true },
  friendsLeaderboard: { label: 'Friends leaderboard', premium: true },
  history: { label: 'History and weekly summary', premium: false },
  streaks: { label: 'Streaks and challenges', premium: false },
  warranty: { label: 'Bottle warranty', premium: false },
} as const satisfies Record<string, { label: string; premium: boolean }>;

export type FeatureKey = keyof typeof FEATURES;
export type FeatureTiers = Record<FeatureKey, boolean>; // true = Premium only

export function defaultFeatureTiers(): FeatureTiers {
  return Object.fromEntries(Object.entries(FEATURES).map(([k, f]) => [k, f.premium])) as FeatureTiers;
}

// ---- Who has Premium, and the one shared "is this feature unlocked?" check

export type Entitlement = {
  /** end of paid or free Premium months (ISO time), or null if none */
  premiumUntil: string | null;
  lifetime: boolean;
};

export const NO_PREMIUM: Entitlement = { premiumUntil: null, lifetime: false };

export function hasPremium(e: Entitlement, now: Date = new Date()): boolean {
  return e.lifetime || (e.premiumUntil !== null && new Date(e.premiumUntil).getTime() > now.getTime());
}

/** Every screen and the server use this: a Free feature is always unlocked, a Premium one needs Premium. */
export function isUnlocked(feature: FeatureKey, tiers: FeatureTiers, e: Entitlement, now: Date = new Date()): boolean {
  return !tiers[feature] || hasPremium(e, now);
}

// ---- What the app downloads at start (settings + Free/Premium switches)

export type AppConfig = {
  settings: SettingValues;
  features: FeatureTiers;
  /** when admin last changed anything (ISO time) */
  updatedAt: string;
};

/**
 * Merge what the server sent over the defaults: unknown keys are dropped, missing or invalid values
 * fall back to the default. So an older app never breaks on a newer server, and the reverse.
 */
export function mergeConfig(raw: {
  settings?: Record<string, unknown>;
  features?: Record<string, unknown>;
  updatedAt?: unknown;
}): AppConfig {
  const settings = defaultSettings();
  for (const k of SETTING_KEYS) {
    const v = raw.settings?.[k];
    if ((typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') && !settingProblem(k, v)) {
      settings[k] = v;
    }
  }
  const features = defaultFeatureTiers();
  for (const k of Object.keys(features) as FeatureKey[]) {
    const v = raw.features?.[k];
    if (typeof v === 'boolean') features[k] = v;
  }
  return { settings, features, updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '' };
}
