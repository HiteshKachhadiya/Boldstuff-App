// History maths (milestone 6), from the final mockup's History screen. Pure functions on local
// calendar days ("YYYY-MM-DD"), so the app and later the server agree on totals, streaks and charts.
import { localDay } from './sips';

/** Local midnight of a "YYYY-MM-DD" day. */
export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
}

export function addDays(day: string, n: number): string {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return localDay(d);
}

/** Whole days from a to b (b later = positive). Safe across daylight-saving changes. */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);
}

/** Monday of the week the day is in (weeks start on Monday, as in the mockup). */
export function weekStart(day: string): string {
  const wd = (parseDay(day).getDay() + 6) % 7; // Monday = 0
  return addDays(day, -wd);
}

/** The 7 days Monday to Sunday of the week the day is in. */
export function weekDays(day: string): string[] {
  const mon = weekStart(day);
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i));
}

/** Calendar cells for a month, Monday first: null for the blanks before the 1st. */
export function monthCells(year: number, month0: number): (string | null)[] {
  const first = new Date(year, month0, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month0 + 1, 0).getDate();
  return [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => localDay(new Date(year, month0, i + 1))),
  ];
}

export const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

// ---- one day

export type DayStatus =
  /** goal reached */
  | 'met'
  /** 75% or more, not reached */
  | 'close'
  /** below 75% on a finished day */
  | 'missed'
  /** today, not reached yet */
  | 'today'
  /** before the first logged day (not counted), or in the future */
  | 'none';

/** Close counts from 75% of the goal (mockup legend "Close (75%+)"). */
export const CLOSE_PCT = 75;

export function dayStatus(
  totalMl: number,
  goalMl: number,
  day: string,
  today: string,
  firstDay: string | null,
): DayStatus {
  if (!firstDay || day < firstDay || day > today) return 'none';
  if (totalMl >= goalMl) return 'met';
  if (day === today) return 'today';
  return totalMl * 100 >= goalMl * CLOSE_PCT ? 'close' : 'missed';
}

/** Water per hour from fromHour to toHour (exclusive), by the hour each sip was drunk. */
export function hourBuckets(sips: { ml: number; at: string }[], fromHour = 7, toHour = 23): number[] {
  const out = Array<number>(toHour - fromHour).fill(0);
  for (const s of sips) {
    const h = new Date(s.at).getHours();
    if (h >= fromHour && h < toHour) out[h - fromHour]! += s.ml;
  }
  return out;
}

/** Morning (before noon), afternoon (noon to 5 PM), evening (after 5 PM): the no-bottle month view. */
export function timeOfDay(sips: { ml: number; at: string }[]): { morning: number; afternoon: number; evening: number } {
  const t = { morning: 0, afternoon: 0, evening: 0 };
  for (const s of sips) {
    const m = new Date(s.at).getHours() * 60 + new Date(s.at).getMinutes();
    if (m < 720) t.morning += s.ml;
    else if (m < 1020) t.afternoon += s.ml;
    else t.evening += s.ml;
  }
  return t;
}

// ---- streaks

/**
 * Current and best run of days with the goal met. Today counts once it is met, and an unmet today
 * doesn't break the current streak yet (the day isn't over). Days before the first logged day don't count.
 */
export function streaks(
  totals: Record<string, number>,
  goalFor: (day: string) => number,
  today: string,
  firstDay: string | null,
): { current: number; best: number } {
  if (!firstDay) return { current: 0, best: 0 };
  const met = (d: string) => (totals[d] ?? 0) >= goalFor(d);
  let best = 0;
  let run = 0;
  for (let d = firstDay; d <= today; d = addDays(d, 1)) {
    run = met(d) ? run + 1 : d === today ? run : 0;
    best = Math.max(best, run);
  }
  let current = 0;
  for (let d = met(today) ? today : addDays(today, -1); d >= firstDay && met(d); d = addDays(d, -1)) current++;
  return { current, best };
}

// ---- week

export type WeekStats = {
  /** finished days (and today once met) that count */
  counted: number;
  met: number;
  /** average ml a day over the counted days */
  averageMl: number;
  bestDay: string | null;
};

export function weekStats(
  days: string[],
  totals: Record<string, number>,
  goalFor: (day: string) => number,
  today: string,
  firstDay: string | null,
): WeekStats {
  const counted = days.filter((d) => {
    const s = dayStatus(totals[d] ?? 0, goalFor(d), d, today, firstDay);
    return s === 'met' || s === 'close' || s === 'missed';
  });
  const sum = counted.reduce((x, d) => x + (totals[d] ?? 0), 0);
  const bestDay = counted.reduce<string | null>(
    (b, d) => ((totals[d] ?? 0) > 0 && (!b || (totals[d] ?? 0) > (totals[b] ?? 0)) ? d : b),
    null,
  );
  return {
    counted: counted.length,
    met: counted.filter((d) => (totals[d] ?? 0) >= goalFor(d)).length,
    averageMl: counted.length ? Math.round(sum / counted.length) : 0,
    bestDay,
  };
}

/** Insights need this many days with sips first (mockup: "Insights unlock after 3 days"). */
export const INSIGHT_MIN_DAYS = 3;

/**
 * One plain sentence about the week, or null until there are enough days. Afternoons (2 PM to 5 PM)
 * below 75% of plan on 2+ weekdays is the mockup's example.
 */
export function weekInsight(
  weekdays: { day: string; afternoonMl: number; plannedAfternoonMl: number }[],
  daysWithData: number,
): string | null {
  if (daysWithData < INSIGHT_MIN_DAYS) return null;
  const low = weekdays.filter((d) => d.afternoonMl < d.plannedAfternoonMl * 0.75).length;
  if (weekdays.length >= 2 && low >= 2) {
    return `Afternoons (2 PM to 5 PM) were below plan on ${low} of ${weekdays.length} weekdays. Keeping your bottle on your desk after lunch can help.`;
  }
  return 'A steady week. Your sips were spread well across the day.';
}
