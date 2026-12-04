// Today's progress and logging, from the sips saved on this phone (they upload in the background).
// Rules come from @hc/shared and their numbers from admin settings (data/config.ts).
import { repeatWaitMs, safetyCheck, type SafetyCheck, type SipSource, type RefillCheck } from '@hc/shared';
import * as Haptics from 'expo-haptics';
import { useCallback, useSyncExternalStore } from 'react';
import {
  bottleLevel,
  refill,
  stillHasWater,
  tapSip,
  untapSip,
  useBottle,
  type BottleLevel,
  type LeftBefore,
} from '../../data/bottle';
import { getConfig } from '../../data/config';
import { useGoal } from '../../data/profile';
import {
  addSip as storeSip,
  getRevision,
  recentSipTimes,
  removeSip,
  sipsForDay,
  sipsSince,
  subscribe,
  totalForDay,
  type StoredSip,
} from '../../data/sipStore';

export type LogResult = { ok: true; sip: StoredSip; safety: SafetyCheck } | { ok: false; waitMs: number };

export type Hydration = {
  loggedMl: number;
  goalMl: number;
  suggestedMl: number;
  sipMl: number;
  pct: number;
  sipsToGo: number;
  today: StoredSip[];
  /** the rolling safety check right now (shown on Home while it lasts) */
  safety: SafetyCheck;
  bottleLeftMl: number;
  bottle: BottleLevel;
  addSip: (ml: number, source?: SipSource) => LogResult;
  undoAdd: (sip: StoredSip) => void;
  remove: (sip: StoredSip) => void;
  undoRemove: (sip: StoredSip) => void;
  /** refill and run the refill check (R-33): returns a correction to offer, or null */
  refill: (fill: 'full' | 'half', before: LeftBefore) => RefillCheck | null;
  stillHasWater: () => void;
};

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Sips the safety check needs: today, and the last 3 hours (which may start yesterday). */
function safetyNow(goalMl: number): SafetyCheck {
  const now = new Date();
  const from = new Date(Math.min(startOfToday().getTime(), now.getTime() - 3 * 3_600_000));
  return safetyCheck(sipsSince(from.toISOString()), now, getConfig().settings, goalMl);
}

export function useHydration(): Hydration {
  useSyncExternalStore(subscribe, getRevision); // re-render when a sip is added or removed
  const { goalMl, suggestedMl, sipMl } = useGoal();
  const bottle = useBottle();
  const loggedMl = totalForDay();
  const today = sipsForDay();

  const addSip = useCallback(
    (ml: number, source: SipSource = 'manual'): LogResult => {
      const wait = repeatWaitMs(recentSipTimes(2), new Date(), getConfig().settings);
      if (wait > 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        return { ok: false, waitMs: wait };
      }
      const sip = storeSip(ml, source);
      if (source === 'tap') tapSip(sip.ml); // water added by hand may be from a glass: bottle unchanged
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      return { ok: true, sip, safety: safetyNow(goalMl) };
    },
    [goalMl],
  );

  const undoAdd = useCallback((sip: StoredSip) => {
    removeSip(sip.id);
    if (sip.source === 'tap') untapSip(sip.ml);
  }, []);

  const remove = useCallback((sip: StoredSip) => removeSip(sip.id), []);
  // put it back as a new sip at the same time (the old one may already be a deletion on its way up)
  const undoRemove = useCallback((sip: StoredSip) => {
    storeSip(sip.ml, sip.source, sip.bottleId, new Date(sip.at));
  }, []);

  const left = Math.max(0, goalMl - loggedMl);
  return {
    loggedMl,
    goalMl,
    suggestedMl,
    sipMl,
    pct: Math.min(100, Math.round((loggedMl / goalMl) * 100)),
    sipsToGo: Math.ceil(left / sipMl),
    today,
    safety: safetyNow(goalMl),
    bottleLeftMl: bottle.leftMl,
    bottle: bottleLevel(bottle.leftMl, sipMl),
    addSip,
    undoAdd,
    remove,
    undoRemove,
    refill: (fill, before) => refill(fill, before, sipMl),
    stillHasWater: () => stillHasWater(sipMl),
  };
}
