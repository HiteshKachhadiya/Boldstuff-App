// Sip reminders (milestone "Reminders"): which reminders to schedule for today and tomorrow. Plain
// maths, so the phone can redo it after every sip and change. Rules:
// - Free: up to 2 reminder times a day, set by you. Premium: one at every sip slot.
// - Only when a sip is due: none if today's goal is met, none if you sipped within one interval,
//   and with Premium none while you are on pace for that time (R-77: never nag).
// - Never at night: only between wake-up and bedtime. Weekends: same, 2 hours later, or off.
// - Weekly summary: Sunday 7 PM.
import { sipSlots, type Profile } from './goal';

export type WeekendMode = 'same' | 'later' | 'off';

export type ReminderPrefs = {
  /** the user said yes on "Stay on track" (the phone's permission is checked separately) */
  enabled: boolean;
  sip: boolean;
  weekly: boolean;
  weekend: WeekendMode;
  /** which days get sip reminders, Monday first (mockup "Which days do you want reminders?") */
  days: boolean[];
  /** Free: the two reminder times, minutes after midnight */
  freeTimes: [number, number];
  /** when "Not now" was last tapped (ISO), so we ask again at most once a week */
  askedAt: string | null;
};

export const DEFAULT_REMINDER_PREFS: ReminderPrefs = {
  enabled: false,
  sip: true,
  weekly: true,
  weekend: 'same',
  days: [true, true, true, true, true, true, true],
  freeTimes: [11 * 60, 16 * 60],
  askedAt: null,
};

export const FREE_REMINDER_TIMES = 2;
export const WEEKEND_LATER_MIN = 120;
export const WEEKLY_SUMMARY = { weekday: 0, min: 19 * 60 } as const;

export type PlannedReminder = { at: Date; kind: 'sip' | 'weekly'; title: string; body: string };

/** Minutes after midnight of the sip slots (the first sip, then every interval). */
export function slotTimes(p: Profile): number[] {
  return Array.from({ length: sipSlots(p) }, (_, i) => p.firstSipMin + i * p.intervalMin);
}

const atMin = (day: Date, min: number) => {
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  d.setMinutes(min);
  return d;
};

/** Inside the waking day (wake-up to bedtime, which may pass midnight). */
function awake(p: Profile, min: number): boolean {
  const bed = p.bedMin > p.wakeMin ? p.bedMin : p.bedMin + 1440;
  const m = min < p.wakeMin ? min + 1440 : min;
  return m >= p.wakeMin && m < bed;
}

export function planReminders(i: {
  profile: Profile;
  prefs: ReminderPrefs;
  premium: boolean;
  goalMl: number;
  sipMl: number;
  now: Date;
  /** ml logged today, and the time of today's last sip */
  loggedMl: number;
  lastSipAt: Date | null;
  days?: number;
}): PlannedReminder[] {
  const { profile: p, prefs, premium, goalMl, sipMl, now } = i;
  const out: PlannedReminder[] = [];
  if (!prefs.enabled) return out;
  const slots = slotTimes(p);

  for (let d = 0; d < (i.days ?? 2); d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    const dayOn = prefs.days?.[(day.getDay() + 6) % 7] ?? true;
    if (prefs.sip && dayOn && !(weekend && prefs.weekend === 'off')) {
      const shift = weekend && prefs.weekend === 'later' ? WEEKEND_LATER_MIN : 0;
      const times = premium ? slots : [...prefs.freeTimes].sort((a, b) => a - b).slice(0, FREE_REMINDER_TIMES);
      for (const [k, t0] of times.entries()) {
        const t = t0 + shift;
        if (!awake(p, t % 1440)) continue;
        const at = atMin(day, t);
        if (at <= now) continue;
        if (d === 0) {
          if (i.loggedMl >= goalMl) continue;
          if (i.lastSipAt && at.getTime() - i.lastSipAt.getTime() < p.intervalMin * 60_000) continue;
          // Premium is smart: only when you'd be behind by then (a full sip short of the plan)
          if (premium) {
            const planned = Math.min(goalMl, (k + 1) * sipMl);
            if (planned - i.loggedMl < sipMl) continue;
          }
        }
        out.push({ at, kind: 'sip', title: 'Sip time!', body: `${sipMl} ml keeps you on track.` });
      }
    }
    if (prefs.weekly && day.getDay() === WEEKLY_SUMMARY.weekday) {
      const at = atMin(day, WEEKLY_SUMMARY.min);
      if (at > now)
        out.push({ at, kind: 'weekly', title: 'Your week is ready', body: 'See how your week went, with one tip.' });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}
