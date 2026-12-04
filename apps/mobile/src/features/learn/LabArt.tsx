// Water lab pictures (mockup lsArt): one small moving drawing per science finding, drawn white on the
// finding's colour. Drawn in the mockup's 200 x 170 box and shown at 118 x 100 inside the dish.
// Remount (key) on card change so each picture plays from the start.
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect, Text as SvgText } from 'react-native-svg';

const W = 118;
const H = 100;
const S = W / 200;
const APath = Animated.createAnimatedComponent(Path);
const ARect = Animated.createAnimatedComponent(Rect);
const ACircle = Animated.createAnimatedComponent(Circle);

export type LabArtKey = 'fill' | 'kidney' | 'pie' | 'urine' | 'over' | 'meal' | 'sun' | 'milk' | 'run';
export const LAB_ART: Record<string, LabArtKey> = {
  s1: 'fill',
  s2: 'kidney',
  s3: 'pie',
  s4: 'urine',
  s5: 'over',
  s6: 'meal',
  s7: 'sun',
  s8: 'milk',
  s9: 'run',
};

/** 0 to 1 over `ms`, once, after `delay`. */
function useOnce(ms: number, delay = 0, easing = Easing.bezier(0.2, 0.8, 0.2, 1)) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(delay, withTiming(1, { duration: ms, easing })));
  }, [v, ms, delay, easing]);
  return v;
}

/** 0 to 1 over `ms`, again and again, after `delay`. */
function useLoop(ms: number, delay = 0, easing = Easing.linear) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(delay, withRepeat(withTiming(1, { duration: ms, easing }), -1, false)));
  }, [v, ms, delay, easing]);
  return v;
}

/** A full-size layer whose whole drawing moves together (drops, bobbing). */
function Layer({ style, children }: { style: ReturnType<typeof useAnimatedStyle>; children: ReactNode }) {
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: W, height: H }, style]} pointerEvents="none">
      <Svg width={W} height={H} viewBox="0 0 200 170">
        {children}
      </Svg>
    </Animated.View>
  );
}

const DROP = (x: number, y: number) => `M${x} ${y}c-4 7-7 11-7 14a7 7 0 0 0 14 0c0-3-3-7-7-14z`;
const GLASS = 'M70 30h60l-8 112a8 8 0 0 1-8 7H86a8 8 0 0 1-8-7z';
const SMALL_GLASS = 'M132 50h40l-5 80a6 6 0 0 1-6 5h-18a6 6 0 0 1-6-5z';

/** Falling drop (mockup lsDrop / lsDrop2): fades in, falls `fall` units, fades out. */
function Drop({ d, ms, delay, fall, color }: { d: string; ms: number; delay: number; fall: number; color: string }) {
  const p = useLoop(ms, delay, Easing.in(Easing.quad));
  const style = useAnimatedStyle(() => {
    const t = p.get();
    const o = t < 0.15 ? t / 0.15 : t > 0.8 ? Math.max(0, (1 - t) / 0.2) : 1;
    return { opacity: o, transform: [{ translateY: (-10 + (fall + 10) * t) * S }] };
  });
  return (
    <Layer style={style}>
      <Path d={d} fill={color} />
    </Layer>
  );
}

/** Water in a glass that rises to `level` and keeps a gentle wave (mockup ls-rise + ls-wave). */
function GlassWater({ id, outline, level }: { id: string; outline: string; level: number }) {
  const rise = useOnce(1600, 200);
  const wave = useLoop(2400);
  const props = useAnimatedProps(() => {
    const y = 170 - (170 - level) * rise.get();
    const x = -72 * wave.get();
    let d = `M${x - 36} ${y}`;
    for (let k = 0; k < 7; k++) d += 'c12-7 24-7 36 0s24 7 36 0';
    return { d: `${d}V200H${x - 36}z` };
  });
  return (
    <>
      <Defs>
        <ClipPath id={id}>
          <Path d={outline} />
        </ClipPath>
      </Defs>
      <Path d={outline} fill="rgba(255,255,255,0.18)" />
      <G clipPath={`url(#${id})`}>
        <APath animatedProps={props} fill="#FFFFFF" opacity={0.92} />
      </G>
      <Path d={outline} fill="none" stroke="#FFFFFF" strokeWidth={3} />
    </>
  );
}

/** Pops from nothing to full size around its own centre (mockup lsPop). */
function PopRect({
  x,
  y,
  w,
  h,
  rx,
  fill,
  delay,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  fill: string;
  delay: number;
}) {
  const p = useOnce(500, delay, Easing.bezier(0.2, 1.4, 0.4, 1));
  const props = useAnimatedProps(() => {
    const s = Math.max(0, p.get());
    return { x: x + (w * (1 - s)) / 2, y: y + (h * (1 - s)) / 2, width: w * s, height: h * s, opacity: Math.min(1, s) };
  });
  return <ARect animatedProps={props} rx={rx} fill={fill} />;
}

function Fill() {
  return (
    <Svg width={W} height={H} viewBox="0 0 200 170">
      <GlassWater id="lsg1" outline={GLASS} level={52} />
      <SvgText x={152} y={58} fontSize={16} fontWeight="800" fill="#FFFFFF">
        2 L
      </SvgText>
      <Path d="M134 54h12" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="3 3" />
    </Svg>
  );
}

function Kidney() {
  const bar = useLoop(2400, 0, Easing.inOut(Easing.quad));
  const props = useAnimatedProps(() => ({ width: 68 * (0.05 + 0.95 * Math.min(1, bar.get() / 0.6)) }));
  return (
    <>
      <Svg width={W} height={H} viewBox="0 0 200 170">
        <Path
          d="M80 40c-26 0-38 26-34 52 4 28 22 44 40 40 14-3 12-18 8-28-4-11 6-16 6-30 0-20-8-34-20-34z"
          fill="rgba(255,255,255,0.9)"
        />
        <Path
          d="M120 40c26 0 38 26 34 52-4 28-22 44-40 40-14-3-12-18-8-28 4-11-6-16-6-30 0-20 8-34 20-34z"
          fill="rgba(255,255,255,0.9)"
        />
        <Rect x={66} y={146} width={68} height={16} rx={8} fill="rgba(255,255,255,0.25)" />
        <ARect animatedProps={props} x={66} y={146} height={16} rx={8} fill="#FFFFFF" />
      </Svg>
      {[0, 1, 2].map((k) => (
        <Drop key={k} d={DROP(100, 8)} ms={2100} delay={k * 700} fall={40} color="#BDF3FF" />
      ))}
    </>
  );
}

const C = 2 * Math.PI * 52;
function Seg({ o, l, color, delay }: { o: number; l: number; color: string; delay: number }) {
  const p = useOnce(1000, delay);
  const props = useAnimatedProps(() => ({ strokeDasharray: [Math.max(0.01, l * C * p.get()), C] }));
  return (
    <ACircle
      animatedProps={props}
      cx={100}
      cy={85}
      r={52}
      fill="none"
      stroke={color}
      strokeWidth={22}
      strokeDashoffset={-o * C}
      transform="rotate(-90 100 85)"
    />
  );
}

function Pie() {
  return (
    <Svg width={W} height={H} viewBox="0 0 200 170">
      <Circle cx={100} cy={85} r={52} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={22} />
      <Seg o={0} l={0.7} color="#FFFFFF" delay={0} />
      <Seg o={0.7} l={0.2} color="#BDF3FF" delay={500} />
      <Seg o={0.9} l={0.1} color="#7FE3F7" delay={900} />
      <SvgText x={100} y={92} textAnchor="middle" fontSize={22} fontWeight="800" fill="#FFFFFF">
        70%
      </SvgText>
    </Svg>
  );
}

function Urine() {
  const tick = useOnce(500, 900, Easing.bezier(0.2, 1.4, 0.4, 1));
  const circle = useAnimatedProps(() => ({ r: 14 * Math.max(0, tick.get()) }));
  const mark = useAnimatedProps(() => ({ opacity: Math.min(1, Math.max(0, tick.get())) }));
  return (
    <Svg width={W} height={H} viewBox="0 0 200 170">
      {['#FFFBEA', '#FFF3B0', '#FDE68A', '#F59E0B', '#B45309'].map((c, k) => (
        <PopRect key={c} x={22 + k * 32} y={50} w={28} h={70} rx={10} fill={c} delay={k * 150} />
      ))}
      <ACircle animatedProps={circle} cx={68} cy={140} fill="#FFFFFF" />
      <APath
        animatedProps={mark}
        d="M61 140l5 5 9-10"
        stroke="#0F7A3D"
        strokeWidth={3.5}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function Over() {
  return (
    <>
      <Svg width={W} height={H} viewBox="0 0 200 170">
        <GlassWater id="lsg2" outline={GLASS} level={8} />
      </Svg>
      {[0, 1, 2, 3].map((k) => (
        <Drop
          key={k}
          d={DROP(k % 2 ? 62 : 138, 40).replace(
            'c-4 7-7 11-7 14a7 7 0 0 0 14 0c0-3-3-7-7-14z',
            'c-3 5-5 8-5 10a5 5 0 0 0 10 0c0-2-2-5-5-10z',
          )}
          ms={1600}
          delay={k * 400}
          fall={90}
          color="#FFFFFF"
        />
      ))}
    </>
  );
}

function Meal() {
  const spin = useLoop(6000);
  const hand = useAnimatedProps(() => {
    const a = spin.get() * 2 * Math.PI;
    return { d: `M76 96L${76 + 24 * Math.sin(a)} ${96 - 24 * Math.cos(a)}` };
  });
  return (
    <Svg width={W} height={H} viewBox="0 0 200 170">
      <Circle cx={76} cy={96} r={44} fill="rgba(255,255,255,0.18)" />
      <Circle cx={76} cy={96} r={30} fill="rgba(255,255,255,0.3)" />
      <GlassWater id="lsg3" outline={SMALL_GLASS} level={40} />
      <APath animatedProps={hand} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      <SvgText x={76} y={160} textAnchor="middle" fontSize={13} fontWeight="800" fill="#FFFFFF">
        30 min before
      </SvgText>
    </Svg>
  );
}

function Sun() {
  const spin = useLoop(6000);
  const bob = useLoop(2000, 0, Easing.inOut(Easing.sin));
  const rays = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.get() * 360}deg` }] }));
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: -8 * S * Math.sin(bob.get() * Math.PI) }] }));
  const R = 120 * S; // the rays' square, centred on the sun at (100, 72)
  return (
    <>
      <Animated.View
        style={[{ position: 'absolute', left: (100 - 60) * S, top: (72 - 60) * S, width: R, height: R }, rays]}
        pointerEvents="none"
      >
        <Svg width={R} height={R} viewBox="40 12 120 120">
          {Array.from({ length: 10 }, (_, k) => (
            <Rect
              key={k}
              x={97}
              y={12}
              width={6}
              height={18}
              rx={3}
              fill="#FDE68A"
              transform={`rotate(${k * 36} 100 72)`}
            />
          ))}
        </Svg>
      </Animated.View>
      <Svg width={W} height={H} viewBox="0 0 200 170" style={{ position: 'absolute' }}>
        <Circle cx={100} cy={72} r={30} fill="#FCD34D" />
      </Svg>
      <Layer style={drop}>
        <Path d="M100 104c-9 14-14 22-14 28a14 14 0 0 0 28 0c0-6-5-14-14-28z" fill="#FFFFFF" />
      </Layer>
    </>
  );
}

function Bar({ x, g, fill, delay }: { x: number; g: number; fill: string; delay: number }) {
  const p = useOnce(1000, delay);
  const props = useAnimatedProps(() => ({ y: 120 - g * p.get(), height: g * p.get() }));
  return <ARect animatedProps={props} x={x} width={40} rx={6} fill={fill} />;
}

function Milk() {
  return (
    <Svg width={W} height={H} viewBox="0 0 200 170">
      <Bar x={40} g={74} fill="#FFFFFF" delay={0} />
      <Bar x={92} g={50} fill="rgba(255,255,255,0.6)" delay={300} />
      <Bar x={144} g={50} fill="rgba(255,255,255,0.6)" delay={600} />
      <Path d="M30 122h164" stroke="#FFFFFF" strokeWidth={2} />
      {[
        [60, 'Milk'],
        [112, 'Water'],
        [164, 'Tea'],
      ].map(([x, t]) => (
        <SvgText key={t} x={x} y={142} textAnchor="middle" fontSize={12} fontWeight="800" fill="#FFFFFF">
          {t}
        </SvgText>
      ))}
    </Svg>
  );
}

function Run() {
  const ekg = useLoop(2200, 0, Easing.inOut(Easing.quad));
  const props = useAnimatedProps(() => ({ strokeDashoffset: 320 * Math.max(0, 1 - ekg.get() / 0.6) }));
  return (
    <>
      <Svg width={W} height={H} viewBox="0 0 200 170">
        <APath
          animatedProps={props}
          d="M10 90h50l12-30 16 60 14-44 10 14h78"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[320, 320]}
        />
      </Svg>
      {[0, 1, 2].map((k) => (
        <Drop key={k} d={DROP(60 + k * 40, 20)} ms={2100} delay={k * 600} fall={40} color="#BDF3FF" />
      ))}
    </>
  );
}

const ART: Record<LabArtKey, () => ReactNode> = {
  fill: Fill,
  kidney: Kidney,
  pie: Pie,
  urine: Urine,
  over: Over,
  meal: Meal,
  sun: Sun,
  milk: Milk,
  run: Run,
};

export function LabArt({ art }: { art: LabArtKey }) {
  const Draw = ART[art];
  return (
    <View style={{ width: W, height: H }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Draw />
    </View>
  );
}

/** The dashed ring around the dish turns slowly (mockup ayRot 30s). */
export function useRingSpin(): SharedValue<number> {
  return useLoop(30000);
}
