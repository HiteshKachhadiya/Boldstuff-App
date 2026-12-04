// About you (mockup "about"), setup step 1: language, age, gender, weight on a ruler, activity and
// city. Saves as you go; the bar at the bottom shows the goal updating live.
import { AGE_RANGE, WEIGHT_RANGE, type Activity, type Gender } from '@hc/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Screen, TopBar } from '../../components';
import { useConfig } from '../../data/config';
import { kvGet, kvSet } from '../../data/db';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { ChoiceGrid, GoalBar, QCard, QTitle, Steps } from './parts';

type Lang = 'en' | 'hi' | 'gu';
const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.max(lo, Math.min(hi, v));

export function AboutScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const p = useProfile();
  const { goalMl } = useGoal();
  const { settings } = useConfig();
  const [lang, setLang] = useState<Lang>(() => kvGet<Lang>('lang') ?? 'en');
  const plus = (k: 'goal.activityModerateMl' | 'goal.activityHighMl') => `+${String(settings[k])} ml`;
  const ACT: [Activity, string, string, string, string][] = [
    ['low', '🪑', 'Mostly sitting', 'Desk job, little exercise', 'Base goal'],
    ['moderate', '🚶', 'Somewhat active', 'Exercise 2 to 3 times a week', plus('goal.activityModerateMl')],
    ['high', '🏋️', 'Very active', 'Daily workouts or physical work', plus('goal.activityHighMl')],
  ];

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar />
        <Steps step={1} of={2} />
        <AppText style={styles.h1}>
          {'A bit about '}
          <AppText style={[styles.h1, styles.grad]}>you</AppText>
        </AppText>
        <AppText style={styles.sm}>A few quick taps. Used only to set your daily water goal.</AppText>

        <QCard>
          <QTitle hint="change any time in Me">App language</QTitle>
          <ChoiceGrid<Lang>
            options={[
              ['en', 'English'],
              ['hi', 'Hindi'],
              ['gu', 'Gujarati'],
            ]}
            value={lang}
            onPick={(l) => {
              setLang(l);
              kvSet('lang', l);
            }}
          />
          {lang !== 'en' ? (
            <AppText style={styles.note}>
              Hindi and Gujarati text is on its way. Until then the app stays in English.
            </AppText>
          ) : null}
        </QCard>

        <QCard>
          <QTitle>Age</QTitle>
          <View style={styles.agerow}>
            <Round icon="minus" label="Younger" onPress={() => setProfile({ age: clamp(p.age - 1, AGE_RANGE) })} />
            <View style={styles.ageMid}>
              <AppText style={styles.ageB}>{String(p.age)}</AppText>
              <AppText style={styles.ageSmall}>years</AppText>
            </View>
            <Round icon="plus" label="Older" onPress={() => setProfile({ age: clamp(p.age + 1, AGE_RANGE) })} />
          </View>
          <View style={styles.qdiv} />
          <QTitle>Gender</QTitle>
          <ChoiceGrid<Gender>
            options={[
              ['Female', 'Female'],
              ['Male', 'Male'],
            ]}
            value={p.gender}
            onPick={(gender) => setProfile({ gender })}
          />
        </QCard>

        <QCard>
          <QTitle hint="drag the marker">Weight</QTitle>
          <AppText style={styles.wbig}>
            {String(p.weightKg)}
            <AppText style={styles.wSmall}> kg</AppText>
          </AppText>
          <Ruler value={p.weightKg} onChange={(weightKg) => setProfile({ weightKg })} />
          <View style={styles.wnudge}>
            <Nudge
              text="− 1 kg"
              label="Lighter"
              onPress={() => setProfile({ weightKg: clamp(p.weightKg - 1, WEIGHT_RANGE) })}
            />
            <Nudge
              text="+ 1 kg"
              label="Heavier"
              onPress={() => setProfile({ weightKg: clamp(p.weightKg + 1, WEIGHT_RANGE) })}
            />
          </View>
        </QCard>

        <QCard>
          <QTitle>How active are you?</QTitle>
          <View style={styles.agrid}>
            {ACT.map(([k, e, t, d, x]) => {
              const on = p.activity === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => setProfile({ activity: k })}
                  style={[styles.atile, on && styles.atileOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${t}. ${d}. ${x}`}
                >
                  {on ? (
                    <Gradient
                      angle="diagonal"
                      stops={[
                        [0, '#1FB9E4'],
                        [1, '#0B7FB0'],
                      ]}
                    />
                  ) : null}
                  <AppText style={styles.ae}>{e}</AppText>
                  <AppText style={[styles.ab, on && styles.white]}>{t}</AppText>
                  <AppText style={[styles.as, on && styles.white85]}>{d}</AppText>
                  <View style={[styles.ai, on && styles.aiOn]}>
                    <AppText style={[styles.aiText, on && styles.white]}>{x}</AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </QCard>

        <QCard>
          <QTitle hint="for hot-day goals">City</QTitle>
          <View style={styles.input}>
            <Icon name="pin" size={18} color={theme.colors.ink3} />
            <TextInput
              value={p.city}
              onChangeText={(city) => setProfile({ city })}
              placeholder="Your city"
              placeholderTextColor={theme.colors.ink3}
              style={styles.inputText}
              maxLength={40}
              accessibilityLabel="City"
            />
          </View>
        </QCard>
        <View style={{ height: 110 + insets.bottom }} />
      </Screen>
      <GoalBar goalMl={goalMl} onNext={() => router.push('/setup/day')} />
    </View>
  );
}

function Round({ icon, label, onPress }: { icon: 'minus' | 'plus'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.round} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}>
      <Icon name={icon} size={20} color="#076E91" />
    </Pressable>
  );
}

function Nudge({ text, label, onPress }: { text: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.nudge} accessibilityRole="button" accessibilityLabel={label}>
      <AppText style={styles.nudgeText}>{text}</AppText>
    </Pressable>
  );
}

/** Weight ruler (mockup .ruler): ticks every 5 kg, bold every 35 kg, drag the marker. */
function Ruler({ value, onChange }: { value: number; onChange: (kg: number) => void }) {
  const [w, setW] = useState(0);
  const [lo, hi] = WEIGHT_RANGE;
  const at = (x: number) =>
    clamp(Math.round(lo + (Math.max(0, Math.min(w, x)) / Math.max(1, w)) * (hi - lo)), WEIGHT_RANGE);
  const move = (x: number) => onChange(at(x));
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => runOnJS(move)(e.x))
    .onUpdate((e) => runOnJS(move)(e.x));
  const ticks = 21;
  return (
    <>
      <GestureDetector gesture={pan}>
        <View
          style={styles.ruler}
          onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Weight in kg"
          accessibilityValue={{ min: lo, max: hi, now: value, text: `${value} kg` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            onChange(clamp(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1), WEIGHT_RANGE))
          }
        >
          {Array.from({ length: ticks + 1 }, (_, k) => (
            <View
              key={k}
              style={[styles.tick, k % 7 === 0 && styles.tickBig, { left: (k / ticks) * Math.max(0, w - 2) }]}
            />
          ))}
          <View style={[styles.marker, { left: ((value - lo) / (hi - lo)) * w - 7 }]} pointerEvents="none" />
        </View>
      </GestureDetector>
      <View style={styles.rlab}>
        {[35, 70, 105, 140].map((n) => (
          <AppText key={n} style={styles.rlabText}>
            {String(n)}
          </AppText>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  h1: { color: theme.colors.ink, fontSize: 28, lineHeight: 34, letterSpacing: -0.6, marginTop: 12, ...theme.font(800) },
  grad: { color: '#12A8D6', marginTop: 0 },
  sm: { color: theme.colors.ink2, fontSize: 14, lineHeight: 20, marginTop: 4, ...theme.font(500) },
  note: { color: theme.colors.ink3, fontSize: 12, lineHeight: 17, marginTop: 8, ...theme.font(600) },
  agerow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, marginTop: 8 },
  round: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageMid: { minWidth: 70, alignItems: 'center' },
  ageB: { color: theme.colors.ink, fontSize: 46, lineHeight: 50, letterSpacing: -1.4, ...theme.font(800) },
  ageSmall: { color: theme.colors.ink3, fontSize: 11, marginTop: 2, ...theme.font(700) },
  qdiv: { height: 1, backgroundColor: theme.colors.line, marginVertical: 14 },
  wbig: {
    color: theme.colors.ink,
    fontSize: 56,
    lineHeight: 62,
    letterSpacing: -2,
    textAlign: 'center',
    marginTop: 4,
    ...theme.font(800),
  },
  wSmall: { color: theme.colors.ink3, fontSize: 18, letterSpacing: 0, ...theme.font(700) },
  ruler: { height: 50, marginTop: 10, marginHorizontal: 3 },
  tick: { position: 'absolute', top: 14, width: 1.5, height: 22, backgroundColor: 'rgba(11,37,64,0.3)' },
  tickBig: { width: 2, backgroundColor: 'rgba(11,37,64,0.55)' },
  marker: {
    position: 'absolute',
    top: 7,
    width: 14,
    height: 36,
    borderRadius: 7,
    backgroundColor: '#0A9CC7',
    borderWidth: 3,
    borderColor: '#D3EFF8',
  },
  rlab: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  rlabText: { color: theme.colors.ink3, fontSize: 11, ...theme.font(700) },
  wnudge: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 10 },
  nudge: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: theme.colors.accentSoft,
    justifyContent: 'center',
  },
  nudgeText: { color: '#076E91', fontSize: 13, ...theme.font(800) },
  agrid: { flexDirection: 'row', gap: 8, marginTop: 10 },
  atile: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingTop: 12,
    paddingBottom: 10,
    paddingHorizontal: 6,
    borderRadius: 18,
    backgroundColor: '#F6FAFC',
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    overflow: 'hidden',
  },
  atileOn: {
    borderColor: 'transparent',
    transform: [{ translateY: -3 }],
    boxShadow: '0px 16px 22px -14px rgba(7,90,134,0.95)',
  },
  ae: { fontSize: 28, lineHeight: 34 },
  ab: { color: theme.colors.ink, fontSize: 13, lineHeight: 16, textAlign: 'center', ...theme.font(800) },
  as: {
    color: theme.colors.ink3,
    fontSize: 10.5,
    lineHeight: 13,
    minHeight: 26,
    textAlign: 'center',
    ...theme.font(500),
  },
  ai: {
    marginTop: 2,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.accentSoft,
  },
  aiOn: { backgroundColor: 'rgba(255,255,255,0.25)' },
  aiText: { color: '#076E91', fontSize: 11, ...theme.font(800) },
  white: { color: '#FFFFFF' },
  white85: { color: 'rgba(255,255,255,0.85)' },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F6FAFC',
    borderWidth: 1.5,
    borderColor: theme.colors.line,
  },
  inputText: { flex: 1, padding: 0, color: theme.colors.ink, fontSize: 15, ...theme.font(600) },
}));
