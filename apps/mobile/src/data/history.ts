// What the History screens read from the sips saved on this phone.
// Sips from another phone or before a reinstall arrive here once history download is added
// (with sign-in, milestone 3); until then History shows what this phone logged.
import { localDay } from '@hc/shared';
import { db, kvGet, kvSet } from './db';
import type { StoredSip } from './sipStore';

const counted = "deleted = 0 AND status != 'rejected'";

/** ml per day between two days (inclusive). Days with no sips are missing from the result. */
export function dayTotals(from: string, to: string): Record<string, number> {
  const rows = db().getAllSync<{ day: string; total: number }>(
    `SELECT day, SUM(ml) AS total FROM sips WHERE day BETWEEN ? AND ? AND ${counted} GROUP BY day`,
    [from, to],
  );
  return Object.fromEntries(rows.map((r) => [r.day, r.total]));
}

/** Every sip between two days (inclusive), oldest first: for hours and time-of-day charts. */
export function sipsBetween(from: string, to: string): Pick<StoredSip, 'ml' | 'at' | 'source' | 'bottleId'>[] {
  return db()
    .getAllSync<{ ml: number; at: string; source: StoredSip['source']; bottle_id: string | null }>(
      `SELECT ml, at, source, bottle_id FROM sips WHERE day BETWEEN ? AND ? AND ${counted} ORDER BY at ASC`,
      [from, to],
    )
    .map((r) => ({ ml: r.ml, at: r.at, source: r.source, ...(r.bottle_id ? { bottleId: r.bottle_id } : {}) }));
}

/** The first day with a sip on this phone: days before it aren't counted. */
export function firstDay(): string | null {
  return db().getFirstSync<{ d: string | null }>(`SELECT MIN(day) AS d FROM sips WHERE ${counted}`)?.d ?? null;
}

// ---- each day's goal, so a past day is judged against the goal it had (mockup: "Goal met is
// judged against that day's goal"). Recorded whenever the goal is shown; kept for 400 days.
const GOALS_KEY = 'day_goals';
type Goals = Record<string, number>;

export function recordDayGoal(goalMl: number, day: string = localDay()) {
  const g = kvGet<Goals>(GOALS_KEY) ?? {};
  if (g[day] === goalMl) return;
  g[day] = goalMl;
  const days = Object.keys(g).sort();
  for (const d of days.slice(0, Math.max(0, days.length - 400))) delete g[d];
  kvSet(GOALS_KEY, g);
}

/** Goal for a day: the one recorded that day, else the nearest earlier one, else today's. */
export function goalLookup(currentGoalMl: number): (day: string) => number {
  const g = kvGet<Goals>(GOALS_KEY) ?? {};
  const days = Object.keys(g).sort();
  return (day) => {
    if (g[day]) return g[day];
    let best: number | undefined;
    for (const d of days) {
      if (d > day) break;
      best = g[d];
    }
    return best ?? currentGoalMl;
  };
}
