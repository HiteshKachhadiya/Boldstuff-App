// Design tokens from the final mockup (design/mockups/hydration-care-final.html: :root and the
// component styles). Loaded before the app (see index.ts), so every StyleSheet can use them.
import { StyleSheet } from 'react-native-unistyles';
import { font } from './fonts';

const colors = {
  bg: '#F3F7FA',
  surface: '#FFFFFF',
  surface2: '#EAF2F7',
  ink: '#0B2540',
  ink2: '#4A6177',
  ink3: '#8DA0B2',
  line: '#DDE7EE',
  accent: '#0A9CC7',
  accentDeep: '#0A86B3',
  accentBright: '#22E1FF',
  accentInk: '#FFFFFF',
  accentSoft: '#E0F4FA',
  deep: '#0A3D7A',
  good: '#12A150',
  goodSoft: '#E3F6EA',
  warn: '#C77700',
  warnSoft: '#FFF3DC',
  bad: '#D93B3B',
  badSoft: '#FDE8E8',
  points: '#6D28D9',
  pointsInk: '#5B21B6',
  pointsSoft: '#EDE9FE',
  premInk: '#7A5200',
  scrim: 'rgba(5,15,25,0.45)',
};

type Stops = [number, string][];

const light = {
  colors,
  gradients: {
    hero: [
      [0, '#E6F3FC'],
      [0.55, '#D6ECF9'],
      [1, '#C4E3F6'],
    ] as Stops,
    log: [
      [0, '#22C4EE'],
      [1, '#0A7FAE'],
    ] as Stops,
    bar: [
      [0, '#3FC4EA'],
      [1, '#0A5FB0'],
    ] as Stops,
    /** primary button */
    primary: [
      [0, '#1DBBE5'],
      [1, '#0A8FBF'],
    ] as Stops,
    /** Premium pill and gold tiles */
    prem: [
      [0, '#FFF3C4'],
      [1, '#FFE08A'],
    ] as Stops,
  },
  /** mockup: --r 18 (cards, lists), buttons 16, inputs and notes 14, tiles 13, settings groups 22 */
  radius: { sm: 10, tile: 13, md: 14, button: 16, lg: 18, group: 22, xl: 24, sheet: 28, pill: 999 },
  space: (n: number) => n * 4,
  /** mockup: .scr has 22 px side padding */
  screenX: 22,
  shadow: {
    card: '0px 1px 2px rgba(11,37,64,0.06), 0px 8px 24px -12px rgba(11,37,64,0.18)',
    raised: '0px 1px 2px rgba(11,37,64,0.05), 0px 16px 32px -20px rgba(11,37,64,0.28)',
    primary: '0px 14px 26px -12px rgba(10,143,191,0.8)',
  },
  font,
  type: {
    hero: { fontSize: 40, lineHeight: 44, letterSpacing: -1.2, ...font(800) },
    h1: { fontSize: 32, lineHeight: 35, letterSpacing: -1.1, ...font(800) },
    h2: { fontSize: 23, lineHeight: 28, letterSpacing: -0.64, ...font(800) },
    h3: { fontSize: 17, lineHeight: 22, ...font(700) },
    lead: { fontSize: 15.5, lineHeight: 23, ...font(500) },
    body: { fontSize: 14.5, lineHeight: 20, ...font(600) },
    small: { fontSize: 12.5, lineHeight: 17, ...font(600) },
    label: { fontSize: 11.5, lineHeight: 15, letterSpacing: 0.92, textTransform: 'uppercase' as const, ...font(700) },
  },
};

export type Theme = typeof light;
export type ColorName = keyof typeof colors;

type AppThemes = { light: typeof light };

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- module augmentation needs this exact shape
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  themes: { light },
  settings: { initialTheme: 'light' },
});
