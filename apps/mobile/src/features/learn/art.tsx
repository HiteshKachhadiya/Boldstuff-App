// Learn icons and colours from the final mockup (LN_SV, LN_T, MF_ART), and small helpers.
import type { LearnType } from '@hc/shared';
import Svg, { Circle, Path } from 'react-native-svg';

export function LearnIcon({ type, size = 22, color = '#FFFFFF' }: { type: LearnType; size?: number; color?: string }) {
  const s = { fill: 'none', stroke: color, strokeWidth: 2.1, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {type === 'mf' ? (
        <>
          <Circle cx={12} cy={12} r={9} {...s} strokeWidth={2.2} />
          <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.7" {...s} strokeWidth={2.2} />
          <Circle cx={12} cy={17} r={1.3} fill={color} />
        </>
      ) : type === 'sci' ? (
        <>
          <Path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" {...s} />
          <Path d="M7.5 15h9" {...s} />
        </>
      ) : type === 'tip' ? (
        <Path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" {...s} />
      ) : (
        <>
          <Path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15" {...s} />
          <Path d="M5 19c3-4 6-7 10-9" {...s} />
        </>
      )}
    </Svg>
  );
}

type Stops = [number, string][];

/** mockup LN_T: name, ink, soft background, 135° gradient */
export const LN: Record<LearnType, { name: string; ink: string; soft: string; grad: Stops }> = {
  mf: {
    name: 'Myth or Fact',
    ink: '#0A86B3',
    soft: '#E6F6FC',
    grad: [
      [0, '#0B2540'],
      [0.55, '#0E4466'],
      [1, '#0A86B3'],
    ],
  },
  sci: {
    name: 'Science',
    ink: '#0E7490',
    soft: '#E3F7F7',
    grad: [
      [0, '#083344'],
      [0.6, '#0E7490'],
      [1, '#14B8A6'],
    ],
  },
  tip: {
    name: 'Tips',
    ink: '#047857',
    soft: '#E7FAF1',
    grad: [
      [0, '#064E3B'],
      [0.6, '#047857'],
      [1, '#10B981'],
    ],
  },
  ayu: {
    name: 'Ayurveda',
    ink: '#B45309',
    soft: '#FFF4E0',
    grad: [
      [0, '#78350F'],
      [0.6, '#B45309'],
      [1, '#F59E0B'],
    ],
  },
};

/** mockup MF_ART, one per myth-or-fact card: big emoji, small mark, colour */
export const MF_ART: [string, string, string][] = [
  ['🥛', '8×', '#4F46E5'],
  ['☕', '🍵', '#9A5B2F'],
  ['🥵', '💦', '#EA580C'],
  ['💛', '🧪', '#B45309'],
  ['🌊', '➕', '#0369A1'],
  ['🍛', '💧', '#0F766E'],
  ['🍉', '🥣', '#BE123C'],
  ['🧊', '🥶', '#0891B2'],
  ['❄️', '🌬️', '#475569'],
  ['🫧', '🧽', '#7E22CE'],
  ['🏃', '⏱️', '#15803D'],
  ['👵', '🫗', '#A21CAF'],
];

/** mockup MF_ART background gradients (150deg), one per myth-or-fact card */
export const MF_GRAD: [string, string, string][] = [
  ['#1E1B4B', '#4338CA', '#6366F1'],
  ['#3B1F0E', '#7C4A21', '#B7793F'],
  ['#7C2D12', '#C2410C', '#F97316'],
  ['#713F12', '#A16207', '#EAB308'],
  ['#082F49', '#0369A1', '#0EA5E9'],
  ['#042F2E', '#0F766E', '#14B8A6'],
  ['#4C0519', '#BE123C', '#FB7185'],
  ['#083344', '#0E7490', '#67E8F9'],
  ['#0F172A', '#334155', '#64748B'],
  ['#3B0764', '#7E22CE', '#C084FC'],
  ['#052E16', '#15803D', '#4ADE80'],
  ['#4A044E', '#A21CAF', '#E879F9'],
];

/** CSS color-mix(in srgb, hex pct%, #fff) */
export function tint(hex: string, pct: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c * (pct / 100) + 255 * (1 - pct / 100));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Split a card body into sentences (mockup: after a full stop, before a capital). */
export const sentences = (body: string) => body.split(/(?<=\.)\s+(?=[A-Z])/).filter(Boolean);

/** Numbers with units in a sentence, to highlight (mockup mk()). */
export const NUMBER_RE =
  /((?:\d[\d.]*\s(?:to|–)\s)?\d[\d.,–]*\s?(?:%|L|litres?|litre|ml|kg|hours?|minutes|weeks|cups|mg)(?:\s(?:an hour|a day))?)/g;

/** CSS color-mix(in srgb, a pct%, b) */
export function mix(a: string, pct: number, b: string): string {
  const x = parseInt(a.slice(1), 16);
  const y = parseInt(b.slice(1), 16);
  const m = (s: number) => Math.round(((x >> s) & 255) * (pct / 100) + ((y >> s) & 255) * (1 - pct / 100));
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
}

/** mockup LAB_C, LAB_I and the chip names of the water lab */
export const LAB_C = [
  '#0EA5E9',
  '#14B8A6',
  '#6366F1',
  '#EAB308',
  '#F43F5E',
  '#F97316',
  '#EF4444',
  '#8B5CF6',
  '#22C55E',
];
export const LAB_I = ['🥤', '🫘', '🥗', '🔍', '⚠️', '🍽️', '☀️', '🥛', '🏃'];
export const LAB_SHORT: Record<string, string> = {
  s1: 'How much?',
  s2: 'Kidney limit',
  s3: 'Where from',
  s4: 'Am I hydrated?',
  s5: 'Too much',
  s6: 'Before meals',
  s7: 'Heat & illness',
  s8: 'Milk',
  s9: 'Exercise',
};
