import { useCallback, useState, useSyncExternalStore } from 'react';
import * as Haptics from 'expo-haptics';
import { addSip as storeSip, getRevision, subscribe, totalForDay } from '../../data/sipStore';
import { BOTTLE, GOAL_ML, SIP_ML } from './model';

export type Hydration = {
  loggedMl: number;
  bottleLeftMl: number;
  pct: number;
  sipsToGo: number;
  addSip: (ml: number, source?: 'tap' | 'manual') => void;
  refill: () => void;
};

/** Today's progress, from the sips saved on this phone (they upload in the background). */
export function useHydration(): Hydration {
  useSyncExternalStore(subscribe, getRevision); // re-render when a sip is added or removed
  const loggedMl = totalForDay();

  // Bottle level is kept in memory until the bottle model arrives (milestone 4).
  const [bottleLeftMl, setLeft] = useState(() =>
    Math.max(0, BOTTLE.capacityMl - Math.min(BOTTLE.capacityMl, loggedMl)),
  );

  const addSip = useCallback((ml: number, source: 'tap' | 'manual' = 'manual') => {
    storeSip(ml, source);
    setLeft((v) => Math.max(0, v - ml));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const refill = useCallback(() => setLeft(BOTTLE.capacityMl), []);

  const left = Math.max(0, GOAL_ML - loggedMl);
  return {
    loggedMl,
    bottleLeftMl,
    pct: Math.min(100, Math.round((loggedMl / GOAL_ML) * 100)),
    sipsToGo: Math.ceil(left / SIP_ML),
    addSip,
    refill,
  };
}
