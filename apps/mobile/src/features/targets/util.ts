// Shared bits for the Time targets screens.
const L0 = 360;
const L1 = 1440;
/** position on the 6 AM to midnight timeline, 0 to 100 */
export const tx = (m: number) => ((Math.max(L0, Math.min(L1, m)) - L0) / (L1 - L0)) * 100;
export const fmtL2 = (ml: number) => `${+(ml / 1000).toFixed(2)} L`;
