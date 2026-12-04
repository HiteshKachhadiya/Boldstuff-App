// Time targets (mockup "targets", optional extra): smaller targets inside the day, such as the
// morning and afternoon at work. The daily goal stays the main goal; a sip counts towards the day
// and towards the time target it falls in. Rules from the mockup notes:
// - at least 30 minutes long; no more than about 1 litre an hour (kidneys clear only 0.8 to 1 L an
//   hour: research report, section 5); no two switched-on targets overlap on a shared day;
// - Free: up to 2 time targets; Premium: unlimited;
// - targets adding up to more than the daily goal: ask to raise the goal, never change it silently;
// - "Not at work today?" pauses today's targets so nothing counts as missed.

export type TimeTarget = {
  id: string;
  name: string;
  /** start and end, minutes after midnight; end before start means it runs past midnight */
  startMin: number;
  endMin: number;
  ml: number;
  /** Monday = 0 ... Sunday = 6 */
  days: number[];
  reminders: boolean;
  on: boolean;
};

export const TT_FREE_MAX = 2;
export const TT_MIN_MINUTES = 30;
export const TT_ML_RANGE = [250, 3000] as const;
export const TT_ML_PER_HOUR = 1000;
export const TT_NAMES = ['Morning', 'Afternoon', 'Evening', 'Work', 'Commute', 'Gym'];
export const TT_COLORS = ['#0A9CC7', '#7C3AED', '#F08A24', '#12A150', '#E5584A', '#2563EB'];
export const WEEKDAYS = [0, 1, 2, 3, 4];
export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
export const WEEKEND = [5, 6];

/** Monday = 0 for a JS date. */
export const weekdayIndex = (d: Date): number => (d.getDay() + 6) % 7;

export const ttDuration = (t: Pick<TimeTarget, 'startMin' | 'endMin'>): number =>
  (t.endMin - t.startMin + 1440) % 1440 || 1440;

/** Is minute `m` inside the window (handles past-midnight windows)? */
export const ttContains = (t: Pick<TimeTarget, 'startMin' | 'endMin'>, m: number): boolean =>
  t.startMin < t.endMin ? m >= t.startMin && m < t.endMin : m >= t.startMin || m < t.endMin;

/** Today's switched-on targets, earliest first. */
export const ttForDay = (list: TimeTarget[], day: number): TimeTarget[] =>
  list.filter((t) => t.on && t.days.includes(day)).sort((a, b) => a.startMin - b.startMin);

export const ttSum = (list: TimeTarget[], day: number): number => ttForDay(list, day).reduce((s, t) => s + t.ml, 0);

/** ml logged inside a target's window from today's sips. */
export const ttDone = (t: TimeTarget, sips: { ml: number; at: Date }[]): number =>
  sips.reduce((s, x) => (ttContains(t, x.at.getHours() * 60 + x.at.getMinutes()) ? s + x.ml : s), 0);

/** The most a window may hold: about 1 litre an hour, in 50 ml steps. */
export const ttMaxMl = (t: Pick<TimeTarget, 'startMin' | 'endMin'>): number =>
  Math.floor(((ttDuration(t) / 60) * TT_ML_PER_HOUR) / 50) * 50;

export type TtProblem =
  | { kind: 'short' }
  | { kind: 'tooMuch'; maxMl: number }
  | { kind: 'noDays' }
  | { kind: 'overlap'; with: TimeTarget; fixStartMin: number | null };

/** The first rule a draft target breaks, or null if it can be saved. */
export function ttProblem(draft: TimeTarget, list: TimeTarget[]): TtProblem | null {
  const dur = ttDuration(draft);
  if (dur < TT_MIN_MINUTES) return { kind: 'short' };
  if (draft.ml > (dur / 60) * TT_ML_PER_HOUR) return { kind: 'tooMuch', maxMl: ttMaxMl(draft) };
  if (!draft.days.length) return { kind: 'noDays' };
  const clash = clashWith(draft, list);
  if (clash) {
    const free = !list.some((o) => o.id !== draft.id && o.id !== clash.id && o.on && ttContains(o, clash.endMin));
    const canMove =
      free && clash.startMin < clash.endMin && clash.startMin <= draft.startMin && clash.endMin < draft.endMin;
    return { kind: 'overlap', with: clash, fixStartMin: canMove ? clash.endMin : null };
  }
  return null;
}

/** A switched-on target that shares a day with `t` and overlaps it in time. */
export function clashWith(t: TimeTarget, list: TimeTarget[]): TimeTarget | undefined {
  return list.find(
    (o) =>
      o.id !== t.id &&
      o.on &&
      o.days.some((d) => t.days.includes(d)) &&
      (ttContains(o, t.startMin) || ttContains(t, o.startMin)),
  );
}

export type TtTemplate = 'office' | 'three' | 'gym';
export const TT_TEMPLATES: Record<
  TtTemplate,
  { title: string; sub: string; items: [string, number, number, number][] }
> = {
  office: {
    title: 'Office day',
    sub: '9–1 and 2–6, 1 L each',
    items: [
      ['Morning', 540, 780, 1000],
      ['Afternoon', 840, 1080, 1000],
    ],
  },
  three: {
    title: '3 blocks',
    sub: 'Morning, afternoon, evening',
    items: [
      ['Morning', 480, 720, 800],
      ['Afternoon', 720, 960, 800],
      ['Evening', 960, 1200, 700],
    ],
  },
  gym: {
    title: 'Office + gym',
    sub: 'Work blocks and a gym slot',
    items: [
      ['Morning', 540, 780, 900],
      ['Afternoon', 840, 1080, 900],
      ['Gym', 1110, 1200, 500],
    ],
  },
};

/** The draft for a new target: the first unused name, starting 30 min after the last one ends. */
export function ttNewDraft(list: TimeTarget[], id: string): TimeTarget {
  const used = list.map((t) => t.name);
  const name = TT_NAMES.find((n) => !used.includes(n)) ?? 'Work';
  const last = list.filter((t) => t.on).reduce((m, t) => Math.max(m, t.startMin < t.endMin ? t.endMin : 0), 0);
  const startMin = last ? Math.min(1380, last + 30) : 540;
  return {
    id,
    name,
    startMin,
    endMin: Math.min(1439, startMin + 180),
    ml: 750,
    days: [...WEEKDAYS],
    reminders: true,
    on: true,
  };
}

/** "Mon–Fri", "Every day", "Weekends" or "Mon, Wed". */
export function ttDaysLabel(days: number[]): string {
  const d = [...days].sort((a, b) => a - b).join(',');
  if (d === '0,1,2,3,4,5,6') return 'Every day';
  if (d === '0,1,2,3,4') return 'Mon–Fri';
  if (d === '5,6') return 'Weekends';
  return [...days]
    .sort((a, b) => a - b)
    .map((k) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][k])
    .join(', ');
}
