// Refill check (business rule R-33). The tag can't measure water, so at each refill we compare what
// really left the bottle (from the refill answer) with what the taps logged. After at least 3 taps,
// a gap of 100 ml or more, or a real sip 20 ml or more off, offers a correction. The user decides;
// nothing changes on its own.
import { MAX_SIP_ML, MIN_SIP_ML } from './sips';

export type LeftBefore = 'empty' | 'little' | 'half' | 'most';

/** What each refill answer means, as a share of the bottle. */
export const LEFT_SHARE: Record<LeftBefore, number> = { empty: 0, little: 0.2, half: 0.5, most: 0.8 };

export const REFILL_CHECK = { minTaps: 3, totalGapMl: 100, sipGapMl: 20 } as const;

export type RefillCheck = {
  /** water that really left the bottle since the last refill */
  drunkMl: number;
  /** what the taps logged since the last refill */
  tappedMl: number;
  /** drunk minus tapped: positive means the taps missed water */
  gapMl: number;
  taps: number;
  /** the sip size the bottle suggests, rounded to 10 ml and kept between 50 and 250 */
  realSipMl: number;
  offerTotal: boolean;
  offerSip: boolean;
};

export function refillCheck(i: {
  /** water in the bottle right after the last refill */
  startMl: number;
  capacityMl: number;
  leftBefore: LeftBefore;
  taps: number;
  tappedMl: number;
  sipMl: number;
}): RefillCheck | null {
  if (i.taps < REFILL_CHECK.minTaps) return null;
  const leftMl = Math.min(i.startMl, Math.round(i.capacityMl * LEFT_SHARE[i.leftBefore]));
  const drunkMl = Math.max(0, i.startMl - leftMl);
  const gapMl = drunkMl - i.tappedMl;
  const realSipMl = Math.max(MIN_SIP_ML, Math.min(MAX_SIP_ML, Math.round(drunkMl / i.taps / 10) * 10));
  const offerTotal = Math.abs(gapMl) >= REFILL_CHECK.totalGapMl;
  const offerSip = Math.abs(realSipMl - i.sipMl) >= REFILL_CHECK.sipGapMl;
  if (!offerTotal && !offerSip) return null;
  return { drunkMl, tappedMl: i.tappedMl, gapMl, taps: i.taps, realSipMl, offerTotal, offerSip };
}

/** Split a correction into sips the server accepts (50 to 250 ml each). */
export function correctionSips(gapMl: number): number[] {
  const out: number[] = [];
  let left = Math.round(gapMl / 10) * 10;
  while (left >= MIN_SIP_ML) {
    const ml = Math.min(MAX_SIP_ML, left);
    out.push(ml);
    left -= ml;
  }
  return out;
}
