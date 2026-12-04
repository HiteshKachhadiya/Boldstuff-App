// The weekly summary (mockup "wsum", HIS-04 / NOT-08): a calm verdict, days on goal, one pattern or
// what went well, one tip from the Learn cards and one small goal for next week. Never asks for
// more than the goal, and with a health condition it never pushes to drink more.
import { addDays, CLOSE_PCT, weekDays } from './history';
import type { LearnCard } from './learn';
import { LEARN_CARDS } from './learnCards';

/** met = goal reached, part = 75%+, miss = some water, none = nothing logged (or before the first day) */
export type WeekDayState = 'met' | 'part' | 'miss' | 'none';
export type TimeOfDay = 'Mornings' | 'Afternoons' | 'Evenings';

export type WeekSummary = {
  monday: string;
  days: { day: string; state: WeekDayState; totalMl: number }[];
  met: number;
  logged: number;
  /** fewer than 3 days logged: short version, no comparison */
  few: boolean;
  verdict: string;
  averageMl: number;
  mostWater: TimeOfDay | null;
  /** longest run of days on goal in the week */
  bestRun: number;
  /** days on goal this week minus last week */
  change: number;
  comparison: string;
  pattern: { title: string; body: string } | null;
  wentWell: { title: string; body: string } | null;
  tip: LearnCard;
  next: string;
  healthNote: boolean;
};

export type WeekInput = {
  monday: string;
  totals: Record<string, number>;
  goalFor: (day: string) => number;
  firstDay: string | null;
  /** every sip from last week's Monday to this week's Sunday */
  sips: { ml: number; at: string; day: string }[];
  /** planned ml from 2 PM to 5 PM for a day */
  plannedAfternoonMl: (day: string) => number;
  hasHealthCondition: boolean;
};

function dayState(total: number, goal: number, day: string, firstDay: string | null): WeekDayState {
  if (!firstDay || day < firstDay || total <= 0) return 'none';
  if (total >= goal) return 'met';
  return total * 100 >= goal * CLOSE_PCT ? 'part' : 'miss';
}

const metCount = (days: string[], i: WeekInput) =>
  days.filter((d) => dayState(i.totals[d] ?? 0, i.goalFor(d), d, i.firstDay) === 'met').length;

export function weekSummary(i: WeekInput): WeekSummary {
  const dates = weekDays(i.monday);
  const days = dates.map((d) => ({
    day: d,
    totalMl: i.totals[d] ?? 0,
    state: dayState(i.totals[d] ?? 0, i.goalFor(d), d, i.firstDay),
  }));
  const met = days.filter((d) => d.state === 'met').length;
  const logged = days.filter((d) => d.state !== 'none').length;
  const few = logged < 3;
  const withWater = days.filter((d) => d.totalMl > 0);
  const averageMl = withWater.length ? Math.round(withWater.reduce((x, d) => x + d.totalMl, 0) / withWater.length) : 0;

  let run = 0;
  let bestRun = 0;
  for (const d of days) {
    run = d.state === 'met' ? run + 1 : 0;
    bestRun = Math.max(bestRun, run);
  }

  const change = met - metCount(weekDays(addDays(i.monday, -7)), i);
  const comparison =
    change > 0
      ? `+${change} day${change > 1 ? 's' : ''} on goal compared with last week`
      : change === 0
        ? 'About the same as last week'
        : 'A few less than last week. Weeks go up and down.';

  // when most of the water came: before noon, noon to 5 PM, after 5 PM
  const tod = [0, 0, 0];
  const inWeek = i.sips.filter((s) => s.day >= dates[0]! && s.day <= dates[6]!);
  for (const s of inWeek) {
    const t = new Date(s.at);
    const m = t.getHours() * 60 + t.getMinutes();
    tod[m < 720 ? 0 : m < 1020 ? 1 : 2]! += s.ml;
  }
  const top = Math.max(...tod);
  const mostWater = top > 0 ? (['Mornings', 'Afternoons', 'Evenings'] as const)[tod.indexOf(top)]! : null;

  // one pattern: afternoons (2 PM to 5 PM) below 75% of plan on 2+ logged weekdays
  const weekdays = days.slice(0, 5).filter((d) => d.state !== 'none');
  const low = weekdays.filter((d) => {
    const afternoon = inWeek
      .filter((s) => {
        const t = new Date(s.at);
        const m = t.getHours() * 60 + t.getMinutes();
        return s.day === d.day && m >= 840 && m < 1020;
      })
      .reduce((x, s) => x + s.ml, 0);
    return afternoon < i.plannedAfternoonMl(d.day) * 0.75;
  }).length;
  const quietAfternoons = weekdays.length >= 2 && low >= 2;

  const verdict = few
    ? 'A quiet week'
    : met >= 6
      ? 'A steady week'
      : met >= 4
        ? 'A good week'
        : "A slower week, that's okay";

  const tipId = i.hasHealthCondition || few ? 's4' : quietAfternoons ? 't0' : met >= 6 ? 's2' : 't1';
  const next = few
    ? 'Log on 3 days next week. Adding by hand counts too.'
    : i.hasHealthCondition
      ? 'Keep logging. Follow the amount your doctor gave you.'
      : quietAfternoons
        ? 'Try one sip at 3 PM on weekdays.'
        : met >= 6
          ? 'Keep the same rhythm. No need to drink more than your goal.'
          : `Aim for ${Math.min(7, met + 1)} days on goal. Small sips, all day.`;

  return {
    monday: i.monday,
    days,
    met,
    logged,
    few,
    verdict,
    averageMl,
    mostWater,
    bestRun,
    change,
    comparison,
    pattern:
      !few && quietAfternoons
        ? { title: 'Quiet afternoons', body: `2 PM to 5 PM was below plan on ${low} of ${weekdays.length} weekdays.` }
        : null,
    wentWell:
      !few && !quietAfternoons
        ? { title: 'Your sips were spread across the day', body: "That's exactly how your body likes it." }
        : null,
    tip: LEARN_CARDS[tipId]!,
    next,
    healthNote: i.hasHealthCondition,
  };
}
