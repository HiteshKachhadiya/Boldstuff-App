// Live water for the welcome splash (mockup startWater): the water rushes up, sloshes and settles
// around the bottle, then keeps moving gently. Two layers sit behind the bottle, one in front.
import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet as RNStyleSheet } from 'react-native';
import Animated, { useAnimatedProps, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const APath = Animated.createAnimatedComponent(Path);
const T0 = 0.3; // seconds before the water starts

/** Water surface as an SVG path, in a W x H box; rest = resting level from the top. */
function wave(t: number, W: number, H: number, rest: number, lift: number, ph: number, k: number) {
  'worklet';
  const u = Math.max(0, t - T0);
  const start = H + 60;
  const L = rest + (start - rest) * Math.exp(-3.1 * u) * Math.cos(4.6 * u) - lift;
  const amp = (3.5 + 20 * Math.exp(-2.4 * u)) * k;
  const tilt = 0.07 * Math.exp(-1.8 * u) * Math.sin(3.8 * u) * k;
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 8) {
    const y =
      L +
      tilt * (x - W / 2) +
      amp *
        (0.55 * Math.sin(x * 0.017 + t * 2.1 + ph) +
          0.3 * Math.sin(x * 0.043 - t * 1.6 + ph * 1.7) +
          0.18 * Math.sin(x * 0.091 + t * 3.1 + ph * 0.5));
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `${d} L${W} ${H} Z`;
}

export function Water({ W, H, rest, front }: { W: number; H: number; rest: number; front?: boolean }) {
  const t = useSharedValue(0);
  const still = useSharedValue(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((r) => still.set(r));
  }, [still]);
  useFrameCallback((f) => {
    t.set(still.get() ? 4 : f.timeSinceFirstFrame / 1000);
  });
  const far = useAnimatedProps(() => ({ d: wave(t.get(), W, H, rest, 16, 2.2, 0.8) }));
  const main = useAnimatedProps(() => ({ d: wave(t.get(), W, H, rest, 0, 0, 1) }));
  const lip = useAnimatedProps(() => ({ d: wave(t.get(), W, H, rest, -34, 4.1, 0.6) }));

  return (
    <Svg width={W} height={H} style={RNStyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id="wbody" x1="0" y1={rest - 30} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#36C6EA" />
          <Stop offset="0.35" stopColor="#0E9CCB" />
          <Stop offset="1" stopColor="#064C78" />
        </LinearGradient>
      </Defs>
      {front ? (
        <APath animatedProps={lip} fill="rgba(14,156,203,0.38)" />
      ) : (
        <>
          <APath animatedProps={far} fill="rgba(120,214,240,0.55)" />
          <APath animatedProps={main} fill="url(#wbody)" />
        </>
      )}
    </Svg>
  );
}
