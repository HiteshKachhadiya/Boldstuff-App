// Home screen data. Numbers are placeholders from the final mockup until Supabase is wired in.
export { clampSip, fmtL, fmtMl, MAX_SIP_ML, MIN_SIP_ML } from '@hc/shared';

export const USER = { firstName: 'Aarav', points: 1240 };
export const GOAL_ML = 2870;
export const SIP_ML = 210;

// 2.1 L Thermosteel Jug, blue (b2100-blue in the mockup)
export const BOTTLE = {
  capacityMl: 2100,
  image: require('../../../assets/bottles/b2100-blue.webp'),
  aspect: 255 / 640, // width / height of the photo
  // Measured from the photo's alpha channel (same method as the mockup's hvGeo):
  // water sits between these heights, as a fraction of the photo from the bottom.
  emptyAt: 0.0825,
  fullAt: 0.666,
};

/** Height (fraction of the photo, from the bottom) of the water surface for a fill of 0..1. */
export const waterY = (fill: number) =>
  BOTTLE.emptyAt + (BOTTLE.fullAt - BOTTLE.emptyAt) * Math.max(0, Math.min(1, fill));

export function greeting(d = new Date()): string {
  const h = d.getHours();
  return h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
}

export const SIP_PRESETS: [number, string][] = [
  [50, 'Small sip'],
  [100, 'Sip'],
  [150, 'Cup'],
  [200, 'Big cup'],
  [250, 'Glass'],
];
