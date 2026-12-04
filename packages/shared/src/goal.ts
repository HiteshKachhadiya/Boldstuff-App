// Daily goal and sip size: "goal engine B" from the final mockup, based on the research report
// (docs/research/water-intake-research-report.html §3-4). Start from the amount from drinks
// for the person's sex (EFSA: 2.5 L men, 2.0 L women, 2.25 L when not given); weight only nudges
// it (±10 ml per kg from a reference weight, at most ±300 ml, stops at 100 kg); then activity,
// pregnancy and breastfeeding. Kept between the admin's lowest and highest goal. Always an estimate.
import type { SettingValues } from './settings';

export type Gender = 'Female' | 'Male';
export type Activity = 'low' | 'moderate' | 'high';
export type Condition = 'Pregnancy' | 'Breastfeeding' | 'Kidney or heart condition' | 'Other';

export type Profile = {
  name: string;
  age: number;
  gender: Gender | null;
  weightKg: number;
  activity: Activity;
  city: string;
  conditions: Condition[];
  /** minutes after midnight */
  wakeMin: number;
  firstSipMin: number;
  homeMin: number;
  bedMin: number;
  intervalMin: number;
  /** the user's change to the suggested goal (from the goal sheet) */
  goalAdjMl: number;
  /** a sip size the user picked, or null to follow the goal */
  sipMl: number | null;
};

export const DEFAULT_PROFILE: Profile = {
  name: '',
  age: 29,
  gender: null,
  weightKg: 70,
  activity: 'moderate',
  city: '',
  conditions: [],
  wakeMin: 7 * 60,
  firstSipMin: 8 * 60,
  homeMin: 19 * 60,
  bedMin: 22 * 60,
  intervalMin: 60,
  goalAdjMl: 0,
  sipMl: null,
};

export const AGE_RANGE = [18, 90] as const;
export const WEIGHT_RANGE = [35, 140] as const;
export const INTERVALS = [30, 45, 60, 90, 120] as const;

const BASE: Record<Gender | 'unknown', { ml: number; refKg: number }> = {
  Male: { ml: 2500, refKg: 70 },
  Female: { ml: 2000, refKg: 60 },
  unknown: { ml: 2250, refKg: 65 },
};

const round10 = (v: number) => Math.round(v / 10) * 10;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const num = (s: SettingValues, k: keyof SettingValues) => Number(s[k]);

export type GoalParts = { base: number; weight: number; activity: number; life: number; raw: number };

export function goalParts(p: Profile, s: SettingValues): GoalParts {
  const b = BASE[p.gender ?? 'unknown'];
  const weight = clamp((Math.min(100, p.weightKg) - b.refKg) * 10, -300, 300);
  const activity =
    p.activity === 'high'
      ? num(s, 'goal.activityHighMl')
      : p.activity === 'moderate'
        ? num(s, 'goal.activityModerateMl')
        : 0;
  const life = p.conditions.includes('Breastfeeding')
    ? num(s, 'goal.breastfeedingMl')
    : p.conditions.includes('Pregnancy')
      ? num(s, 'goal.pregnancyMl')
      : 0;
  return { base: b.ml, weight, activity, life, raw: b.ml + weight + activity + life };
}

const limits = (s: SettingValues) => [num(s, 'goal.minMl'), num(s, 'goal.maxMl')] as const;

/** What we suggest before the user changes anything. */
export function suggestedGoal(p: Profile, s: SettingValues): number {
  const [lo, hi] = limits(s);
  return clamp(round10(goalParts(p, s).raw), lo, hi);
}

/** Today's goal: the suggestion plus the user's own change, kept within the limits. */
export function dailyGoal(p: Profile, s: SettingValues): number {
  const [lo, hi] = limits(s);
  return clamp(round10(goalParts(p, s).raw + p.goalAdjMl), lo, hi);
}

/** The adjustment that makes the goal `goalMl` (used by the goal sheet). */
export function goalAdjFor(p: Profile, s: SettingValues, goalMl: number): number {
  const [lo, hi] = limits(s);
  return clamp(round10(goalMl), lo, hi) - round10(goalParts(p, s).raw);
}

/** How many sips fit between the first sip and an hour before bed, one every interval. */
export function sipSlots(p: Profile): number {
  let end = p.bedMin - 60;
  if (end <= p.firstSipMin) end += 24 * 60; // sleeps after midnight
  return Math.max(1, Math.floor((end - p.firstSipMin) / p.intervalMin) + 1);
}

/** The time of the last planned sip (minutes after midnight, may pass 24h). */
export const lastSipMin = (p: Profile) => p.firstSipMin + (sipSlots(p) - 1) * p.intervalMin;

export function suggestedSip(goalMl: number, slots: number): number {
  return clamp(round10(goalMl / slots), 50, 250);
}

/** One sip: the user's own size, or goal ÷ sips in their day (50 to 250 ml). */
export function sipSize(p: Profile, goalMl: number): number {
  return p.sipMl ?? suggestedSip(goalMl, sipSlots(p));
}

/** True when even 250 ml sips can't reach the goal in the planned sips. */
export const sipsTooFew = (p: Profile, goalMl: number) => goalMl / sipSlots(p) > 250;

export function fmtClock(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
