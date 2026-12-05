// Challenges and badges (final mockup: chal, chald, badges). Everything is worked out from the
// sips saved on the phone, one fact sheet per day. Challenges reward steady days and pace, never
// drinking more than the goal (safety).
import { addDays, weekStart } from './history';

/** What happened on one day, from that day's sips. */
export type DayFacts = {
  ml: number;
  goal: number;
  /** minutes after midnight of the first sip, or null when nothing was logged */
  firstMin: number | null;
  /** ml logged before 4 PM, and how much the plan had by 4 PM */
  mlBy4pm: number;
  planBy4pm: number;
  /** a sip was logged after bedtime */
  afterBed: boolean;
};

export type Facts = {
  today: string;
  firstDay: string | null;
  days: Record<string, DayFacts>;
  refills: number;
  /** distinct bottles used, per day (milestone 2: several bottles) */
  bottles?: Record<string, number>;
};

const met = (f?: DayFacts) => !!f && f.ml > 0 && f.ml >= f.goal;
const sipped = (f?: DayFacts) => !!f && f.ml > 0;
const early = (f?: DayFacts) => !!f && f.ml > 0 && f.firstMin !== null && f.firstMin < 9 * 60;
const onPace4 = (f?: DayFacts) => !!f && f.ml > 0 && f.mlBy4pm >= f.planBy4pm;

// ---- challenges

export type ChallengeId = 'streak7' | 'welcome' | 'early' | 'month' | 'pace4' | 'two' | 'summer';
export type ChallengeLook = 'streak' | 'early' | 'pace' | 'month' | 'summer' | 'two' | 'welcome';
export type ChallengeIcon = 'fire' | 'sun' | 'cal' | 'clock' | 'two' | 'drop' | 'star' | 'moon' | 'undo';

export type ChallengeDef = {
  id: ChallengeId;
  look: ChallengeLook;
  icon: ChallengeIcon;
  name: string;
  rule: string;
  pts: number;
  tgt: number;
  unit: string;
  /** joined for everyone, can't be left */
  auto?: boolean;
  /** opens later (seasonal) */
  soon?: string;
  /** uses hot days: hidden for people with a health condition */
  hot?: boolean;
  /** can't be joined yet, and why */
  needs?: string;
};

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'streak7',
    look: 'streak',
    icon: 'fire',
    name: '7-Day Streak',
    rule: 'Meet your goal 7 days in a row.',
    pts: 100,
    tgt: 7,
    unit: 'days',
    auto: true,
  },
  {
    id: 'welcome',
    look: 'welcome',
    icon: 'drop',
    name: 'Welcome Week',
    rule: 'Log a sip on 5 of your first 7 days.',
    pts: 50,
    tgt: 5,
    unit: 'days',
    auto: true,
  },
  {
    id: 'early',
    look: 'early',
    icon: 'sun',
    name: 'Early Sipper',
    rule: 'First sip before 9 AM on 5 days this week.',
    pts: 60,
    tgt: 5,
    unit: 'days',
  },
  {
    id: 'month',
    look: 'month',
    icon: 'cal',
    name: 'Steady Month',
    rule: 'Meet your goal on 20 of 30 days.',
    pts: 250,
    tgt: 20,
    unit: 'days',
  },
  {
    id: 'pace4',
    look: 'pace',
    icon: 'clock',
    name: 'On Pace at 4',
    rule: 'Be on pace at 4 PM on 10 days.',
    pts: 120,
    tgt: 10,
    unit: 'days',
  },
  {
    id: 'two',
    look: 'two',
    icon: 'two',
    name: 'Two Bottles, One Goal',
    rule: 'Log from 2 different bottles on 5 days.',
    pts: 80,
    tgt: 5,
    unit: 'days',
    needs: 'Needs 2 bottles',
  },
  {
    id: 'summer',
    look: 'summer',
    icon: 'sun',
    name: 'Summer Heat',
    rule: 'Meet your goal on 10 hot days, April to June.',
    pts: 200,
    tgt: 10,
    unit: 'hot days',
    soon: 'Opens 1 April',
    hot: true,
  },
];

/** How long a joined challenge runs, in days (early: until Sunday of the week it was joined). */
const WINDOW: Partial<Record<ChallengeId, number>> = { month: 30, pace4: 30, two: 14 };
const COUNTS: Record<ChallengeId, (f?: DayFacts) => boolean> = {
  streak7: met,
  welcome: sipped,
  early,
  month: met,
  pace4: onPace4,
  two: () => false,
  summer: () => false,
};

/** One day in a challenge's calendar: met, missed, today, to come. */
export type CalDay = { day: string; s: 'ok' | 'no' | 'td' | 'in' };

export type ChallengeState = ChallengeDef & {
  st: 'avail' | 'active' | 'done';
  prog: number;
  /** "4 days left", "Ongoing", "30 days to finish" */
  ends: string;
  /** day it was finished */
  doneOn?: string;
  cal: CalDay[];
};

export type ChallengeStore = {
  /** joined challenges: id → day joined */
  joined: Partial<Record<ChallengeId, string>>;
  /** finished challenges: id → day finished (kept even if later sips change) */
  done: Partial<Record<ChallengeId, string>>;
};

const plural = (n: number, w: string) => `${n} ${n === 1 ? w.replace(/s$/, '') : w}`;

function windowDays(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Calendar cells: past days met or missed, today, days still to come. */
function calendar(days: string[], today: string, counts: (d: string) => boolean): CalDay[] {
  return days.map((day) => ({
    day,
    s: day < today ? (counts(day) ? 'ok' : 'no') : day === today ? (counts(day) ? 'ok' : 'td') : 'in',
  }));
}

/** Where every challenge stands today. Also returns challenges finished just now, to save. */
export function challengeStates(
  facts: Facts,
  store: ChallengeStore,
  hasCondition: boolean,
): { list: ChallengeState[]; finished: Partial<Record<ChallengeId, string>> } {
  const { today, firstDay, days } = facts;
  const finished: Partial<Record<ChallengeId, string>> = {};
  const list: ChallengeState[] = [];

  for (const c of CHALLENGES) {
    if (c.hot && hasCondition) continue;
    const counts = (d: string) => COUNTS[c.id](days[d]);
    const doneOn = store.done[c.id];

    if (c.id === 'streak7') {
      // the run of met days ending today (an unmet today doesn't break it yet)
      let run = 0;
      const start = counts(today) ? today : addDays(today, -1);
      for (let d = start; firstDay && d >= firstDay && counts(d); d = addDays(d, -1)) run++;
      const runStart = addDays(start, -(run - 1));
      // finished: the first time a run reached 7
      let reached: string | undefined = doneOn;
      if (!reached && firstDay) {
        let r = 0;
        for (let d = firstDay; d <= today; d = addDays(d, 1)) {
          r = counts(d) ? r + 1 : 0;
          if (r >= c.tgt) {
            reached = d;
            break;
          }
        }
        if (reached) finished[c.id] = reached;
      }
      const shown = Math.min(run, c.tgt);
      const cal = windowDays(run ? runStart : today, addDays(run ? runStart : today, c.tgt - 1));
      list.push({
        ...c,
        st: reached ? 'done' : 'active',
        prog: reached ? c.tgt : shown,
        ends: 'Ongoing',
        ...(reached ? { doneOn: reached } : {}),
        cal: calendar(cal, today, counts),
      });
      continue;
    }

    if (c.id === 'welcome') {
      const from = firstDay ?? today;
      const win = windowDays(from, addDays(from, 6));
      const prog = win.filter((d) => d <= today && counts(d)).length;
      let reached = doneOn;
      if (!reached && prog >= c.tgt) {
        let n = 0;
        reached = win.find((d) => (counts(d) ? ++n : n) >= c.tgt);
        if (reached) finished[c.id] = reached;
      }
      const last = win[win.length - 1]!;
      if (!reached && today > last) continue; // the first week is over: nothing to show
      const left = Math.max(0, daysBetweenIncl(today, last));
      list.push({
        ...c,
        st: reached ? 'done' : 'active',
        prog: reached ? c.tgt : prog,
        ends: `${plural(left, 'days')} left`,
        ...(reached ? { doneOn: reached } : {}),
        cal: calendar(win, today, counts),
      });
      continue;
    }

    const joined = store.joined[c.id];
    if (doneOn) {
      list.push({
        ...c,
        st: 'done',
        prog: c.tgt,
        ends: '',
        doneOn,
        cal: doneCal(c, joined ?? doneOn, doneOn, today, counts),
      });
      continue;
    }
    if (!joined || c.soon || c.needs) {
      const len = c.id === 'early' ? 7 - daysBetweenIncl(weekStart(today), today) + 1 : (WINDOW[c.id] ?? c.tgt);
      list.push({
        ...c,
        st: 'avail',
        prog: 0,
        ends: c.soon ?? `${plural(len, 'days')} to finish`,
        cal: calendar(windowDays(today, addDays(today, len - 1)), today, () => false),
      });
      continue;
    }
    const last = c.id === 'early' ? addDays(weekStart(joined), 6) : addDays(joined, (WINDOW[c.id] ?? c.tgt) - 1);
    const win = windowDays(c.id === 'early' ? weekStart(joined) : joined, last).filter(
      (d) => d >= joined || c.id === 'early',
    );
    const counted = win.filter((d) => d >= joined && d <= today && counts(d));
    if (counted.length >= c.tgt) {
      const on = counted[c.tgt - 1]!;
      finished[c.id] = on;
      list.push({ ...c, st: 'done', prog: c.tgt, ends: '', doneOn: on, cal: calendar(win, today, counts) });
      continue;
    }
    if (today > last) {
      // ran out of time: back to Join
      list.push({ ...c, st: 'avail', prog: 0, ends: `${plural(WINDOW[c.id] ?? 7, 'days')} to finish`, cal: [] });
      continue;
    }
    const left = daysBetweenIncl(today, last);
    list.push({
      ...c,
      st: 'active',
      prog: counted.length,
      ends: `${plural(left, 'days')} left`,
      cal: calendar(win, today, counts),
    });
  }
  return { list, finished };
}

function doneCal(c: ChallengeDef, from: string, to: string, today: string, counts: (d: string) => boolean): CalDay[] {
  const start = c.id === 'early' ? weekStart(from) : from;
  return calendar(windowDays(start, to), today, counts);
}

/** Days from a to b, counting both. */
function daysBetweenIncl(a: string, b: string): number {
  let n = 0;
  for (let d = a; d <= b; d = addDays(d, 1)) n++;
  return n;
}

/** Active challenges, closest to finishing first. */
export const activeFirst = (list: ChallengeState[]) =>
  list.filter((c) => c.st === 'active').sort((x, y) => x.tgt - x.prog - (y.tgt - y.prog));

// ---- badges

export type BadgeLevel = 'b' | 's' | 'g';
export const BADGE_LEVEL: Record<BadgeLevel, string> = { b: 'Bronze', s: 'Silver', g: 'Gold' };

export type BadgeDef = {
  id: string;
  icon: ChallengeIcon;
  name: string;
  lv: BadgeLevel;
  how: string;
  t: number;
  u: string;
  /** can't be earned yet, and why */
  needs?: string;
};

export const BADGES: BadgeDef[] = [
  { id: 'first', icon: 'drop', name: 'First Sip', lv: 'b', how: 'Log your first sip.', t: 1, u: 'sip' },
  { id: 's7', icon: 'fire', name: '7-Day Streak', lv: 'b', how: 'Meet your goal 7 days in a row.', t: 7, u: 'days' },
  {
    id: 's30',
    icon: 'fire',
    name: '30-Day Streak',
    lv: 's',
    how: 'Meet your goal 30 days in a row.',
    t: 30,
    u: 'days',
  },
  {
    id: 's100',
    icon: 'fire',
    name: '100-Day Streak',
    lv: 'g',
    how: 'Meet your goal 100 days in a row.',
    t: 100,
    u: 'days',
  },
  { id: 'early', icon: 'sun', name: 'Early Bird', lv: 'b', how: 'First sip before 9 AM on 10 days.', t: 10, u: 'days' },
  { id: 'pace', icon: 'clock', name: 'Pace Keeper', lv: 's', how: 'On pace at 4 PM on 20 days.', t: 20, u: 'days' },
  {
    id: 'hot',
    icon: 'sun',
    name: 'Hot Day Hero',
    lv: 's',
    how: 'Meet a raised goal on 5 hot days.',
    t: 5,
    u: 'hot days',
    needs: 'Comes with hot-day goals',
  },
  { id: 'refill', icon: 'undo', name: 'Refill Pro', lv: 'b', how: 'Log 5 refills.', t: 5, u: 'refills' },
  {
    id: 'night',
    icon: 'moon',
    name: 'Night Owl Free',
    lv: 'b',
    how: 'No sips after bedtime for 14 days.',
    t: 14,
    u: 'days',
  },
];

export type BadgeState = BadgeDef & { got: boolean; p: number; date?: string };

/** Every badge with progress, and the day it was earned (worked out from the days in order). */
export function badgeStates(facts: Facts, refillDates: string[]): BadgeState[] {
  const { firstDay, today, days } = facts;
  const order = firstDay ? windowDays(firstDay, today) : [];
  // running counts per day, to find the day each badge was earned
  let run = 0;
  let best = 0;
  let earlyN = 0;
  let paceN = 0;
  let nightRun = 0;
  let nightBest = 0;
  const firstHit: Record<string, string> = {};
  const hit = (id: string, ok: boolean, d: string) => {
    if (ok && !firstHit[id]) firstHit[id] = d;
  };
  for (const d of order) {
    const f = days[d];
    run = met(f) ? run + 1 : d === today ? run : 0;
    best = Math.max(best, run);
    if (early(f)) earlyN++;
    if (onPace4(f) && d !== today) paceN++;
    // days with sips and none after bedtime, in a row (an empty today doesn't break it)
    if (d !== today || sipped(f)) nightRun = sipped(f) && !f!.afterBed ? nightRun + 1 : 0;
    nightBest = Math.max(nightBest, nightRun);
    hit('first', sipped(f), d);
    hit('s7', best >= 7, d);
    hit('s30', best >= 30, d);
    hit('s100', best >= 100, d);
    hit('early', earlyN >= 10, d);
    hit('pace', paceN >= 20, d);
    hit('night', nightBest >= 14, d);
  }
  if (refillDates.length >= 5) firstHit.refill = refillDates[4]!;
  const progress: Record<string, number> = {
    first: firstDay ? 1 : 0,
    s7: best,
    s30: best,
    s100: best,
    early: earlyN,
    pace: paceN,
    hot: 0,
    refill: refillDates.length,
    night: nightBest,
  };
  return BADGES.map((b) => {
    const date = firstHit[b.id];
    return { ...b, got: !!date, p: Math.min(b.t, progress[b.id] ?? 0), ...(date ? { date } : {}) };
  });
}

// ---- levels (lifetime points, SRS 11.4)

export const LEVELS: [number, string][] = [
  [0, 'Sipper'],
  [1000, 'Steady Sipper'],
  [2300, 'Hydro Hero'],
  [5000, 'Hydration Legend'],
];
export function levelFor(lifetimePts: number): { n: number; name: string } {
  let i = 0;
  LEVELS.forEach(([min], k) => {
    if (lifetimePts >= min) i = k;
  });
  return { n: i + 1, name: LEVELS[i]![1] };
}
