// Shared drawing: the glass in the sip sheet. Drag the water up or down to set 50-250 ml.
// Same in both apps (react-native-svg + Reanimated + Gesture Handler v3).
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { MAX_SIP_ML, MIN_SIP_ML } from './model';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const VB_W = 128;
const VB_H = 176;
const GLASS = 'M12 8h104l-11 152a10 10 0 0 1-10 9H33a10 10 0 0 1-10-9z';
// viewBox y of the water surface for an amount in ml (mockup: 166 - ml / 250 * 146)
const yFor = (ml: number) => {
  'worklet';
  return 166 - (ml / 250) * 146;
};
const mlFor = (y: number) => {
  'worklet';
  const v = Math.round((((166 - y) / 146) * 250) / 10) * 10;
  return Math.max(MIN_SIP_ML, Math.min(MAX_SIP_ML, v));
};

export function Glass({
  value,
  onChange,
  scale = 1.1,
}: {
  value: number;
  onChange: (ml: number) => void;
  scale?: number;
}) {
  const w = VB_W * scale;
  const h = VB_H * scale;
  const level = useSharedValue(yFor(value));
  const dragging = useSharedValue(false);
  const last = useSharedValue(value);

  // chips / +- buttons change the value from JS: glide the water there
  useEffect(() => {
    if (!dragging.get()) level.set(withTiming(yFor(value), { duration: 260 }));
    last.set(value);
  }, [value, level, dragging, last]);

  const track = (y: number) => {
    'worklet';
    const vy = Math.max(166 - 146, Math.min(166, (y / h) * VB_H));
    level.set(vy);
    const ml = mlFor(vy);
    if (ml !== last.get()) {
      last.set(ml);
      scheduleOnRN(onChange, ml);
    }
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => {
      'worklet';
      dragging.set(true);
      track(e.y);
    },
    onUpdate: (e) => {
      'worklet';
      track(e.y);
    },
    onFinalize: () => {
      'worklet';
      dragging.set(false);
      level.set(withTiming(yFor(last.get()), { duration: 120 }));
    },
  });

  const waterProps = useAnimatedProps(() => ({ y: level.get() }));
  const surfaceProps = useAnimatedProps(() => ({ y: level.get() - 1.2 }));
  const handleProps = useAnimatedProps(() => ({ y: level.get() - 7 }));

  return (
    <GestureDetector gesture={pan}>
      <View
        style={{ width: w, height: h }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Drag the water to set the amount"
        accessibilityValue={{ min: MIN_SIP_ML, max: MAX_SIP_ML, now: value, text: `${value} ml` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          onChange(
            Math.max(MIN_SIP_ML, Math.min(MAX_SIP_ML, value + (e.nativeEvent.actionName === 'increment' ? 10 : -10))),
          )
        }
      >
        <Svg width={w} height={h} viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <Defs>
            <ClipPath id="gc">
              <Path d={GLASS} />
            </ClipPath>
            <LinearGradient id="gwf" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#5AD6F2" />
              <Stop offset="0.5" stopColor="#18A9D6" />
              <Stop offset="1" stopColor="#0A6E9C" />
            </LinearGradient>
            <LinearGradient id="ggl" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} />
              <Stop offset="0.25" stopColor="#DCF0F8" stopOpacity={0.35} />
              <Stop offset="0.8" stopColor="#DCF0F8" stopOpacity={0.2} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.7} />
            </LinearGradient>
          </Defs>
          <Ellipse cx={64} cy={171} rx={46} ry={4} fill="rgba(11,37,64,.12)" />
          <Path d={GLASS} fill="url(#ggl)" />
          <AnimatedRect
            x={0}
            width={VB_W}
            height={200}
            fill="url(#gwf)"
            clipPath="url(#gc)"
            animatedProps={waterProps}
          />
          <AnimatedRect
            x={14}
            width={100}
            height={2.4}
            rx={1.2}
            fill="rgba(255,255,255,.85)"
            clipPath="url(#gc)"
            animatedProps={surfaceProps}
          />
          {[50, 100, 150, 200, 250].map((m) => {
            const y = yFor(m);
            return [
              <Line key={`l${m}`} x1={24} x2={34} y1={y} y2={y} stroke="rgba(11,37,64,.28)" strokeWidth={1.2} />,
              <SvgText
                key={`t${m}`}
                x={37}
                y={y + 3}
                fontSize={8}
                fontFamily="Manrope_700Bold"
                fill="rgba(11,37,64,.4)"
              >
                {m}
              </SvgText>,
            ];
          })}
          <Path d={GLASS} fill="none" stroke="rgba(11,37,64,.22)" strokeWidth={2} />
          <Path d="M22 16 31 150" stroke="rgba(255,255,255,.95)" strokeWidth={4} strokeLinecap="round" />
          <AnimatedRect
            x={49}
            width={30}
            height={14}
            rx={7}
            fill="#fff"
            stroke="rgba(10,143,191,.35)"
            strokeWidth={1}
            animatedProps={handleProps}
          />
        </Svg>
      </View>
    </GestureDetector>
  );
}
