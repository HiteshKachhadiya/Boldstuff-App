// Sip rules from the final mockup and business rules. Used by the app, and later by the server,
// so both accept and refuse the same sips.

/** Smallest and largest amount one sip can log (ml). */
export const MIN_SIP_ML = 50;
export const MAX_SIP_ML = 250;

/** Round to 10 ml and keep inside 50-250 ml. */
export const clampSip = (ml: number): number => Math.max(MIN_SIP_ML, Math.min(MAX_SIP_ML, Math.round(ml / 10) * 10));

/** Where a sip came from: a bottle tap, or added by hand. */
export type SipSource = 'tap' | 'manual';

export type SipLog = {
  /** made on the phone (UUID), so a retried upload is never counted twice */
  id: string;
  ml: number;
  source: SipSource;
  /** NFC bottle id when source is 'tap' */
  bottleId?: string;
  /** ISO time the user drank */
  at: string;
  /** true when the user removed the sip; sent to the server as a deletion */
  deleted?: boolean;
};

/** PRD 7.3: offline sips are checked by device time. A little clock drift is allowed. */
export const SIP_MAX_AGE_HOURS = 48;
export const SIP_MAX_FUTURE_MINUTES = 5;

export type SipProblem = 'size' | 'future' | 'too-old' | 'bad-time';

/** Why the server would refuse this sip, or null if it is fine. */
export function sipProblem(sip: Pick<SipLog, 'ml' | 'at'>, now: Date = new Date()): SipProblem | null {
  if (!Number.isInteger(sip.ml) || sip.ml < MIN_SIP_ML || sip.ml > MAX_SIP_ML) return 'size';
  const at = Date.parse(sip.at);
  if (Number.isNaN(at)) return 'bad-time';
  if (at > now.getTime() + SIP_MAX_FUTURE_MINUTES * 60_000) return 'future';
  if (at < now.getTime() - SIP_MAX_AGE_HOURS * 3_600_000) return 'too-old';
  return null;
}

/** Local calendar day "YYYY-MM-DD" of a time, for daily totals. */
export function localDay(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
