// Challenge icons, colours and badge medals, copied from the final mockup (CG_SV, CG_GR, CG_TINT,
// bdSvg, BD_M).
import type { BadgeLevel, ChallengeIcon, ChallengeLook } from '@hc/shared';
import { useId } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

export const LOOK_GRAD: Record<ChallengeLook, [string, string]> = {
  streak: ['#F97316', '#DC2626'],
  early: ['#F59E0B', '#EA580C'],
  pace: ['#0EA5E9', '#2563EB'],
  month: ['#7C3AED', '#4C1D95'],
  summer: ['#F43F5E', '#F59E0B'],
  two: ['#10B981', '#0E7490'],
  welcome: ['#22D3EE', '#0A8FBF'],
};
export const LOOK_TINT: Record<ChallengeLook, [string, string]> = {
  streak: ['#FFF1EA', '#EA580C'],
  early: ['#FFF6E5', '#D97706'],
  pace: ['#E8F4FF', '#2563EB'],
  month: ['#F3EEFF', '#6D28D9'],
  summer: ['#FFEEF0', '#E11D48'],
  two: ['#E7FAF3', '#047857'],
  welcome: ['#E6F8FC', '#0A8FBF'],
};

/** The shapes of one icon, in a 24 x 24 box. */
function shapes(k: ChallengeIcon, c: string) {
  switch (k) {
    case 'star':
      return <Path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z" fill={c} />;
    case 'sun':
      return (
        <>
          <Circle cx={12} cy={12} r={4.5} fill={c} />
          <Path
            d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"
            stroke={c}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx={12} cy={12} r={8.5} fill="none" stroke={c} strokeWidth={2.2} />
          <Path d="M12 7v5l3 2" stroke={c} strokeWidth={2.2} strokeLinecap="round" fill="none" />
        </>
      );
    case 'cal':
      return (
        <>
          <Rect x={4} y={5} width={16} height={15} rx={3} fill="none" stroke={c} strokeWidth={2.2} />
          <Path d="M4 10h16M9 3v4M15 3v4" stroke={c} strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M9 15l2 2 4-4" stroke={c} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </>
      );
    case 'fire':
      return <Path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill={c} />;
    case 'two':
      return (
        <>
          <Rect x={4} y={7} width={6} height={13} rx={2} fill={c} />
          <Rect x={14} y={5} width={6} height={15} rx={2} fill={c} opacity={0.7} />
          <Rect x={5.5} y={4} width={3} height={3} rx={1} fill={c} />
          <Rect x={15.5} y={2} width={3} height={3} rx={1} fill={c} opacity={0.7} />
        </>
      );
    case 'drop':
      return <Path d="M12 2.7S5 10 5 14.5a7 7 0 0 0 14 0C19 10 12 2.7 12 2.7z" fill={c} />;
    case 'moon':
      return <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill={c} />;
    case 'undo':
      return (
        <>
          <Path d="M4 9h11a5 5 0 0 1 0 10H8" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
          <Path
            d="M8 5L4 9l4 4"
            fill="none"
            stroke={c}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
  }
}

export function ChIcon({ name, size = 24, color }: { name: ChallengeIcon; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {shapes(name, color)}
    </Svg>
  );
}

const BD_M: Record<BadgeLevel, [string, string, string]> = {
  b: ['#F3C29B', '#C87941', '#8A4A1F'],
  s: ['#FFFFFF', '#C9D3DD', '#7D8A98'],
  g: ['#FFF1A8', '#F2C230', '#A87308'],
};

/** A badge medal with its ribbon (mockup bdSvg). Grey and faded when not earned yet. */
export function BadgeArt({
  icon,
  lv,
  width,
  locked = false,
}: {
  icon: ChallengeIcon;
  lv: BadgeLevel;
  width: number;
  locked?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [l, m, d] = locked ? (['#E9EDF1', '#C3CCD5', '#8C98A4'] as const) : BD_M[lv];
  return (
    <Svg width={width} height={(width * 74) / 64} viewBox="0 0 64 74" opacity={locked ? 0.55 : 1}>
      <Defs>
        <LinearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={l} />
          <Stop offset="0.55" stopColor={m} />
          <Stop offset="1" stopColor={d} />
        </LinearGradient>
        <RadialGradient id={`i${id}`} cx="0.35" cy="0.3" r="0.8">
          <Stop offset="0" stopColor={l} />
          <Stop offset="1" stopColor={m} />
        </RadialGradient>
      </Defs>
      <Path d="M17 0h13l7 24H24z" fill={locked ? '#B9C4CE' : '#22C3EE'} />
      <Path d="M34 0h13l-7 24H27z" fill={locked ? '#7C8996' : '#0E4466'} />
      <Path d="M22 0h3l7 24h-3z" fill="rgba(255,255,255,0.35)" />
      <Circle cx={32} cy={49} r={25} fill={d} opacity={0.35} />
      <Circle cx={32} cy={47} r={25} fill={`url(#g${id})`} />
      {Array.from({ length: 24 }, (_, i) => {
        const t = (i / 24) * Math.PI * 2;
        return (
          <Circle key={i} cx={32 + Math.cos(t) * 22.5} cy={47 + Math.sin(t) * 22.5} r={1.1} fill={l} opacity={0.7} />
        );
      })}
      <Circle cx={32} cy={47} r={18} fill={`url(#i${id})`} stroke={d} strokeOpacity={0.45} strokeWidth={1.5} />
      <Path
        d="M18 38a16 16 0 0 1 18-10"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <G transform="translate(21 36) scale(0.9167)">{shapes(icon, d)}</G>
    </Svg>
  );
}

/** Progress ring (mockup cgRing). */
export function Ring({
  v,
  t,
  color,
  size = 54,
  w = 6,
  children,
}: {
  v: number;
  t: number;
  color: string;
  size?: number;
  w?: number;
  children?: React.ReactNode;
}) {
  const r = (size - w) / 2;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(11,37,64,0.08)" strokeWidth={w} />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, t ? v / t : 0))}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      {children}
    </Svg>
  );
}
