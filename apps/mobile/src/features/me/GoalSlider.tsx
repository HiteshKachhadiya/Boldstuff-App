// Goal slider (mockup st-rg): drag between the admin's limits in 50 ml steps. The green mark is the
// suggested goal; tap it to go back. The number above follows while you drag; it saves when you let go.
import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient } from '../../components';

const STEP = 50;

export function GoalSlider({
  value,
  min,
  max,
  suggested,
  onChange,
  onCommit,
  dark,
}: {
  value: number;
  min: number;
  max: number;
  suggested: number;
  onChange: (ml: number) => void;
  onCommit: (ml: number) => void;
  /** white-on-navy look for the goal card in setup (mockup .goalcard .gc-rg) */
  dark?: boolean;
}) {
  const [w, setW] = useState(0);
  const span = max - min;
  const pct = (v: number) => Math.max(0, Math.min(1, (v - min) / span));
  const at = (x: number) => Math.round((min + Math.max(0, Math.min(1, x / Math.max(1, w))) * span) / STEP) * STEP;

  const move = (x: number) => onChange(at(x));
  const end = (x: number) => onCommit(at(x));
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => runOnJS(move)(e.x))
    .onUpdate((e) => runOnJS(move)(e.x))
    .onEnd((e) => runOnJS(end)(e.x));

  const p = pct(value);
  const sp = pct(suggested);
  return (
    <View style={styles.root}>
      <GestureDetector gesture={pan}>
        <View
          style={styles.wrap}
          onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Daily goal in ml"
          accessibilityValue={{ min, max, now: value, text: `${value} ml` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            onCommit(Math.max(min, Math.min(max, value + (e.nativeEvent.actionName === 'increment' ? STEP : -STEP))))
          }
        >
          <View style={[styles.track, dark && styles.trackDark]}>
            <View style={[styles.fill, { width: `${p * 100}%` }]}>
              <Gradient
                angle="horizontal"
                stops={
                  dark
                    ? [
                        [0, '#FDE68A'],
                        [1, '#F5C94A'],
                      ]
                    : [
                        [0, '#0A9CC7'],
                        [1, '#22D3F5'],
                      ]
                }
              />
            </View>
          </View>
          <Pressable
            onPress={() => onCommit(suggested)}
            style={[styles.mk, { left: sp * w - 30 }]}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Back to suggested"
          >
            <AppText style={[styles.mkText, dark && styles.white]}>SUGGESTED</AppText>
            <View style={[styles.mkLine, dark && styles.mkLineDark]} />
          </Pressable>
          <View style={[styles.thumb, dark && styles.thumbDark, { left: p * w - 15 }]} pointerEvents="none" />
        </View>
      </GestureDetector>
      <View style={styles.labels}>
        <AppText style={[styles.lbl, dark && styles.lblDark]}>{`${(min / 1000).toFixed(1)} L`}</AppText>
        <AppText style={[styles.lbl, dark && styles.lblDark]}>Drag to change</AppText>
        <AppText style={[styles.lbl, dark && styles.lblDark]}>{`${+(max / 1000).toFixed(1)} L`}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: { alignSelf: 'stretch' },
  wrap: { height: 46, marginTop: 14, marginHorizontal: 4, justifyContent: 'flex-end', paddingBottom: 8 },
  track: { height: 8, borderRadius: 99, backgroundColor: '#DCE8EE', overflow: 'hidden' },
  fill: { height: 8, borderRadius: 99, overflow: 'hidden' },
  thumb: {
    position: 'absolute',
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: '#0A9CC7',
    boxShadow: '0px 4px 10px rgba(11,37,64,0.25)',
  },
  mk: { position: 'absolute', top: 0, width: 60, alignItems: 'center' },
  mkText: { color: '#0F7A3D', fontSize: 9.5, letterSpacing: 0.3, ...theme.font(800) },
  mkLine: { width: 2, height: 24, marginTop: 1, borderRadius: 2, backgroundColor: '#12A150' },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, marginHorizontal: 4 },
  lbl: { color: theme.colors.ink3, fontSize: 11, ...theme.font(700) },
  trackDark: { backgroundColor: 'rgba(255,255,255,0.2)' },
  thumbDark: { borderColor: '#1E3FA8', borderWidth: 8, boxShadow: '0px 4px 12px rgba(5,15,50,0.55)' },
  mkLineDark: { backgroundColor: '#FFFFFF' },
  white: { color: '#FFFFFF' },
  lblDark: { color: 'rgba(255,255,255,0.85)' },
}));
