// Sip rules from the final mockup and business rules.

/** Smallest and largest amount one sip can log (ml). */
export const MIN_SIP_ML = 50;
export const MAX_SIP_ML = 250;

/** Round to 10 ml and keep inside 50-250 ml. */
export const clampSip = (ml: number): number => Math.max(MIN_SIP_ML, Math.min(MAX_SIP_ML, Math.round(ml / 10) * 10));

/** Where a sip came from: a bottle tap, or added by hand. */
export type SipSource = 'tap' | 'manual';

export type SipLog = {
  id: string;
  ml: number;
  source: SipSource;
  /** NFC bottle id when source is 'tap' */
  bottleId?: string;
  /** ISO time the user drank */
  at: string;
};
