// Challenges and badges on the phone: which challenges were joined or finished, and each day's
// facts worked out from the saved sips. The rules themselves are in @hc/shared (challenges.ts).
import {
  badgeStates,
  challengeStates,
  localDay,
  type ChallengeId,
  type ChallengeStore,
  type DayFacts,
  type Facts,
} from '@hc/shared';
import { useMemo, useSyncExternalStore } from 'react';
import { plannedSipTimes, useHistory } from '../features/history/useHistory';
import { refillDates } from './bottle';
import { kvGet, kvSet } from './db';
import { useProfile } from './profile';

const KEY = 'challenges';
let store: ChallengeStore = kvGet<ChallengeStore>(KEY) ?? { joined: {}, done: {} };
let reminders: ChallengeId[] = kvGet<ChallengeId[]>('challenge_remind') ?? [];
const listeners = new Set<() => void>();
let version = 0;

function save(next: ChallengeStore) {
  store = next;
  kvSet(KEY, store);
  version++;
  listeners.forEach((l) => l());
}

export function joinChallenge(id: ChallengeId) {
  const { [id]: _gone, ...done } = store.done;
  save({ joined: { ...store.joined, [id]: localDay() }, done });
}
export function leaveChallenge(id: ChallengeId) {
  const { [id]: _gone, ...joined } = store.joined;
  save({ ...store, joined });
}
/** Seasonal challenge: remember to tell the person when it opens. */
export function remindWhenOpen(id: ChallengeId) {
  if (!reminders.includes(id)) reminders = [...reminders, id];
  kvSet('challenge_remind', reminders);
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function useChallenges() {
  const v = useSyncExternalStore(subscribe, () => version);
  const h = useHistory();
  const p = useProfile();

  return useMemo(() => {
    const slots = plannedSipTimes(p);
    const shareBy4 = slots.length ? slots.filter((m) => m < 16 * 60).length / slots.length : 0;
    const days: Record<string, DayFacts> = {};
    if (h.firstDay) {
      for (const s of h.sipsBetween(h.firstDay, h.today)) {
        const at = new Date(s.at);
        const day = localDay(at);
        const min = at.getHours() * 60 + at.getMinutes();
        const goal = h.goalFor(day);
        const f = (days[day] ??= {
          ml: 0,
          goal,
          firstMin: null,
          mlBy4pm: 0,
          planBy4pm: goal * shareBy4,
          afterBed: false,
        });
        f.ml += s.ml;
        if (f.firstMin === null || min < f.firstMin) f.firstMin = min;
        if (min < 16 * 60) f.mlBy4pm += s.ml;
        if (min >= p.bedMin || min < 4 * 60) f.afterBed = true;
      }
    }
    const refills = refillDates();
    const facts: Facts = { today: h.today, firstDay: h.firstDay, days, refills: refills.length };
    const { list, finished } = challengeStates(facts, store, p.conditions.length > 0);
    // keep finished challenges finished, even if sips change later
    if (Object.keys(finished).length) {
      const done = { ...store.done, ...finished };
      queueMicrotask(() => save({ ...store, done }));
    }
    return { list, badges: badgeStates(facts, refills), today: h.today, reminders };
    // v: re-read after join / leave
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h, p, v]);
}
