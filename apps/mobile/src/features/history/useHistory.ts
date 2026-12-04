// Everything the History views need, read from the phone and recomputed when sips change.
import { localDay, sipSlots, type Profile } from '@hc/shared';
import { useMemo, useSyncExternalStore } from 'react';
import { dayTotals, firstDay as readFirstDay, goalLookup, sipsBetween } from '../../data/history';
import { useGoal, useProfile } from '../../data/profile';
import { getRevision, sipsForDay, subscribe, type StoredSip } from '../../data/sipStore';

export type HistoryData = {
  today: string;
  firstDay: string | null;
  goalFor: (day: string) => number;
  /** ml per day for a range (inclusive) */
  totals: (from: string, to: string) => Record<string, number>;
  sipsBetween: typeof sipsBetween;
  entriesFor: (day: string) => StoredSip[];
  /** planned ml in each hour from..to, for a day goal (from the sip plan: first sip, interval, bedtime) */
  plannedByHour: (goalMl: number, fromHour: number, toHour: number) => number[];
  /** days from the first logged day to today that have at least one sip */
  daysWithData: number;
};

/** Times of the planned sips, in minutes after midnight. */
export function plannedSipTimes(p: Profile): number[] {
  const n = sipSlots(p);
  return Array.from({ length: n }, (_, i) => (p.firstSipMin + i * p.intervalMin) % (24 * 60));
}

export function useHistory(): HistoryData {
  const revision = useSyncExternalStore(subscribe, getRevision);
  const { goalMl } = useGoal();
  const profile = useProfile();
  const today = localDay();

  return useMemo(() => {
    const first = readFirstDay();
    const slots = plannedSipTimes(profile);
    const all = first ? dayTotals(first, today) : {};
    return {
      today,
      firstDay: first,
      goalFor: goalLookup(goalMl),
      totals: dayTotals,
      sipsBetween,
      entriesFor: (day) => [...sipsForDay(day)].reverse(), // oldest first
      plannedByHour: (goal, fromHour, toHour) => {
        const per = goal / Math.max(1, slots.length);
        const out = Array<number>(toHour - fromHour).fill(0);
        for (const m of slots) {
          const h = Math.floor(m / 60);
          if (h >= fromHour && h < toHour) out[h - fromHour]! += per;
        }
        return out;
      },
      daysWithData: Object.keys(all).length,
    };
    // revision: re-read when a sip is added or removed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision, goalMl, profile, today]);
}
