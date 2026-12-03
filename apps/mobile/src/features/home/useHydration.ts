import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { BOTTLE, GOAL_ML, SIP_ML } from './model';

export type Hydration = {
  loggedMl: number;
  bottleLeftMl: number;
  pct: number;
  sipsToGo: number;
  addSip: (ml: number) => void;
  refill: () => void;
};

/** Today's progress. Starts mid-afternoon so the screen looks like the mockup. */
export function useHydration(): Hydration {
  const [loggedMl, setLogged] = useState(1260);
  const [bottleLeftMl, setLeft] = useState(1680);

  const addSip = useCallback((ml: number) => {
    setLogged((v) => v + ml);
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
