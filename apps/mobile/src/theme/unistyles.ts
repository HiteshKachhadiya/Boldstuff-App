// Design tokens from the final mockup (:root in hydration-care-final.html). Loaded before the app.
import { StyleSheet } from 'react-native-unistyles';

const light = {
  colors: {
    bg: '#F3F7FA',
    surface: '#FFFFFF',
    surface2: '#EAF2F7',
    ink: '#0B2540',
    ink2: '#4A6177',
    ink3: '#8DA0B2',
    line: '#DDE7EE',
    accent: '#0A9CC7',
    accentDeep: '#0A86B3',
    accentSoft: '#E0F4FA',
    deep: '#0A3D7A',
    points: '#6D28D9',
    warn: '#C77700',
    warnSoft: '#FFF3DC',
  },
  gradients: {
    hero: [
      [0, '#E6F3FC'],
      [0.55, '#D6ECF9'],
      [1, '#C4E3F6'],
    ] as [number, string][],
    log: [
      [0, '#22C4EE'],
      [1, '#0A7FAE'],
    ] as [number, string][],
    bar: [
      [0, '#3FC4EA'],
      [1, '#0A5FB0'],
    ] as [number, string][],
  },
  radius: { sm: 10, md: 14, lg: 18, xl: 24, sheet: 28, pill: 999 },
  space: (n: number) => n * 4,
  type: {
    hero: { fontSize: 40, fontWeight: '900' as const, letterSpacing: -1.2 },
    title: { fontSize: 21, fontWeight: '800' as const },
    h2: { fontSize: 20, fontWeight: '800' as const },
    body: { fontSize: 14, fontWeight: '600' as const },
    small: { fontSize: 12.5, fontWeight: '600' as const },
  },
};

type AppThemes = { light: typeof light };

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- module augmentation needs this exact shape
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  themes: { light },
  settings: { initialTheme: 'light' },
});
