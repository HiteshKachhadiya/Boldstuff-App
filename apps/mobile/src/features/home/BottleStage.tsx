// Shared drawing: the bottle photo, the water inside it and the litre marks.
// Plain React Native styles on purpose: this part is the same in both apps,
// only the screen around it is styled with the library being tested.
import { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { fmtClock } from '@hc/shared';
import { BOTTLE, fmtL, waterY } from './model';
import { font } from '../../theme/fonts';

const INK = '#0B2540';
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/** When the water should be at each time since the last refill (mockup hvRuler). */
export type BottleTime = {
  /** minutes after midnight: the last refill today, or the first sip of the day */
  t0: number;
  /** minutes a full bottle lasts at your pace */
  dur: number;
  now: number;
  /** 'on' pace, 'behind' (more water left than planned) or 'ahead' */
  pace: 'on' | 'behind' | 'ahead';
};

const T = (m: number) => fmtClock(((m % 1440) + 1440) % 1440).replace(':00', '');

export function BottleStage({ leftMl, height = 330, time }: { leftMl: number; height?: number; time?: BottleTime }) {
  const H = height;
  const W = Math.round(H * BOTTLE.aspect);
  const fill = leftMl / BOTTLE.capacityMl;
  const base = BOTTLE.emptyAt * H;

  const waterH = useSharedValue((waterY(fill) - BOTTLE.emptyAt) * H);
  useEffect(() => {
    waterH.set(withTiming(fill > 0 ? (waterY(fill) - BOTTLE.emptyAt) * H : 0, { duration: 800, easing: EASE }));
  }, [fill, H, waterH]);
  const waterStyle = useAnimatedStyle(() => ({ height: waterH.get() }));
  const markerStyle = useAnimatedStyle(() => ({ bottom: base + waterH.get() - 3 }));

  const ticks: { ml: number; big: boolean }[] = [];
  for (let ml = 0; ml < BOTTLE.capacityMl - 1; ml += 250) ticks.push({ ml, big: ml % 500 === 0 });

  return (
    <View style={[s.stage, { height: H }]}>
      {/* litre marks */}
      <View style={[s.ruler, { height: H }]}>
        <View style={[s.axis, { bottom: base, height: (BOTTLE.fullAt - BOTTLE.emptyAt) * H }]} />
        {ticks.map(({ ml, big }) => (
          <View key={ml} style={[s.tickRow, { bottom: waterY(ml / BOTTLE.capacityMl) * H - 6 }]}>
            {big && BOTTLE.capacityMl - ml > 180 ? <Text style={s.tickLabel}>{ml ? fmtL(ml) : '0'}</Text> : null}
            <View style={[s.tick, big && s.tickBig]} />
          </View>
        ))}
        <View style={[s.tickRow, { bottom: BOTTLE.fullAt * H - 6 }]}>
          <Text style={s.tickLabel}>{fmtL(BOTTLE.capacityMl)}</Text>
          <View style={[s.tick, s.tickBig]} />
        </View>
        <Animated.View style={[s.level, markerStyle]} />
      </View>

      {/* bottle + water */}
      <View style={{ width: W, height: H }}>
        <Image source={BOTTLE.image} style={{ width: W, height: H, opacity: 0.95 }} resizeMode="contain" />
        <Animated.View style={[s.water, { bottom: base, width: W }, waterStyle]}>
          <Image
            source={BOTTLE.image}
            style={{
              position: 'absolute',
              left: 0,
              bottom: -base,
              width: W,
              height: H,
              tintColor: '#139DD0',
              opacity: 0.62,
            }}
            resizeMode="contain"
          />
          <View style={s.surface} />
        </Animated.View>
      </View>

      {time ? <TimeRuler time={time} H={H} base={base} /> : null}
    </View>
  );
}

/** Time marks beside the bottle: top = last refill (full), bottom = when it should be empty at your
 * pace; the pill is where the water should be now (green on pace, orange behind, blue ahead). */
function TimeRuler({ time, H, base }: { time: BottleTime; H: number; base: number }) {
  const { t0, dur, now, pace } = time;
  const exp = Math.max(0, Math.min(1, 1 - (now - t0) / dur));
  const y = (f: number) => waterY(f) * H;
  const hours: number[] = [];
  for (let m = Math.ceil(t0 / 60) * 60; m <= t0 + dur; m += 60) hours.push(m);
  return (
    <View style={[s.tRuler, { height: H }]}>
      <View style={[s.tAxis, { bottom: base, height: (BOTTLE.fullAt - BOTTLE.emptyAt) * H }]} />
      <View style={[s.tRow, { bottom: y(1) - 6 }]}>
        <View style={[s.tTick, s.tTickStart]} />
        {Math.abs(1 - exp) > 0.07 ? <Text style={[s.tLabel, s.tLabelStart]}>{T(t0)}</Text> : null}
      </View>
      {hours.map((m) => {
        const f = 1 - (m - t0) / dur;
        if (f > 0.985) return null;
        const big = (m / 60) % 2 === 0;
        return (
          <View key={m} style={[s.tRow, { bottom: y(f) - 6 }]}>
            <View style={[s.tTick, big && s.tickBig]} />
            {big && Math.abs(f - exp) > 0.07 && 1 - f > 0.07 ? <Text style={s.tLabel}>{T(m)}</Text> : null}
          </View>
        );
      })}
      <View style={[s.now, { bottom: y(exp) - 12 }]} accessibilityLabel={`Water should be here at ${T(now)}`}>
        <View style={[s.nowDot, pace === 'behind' ? s.dotBehind : pace === 'ahead' ? s.dotAhead : s.dotOn]} />
        <Text style={s.nowText}>{fmtClock(now)}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  tRuler: { width: 66, marginLeft: 14 },
  tAxis: { position: 'absolute', left: 0, width: 1.5, backgroundColor: 'rgba(11,37,64,.14)' },
  tRow: { position: 'absolute', left: 0, height: 12, flexDirection: 'row', alignItems: 'center' },
  tTick: { width: 8, height: 1.5, backgroundColor: 'rgba(11,37,64,.22)' },
  tTickStart: { width: 16, backgroundColor: '#0A86B3' },
  tLabel: { position: 'absolute', left: 18, fontSize: 10.5, ...font(700), color: 'rgba(11,37,64,.55)', width: 60 },
  tLabelStart: { color: '#0A86B3', ...font(800) },
  now: {
    position: 'absolute',
    left: -36,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 6,
    paddingRight: 9,
    borderRadius: 99,
    backgroundColor: '#fff',
    boxShadow: '0px 6px 14px -6px rgba(11,37,64,0.45)',
    zIndex: 3,
  },
  nowDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 3 },
  dotOn: { backgroundColor: '#12A150', borderColor: '#E3F6EA' },
  dotBehind: { backgroundColor: '#E8862A', borderColor: '#FFF0DE' },
  dotAhead: { backgroundColor: '#0A86B3', borderColor: '#E0F4FA' },
  nowText: { fontSize: 11.5, ...font(800), color: INK },
  stage: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  ruler: { width: 56, marginRight: 14 },
  axis: { position: 'absolute', right: 0, width: 1.5, backgroundColor: 'rgba(11,37,64,.14)' },
  tickRow: { position: 'absolute', right: 0, height: 12, flexDirection: 'row', alignItems: 'center' },
  tick: { width: 6, height: 1.5, backgroundColor: 'rgba(11,37,64,.25)' },
  tickBig: { width: 10, backgroundColor: 'rgba(11,37,64,.45)' },
  tickLabel: { fontSize: 10.5, ...font(700), color: 'rgba(11,37,64,.55)', marginRight: 4 },
  level: {
    position: 'absolute',
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#0A86B3',
    borderWidth: 2,
    borderColor: '#fff',
  },
  water: { position: 'absolute', left: 0, overflow: 'hidden' },
  surface: {
    position: 'absolute',
    top: 0,
    left: '6%',
    right: '6%',
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,.85)',
  },
});

export { INK };
