// Shared drawing: the bottle photo, the water inside it and the litre marks.
// Plain React Native styles on purpose: this part is the same in both apps,
// only the screen around it is styled with the library being tested.
import { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { BOTTLE, fmtL, waterY } from './model';
import { font } from '../../theme/fonts';

const INK = '#0B2540';
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

export function BottleStage({ leftMl, height = 330 }: { leftMl: number; height?: number }) {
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
    </View>
  );
}

const s = StyleSheet.create({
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
