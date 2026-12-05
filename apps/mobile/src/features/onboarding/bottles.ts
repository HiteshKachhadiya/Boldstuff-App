// Bottle models (names from the final mockup's MODELS). Only the 2.1 L blue photo is in the app
// so far; the others are added with their photos when NFC tags tell us which model was tapped.
import { BOTTLE } from '../home/model';

export const BOTTLES = {
  'b2100-blue': { capacity: '2.1 L', colour: 'Blue', image: BOTTLE.image, aspect: BOTTLE.aspect },
} as const;
export type BottleModel = keyof typeof BOTTLES;

/** The bottle a test tap finds, until real NFC tags are read (milestone 2). */
export const TEST_BOTTLE: BottleModel = 'b2100-blue';

export const modelName = (m: BottleModel) => `Boldstuff ${BOTTLES[m].capacity} · ${BOTTLES[m].colour}`;
