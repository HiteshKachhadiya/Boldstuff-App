// Manrope, the mockup's font, bundled with the app (no download at runtime).
// Each weight is its own font family: never set fontWeight with it, because Android
// (Samsung especially) then ignores the family or fakes the weight. Use font(800) instead.
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';

export const FONT_FILES = {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
};

export type Weight = 400 | 500 | 600 | 700 | 800;

const FAMILY: Record<Weight, keyof typeof FONT_FILES> = {
  400: 'Manrope_400Regular',
  500: 'Manrope_500Medium',
  600: 'Manrope_600SemiBold',
  700: 'Manrope_700Bold',
  800: 'Manrope_800ExtraBold',
};

/** Style for a Manrope weight: `...font(700)` */
export const font = (weight: Weight) => ({ fontFamily: FAMILY[weight] });
