// Logging rules shared by the app and the server (business rules R-27 to R-29).
import { localDay } from './sips';
import type { SettingValues } from './settings';

const n = (s: SettingValues, k: keyof SettingValues) => Number(s[k]);

/**
 * R-27: two sips back to back are fine; a third within the gap of the second waits.
 * `recent` = times of the latest sips (any order). Returns ms to wait, 0 if the sip can go now.
 */
export function repeatWaitMs(recent: Date[], now: Date, s: SettingValues): number {
  const gap = n(s, 'safety.repeatGapSeconds') * 1000;
  if (gap <= 0 || recent.length < 2) return 0;
  const [last, prev] = recent.map((d) => d.getTime()).sort((a, b) => b - a) as [number, number];
  const sinceLast = now.getTime() - last;
  if (last - prev < gap && sinceLast < gap) return gap - sinceLast;
  return 0;
}

export type SafetyLevel = 'ok' | 'gentle' | 'caution' | 'strong';

export type SafetyCheck = {
  level: SafetyLevel;
  /** this sip earns no points (too much too fast, or far over the goal) */
  noPoints: boolean;
  /** ml in the last 10, 30, 60 and 180 minutes, including this sip */
  window: { m10: number; m30: number; m60: number; m180: number };
};

/** R-28: rolling limits, checked with the new sip included in `sips`. */
export function safetyCheck(
  sips: { ml: number; at: string }[],
  now: Date,
  s: SettingValues,
  goalMl: number,
): SafetyCheck {
  const t = now.getTime();
  const within = (min: number) =>
    sips.reduce((sum, x) => {
      const age = t - new Date(x.at).getTime();
      return age >= 0 && age <= min * 60_000 ? sum + x.ml : sum;
    }, 0);
  const window = { m10: within(10), m30: within(30), m60: within(60), m180: within(180) };
  const today = localDay(now);
  const dayTotal = sips.reduce((sum, x) => (localDay(new Date(x.at)) === today ? sum + x.ml : sum), 0);

  const level: SafetyLevel =
    window.m180 > n(s, 'safety.strong3HourMl')
      ? 'strong'
      : window.m60 > n(s, 'safety.caution60MinMl')
        ? 'caution'
        : window.m30 > n(s, 'safety.gentle30MinMl')
          ? 'gentle'
          : 'ok';
  const noPoints =
    window.m10 > n(s, 'safety.noPoints10MinMl') || dayTotal > (goalMl * n(s, 'safety.pointsCapPct')) / 100;
  return { level, noPoints, window };
}

export const SAFETY_TEXT: Record<Exclude<SafetyLevel, 'ok'>, { title: string; body: string }> = {
  gentle: { title: 'Nice and steady', body: 'That was a lot in a short time. Small sips through the day work best.' },
  caution: {
    title: 'Slow down a little',
    body: 'You have had over a litre in the last hour. Give your body some time before the next sip.',
  },
  strong: {
    title: 'Take a break from water',
    body: 'That is a lot in the last 3 hours. Stop for a while. If you feel unwell, talk to a doctor.',
  },
};

/** R-29: sips can be deleted for today and yesterday only. */
export function canDeleteDay(day: string, now: Date = new Date()): boolean {
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  return day === localDay(now) || day === localDay(y);
}
