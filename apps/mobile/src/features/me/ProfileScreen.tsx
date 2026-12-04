// Profile (mockup "sprof"): edit name, age, weight, sex, activity, health and city. Nothing changes
// until Save, and the goal at the bottom shows the old value and the change, so nothing changes by
// surprise. Leaving without saving keeps the old values.
import {
  AGE_RANGE,
  dailyGoal,
  fmtMl,
  WEIGHT_RANGE,
  type Activity,
  type Condition,
  type Gender,
  type Profile,
} from '@hc/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Screen } from '../../components';
import { useConfig } from '../../data/config';
import { setProfile, useProfile } from '../../data/profile';
import { initials } from './MeScreen';
import { BackBar } from './parts';

const KEYS: (keyof Profile)[] = ['name', 'age', 'gender', 'weightKg', 'activity', 'conditions', 'city'];

export function ProfileScreen() {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const saved = useProfile();
  const { settings } = useConfig();
  const [draft, setDraft] = useState<Profile>(saved);
  const set = (patch: Partial<Profile>) => setDraft((d) => ({ ...d, ...patch }));

  const changed = KEYS.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k]));
  const oldGoal = dailyGoal(saved, settings);
  const newGoal = dailyGoal(draft, settings);
  const diff = newGoal - oldGoal;

  const save = () => {
    const patch: Partial<Profile> = {};
    for (const k of KEYS) (patch as Record<string, unknown>)[k] = draft[k];
    patch.name = draft.name.trim();
    patch.city = draft.city.trim();
    setProfile(patch);
    router.back();
  };

  const toggleCondition = (c: Condition | 'None') => {
    if (c === 'None') return set({ conditions: [] });
    const has = draft.conditions.includes(c);
    set({ conditions: has ? draft.conditions.filter((x) => x !== c) : [...draft.conditions, c] });
  };
  const plus = (k: 'goal.activityModerateMl' | 'goal.activityHighMl') => `+${String(settings[k])} ml`;

  return (
    <View style={styles.flex}>
      <Screen>
        <BackBar title="Profile" />
        <View style={styles.center}>
          <View style={styles.av}>
            <Gradient
              angle="diagonal"
              stops={[
                [0, '#22C4EE'],
                [1, '#0A7FAE'],
              ]}
            />
            <AppText style={styles.avText}>{initials(draft.name)}</AppText>
          </View>
        </View>

        <View style={[styles.card, styles.mt20]}>
          <View style={styles.f}>
            <AppText style={styles.label}>Name</AppText>
            <TextInput
              value={draft.name}
              onChangeText={(name) => set({ name })}
              placeholder="Your name"
              placeholderTextColor={theme.colors.ink3}
              style={styles.input}
              maxLength={40}
              accessibilityLabel="Name"
            />
          </View>
          <View style={styles.f}>
            <AppText style={styles.label}>Phone</AppText>
            <AppText style={[styles.vf, styles.muted]}>Added when you sign in</AppText>
          </View>
          <View style={[styles.f, styles.fLast]}>
            <AppText style={styles.label}>City</AppText>
            <TextInput
              value={draft.city}
              onChangeText={(city) => set({ city })}
              placeholder="Your city"
              placeholderTextColor={theme.colors.ink3}
              style={styles.input}
              maxLength={40}
              accessibilityLabel="City"
            />
          </View>
        </View>

        <View style={[styles.card, styles.mt12]}>
          <View style={styles.chRow}>
            <AppText style={styles.ch}>About you</AppText>
            <AppText style={styles.chSmall}>sets your goal</AppText>
          </View>
          <Stepper
            label="Age"
            value={draft.age}
            unit="yrs"
            min={AGE_RANGE[0]}
            max={AGE_RANGE[1]}
            less="Younger"
            more="Older"
            onChange={(age) => set({ age })}
          />
          <Stepper
            label="Weight"
            value={draft.weightKg}
            unit="kg"
            min={WEIGHT_RANGE[0]}
            max={WEIGHT_RANGE[1]}
            less="Lighter"
            more="Heavier"
            onChange={(weightKg) => set({ weightKg })}
            last
          />
          <AppText style={styles.k}>Sex</AppText>
          <Seg<Gender>
            options={[
              ['Female', 'Female'],
              ['Male', 'Male'],
            ]}
            isOn={(v) => draft.gender === v}
            onPress={(gender) => set({ gender })}
          />
          <AppText style={[styles.k, styles.mt14]}>How active are you?</AppText>
          <Seg<Activity>
            options={[
              ['low', 'Mostly sitting', 'base'],
              ['moderate', 'Somewhat', plus('goal.activityModerateMl')],
              ['high', 'Very active', plus('goal.activityHighMl')],
            ]}
            isOn={(v) => draft.activity === v}
            onPress={(activity) => set({ activity })}
          />
          <AppText style={[styles.k, styles.mt14]}>Any health condition?</AppText>
          <View style={styles.wrap}>
            {(['None', ...CONDITIONS] as const).map((c) => {
              const on = c === 'None' ? !draft.conditions.length : draft.conditions.includes(c);
              return (
                <Pressable
                  key={c}
                  onPress={() => toggleCondition(c)}
                  style={[styles.chip, on && styles.segOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                >
                  <AppText style={[styles.segText, on && styles.segTextOn]}>{c}</AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={{ height: 110 + insets.bottom }} />
      </Screen>

      <View style={[styles.bar, { paddingBottom: 18 + insets.bottom }]}>
        <Gradient
          stops={[
            [0, 'rgba(243,247,250,0)'],
            [0.3, 'rgba(243,247,250,0.96)'],
            [1, 'rgba(243,247,250,0.96)'],
          ]}
        />
        <View style={styles.flex}>
          <AppText style={styles.gSmall}>DAILY GOAL</AppText>
          <View style={styles.goalRow}>
            <AppText style={styles.gB}>{`${fmtMl(newGoal)} ml`}</AppText>
            {diff ? (
              <>
                <AppText style={styles.old}>{fmtMl(oldGoal)}</AppText>
                <AppText style={[styles.diff, { color: diff > 0 ? '#0A8FBF' : '#C77700' }]}>
                  {`${diff > 0 ? '+' : '−'}${fmtMl(Math.abs(diff))}`}
                </AppText>
              </>
            ) : null}
          </View>
        </View>
        <View style={styles.btn}>
          <Button title="Save" disabled={!changed} onPress={save} />
        </View>
      </View>
    </View>
  );
}

const CONDITIONS: Condition[] = ['Pregnancy', 'Breastfeeding', 'Kidney or heart condition', 'Other'];

function Stepper({
  label,
  value,
  unit,
  min,
  max,
  less,
  more,
  onChange,
  last,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  less: string;
  more: string;
  onChange: (v: number) => void;
  last?: boolean;
}) {
  const { theme } = useUnistyles();
  return (
    <View style={[styles.stp, !last && styles.stpLine]}>
      <AppText style={styles.k0}>{label}</AppText>
      <View style={styles.ctl}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          style={styles.ctlBtn}
          accessibilityRole="button"
          accessibilityLabel={less}
          hitSlop={4}
        >
          <Icon name="minus" size={16} color={theme.colors.ink} />
        </Pressable>
        <AppText style={styles.ctlB}>
          {String(value)}
          <AppText style={styles.ctlSmall}>{` ${unit}`}</AppText>
        </AppText>
        <Pressable
          onPress={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          style={styles.ctlBtn}
          accessibilityRole="button"
          accessibilityLabel={more}
          hitSlop={4}
        >
          <Icon name="plus" size={16} color={theme.colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}

function Seg<T extends string>({
  options,
  isOn,
  onPress,
}: {
  options: ([T, string] | [T, string, string])[];
  isOn: (v: T) => boolean;
  onPress: (v: T) => void;
}) {
  return (
    <View style={styles.seg}>
      {options.map(([v, l, sm]) => {
        const on = isOn(v);
        return (
          <Pressable
            key={v}
            onPress={() => onPress(v)}
            style={[styles.segBtn, on && styles.segOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            <AppText style={[styles.segText, on && styles.segTextOn]}>{l}</AppText>
            {sm ? <AppText style={[styles.segSmall, on && styles.segSmallOn]}>{sm}</AppText> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  center: { alignItems: 'center' },
  mt12: { marginTop: 12 },
  mt14: { marginTop: 14 },
  mt20: { marginTop: 20 },
  av: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    boxShadow: '0px 14px 30px -14px rgba(10,127,174,0.9)',
  },
  avText: { color: '#FFFFFF', fontSize: 32, ...theme.font(800) },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 16,
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  f: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.line,
  },
  fLast: { borderBottomWidth: 0, paddingBottom: 0 },
  label: { width: 74, color: theme.colors.ink3, fontSize: 12.5, ...theme.font(700) },
  input: { flex: 1, padding: 0, margin: 0, color: theme.colors.ink, fontSize: 15, ...theme.font(700) },
  vf: { flex: 1, color: theme.colors.ink, fontSize: 15, ...theme.font(700) },
  muted: { color: theme.colors.ink3, fontSize: 13.5 },
  chRow: { flexDirection: 'row', alignItems: 'center' },
  ch: { color: theme.colors.ink, fontSize: 15, ...theme.font(800) },
  chSmall: { marginLeft: 'auto', color: theme.colors.ink3, fontSize: 11.5, ...theme.font(700) },
  stp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  stpLine: { borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  k0: { color: theme.colors.ink2, fontSize: 14, ...theme.font(700) },
  k: { color: theme.colors.ink2, fontSize: 14, marginTop: 6, ...theme.font(700) },
  ctl: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ctlBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctlB: { minWidth: 62, textAlign: 'center', color: theme.colors.ink, fontSize: 17, ...theme.font(800) },
  ctlSmall: { color: theme.colors.ink3, fontSize: 12, ...theme.font(700) },
  seg: { flexDirection: 'row', gap: 6, marginTop: 10 },
  segBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 13,
    backgroundColor: '#F2F6F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segOn: { backgroundColor: theme.colors.ink },
  segText: { color: theme.colors.ink2, fontSize: 12.5, lineHeight: 15, textAlign: 'center', ...theme.font(800) },
  segTextOn: { color: '#FFFFFF' },
  segSmall: { color: theme.colors.ink3, fontSize: 10.5, lineHeight: 13, ...theme.font(700) },
  segSmallOn: { color: '#9DB8CA' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F2F6F9',
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: theme.screenX,
  },
  gSmall: { color: theme.colors.ink3, fontSize: 11, letterSpacing: 0.7, ...theme.font(800) },
  goalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  gB: { color: theme.colors.ink, fontSize: 20, ...theme.font(800) },
  old: { color: theme.colors.ink3, fontSize: 12.5, textDecorationLine: 'line-through', ...theme.font(700) },
  diff: { fontSize: 12, ...theme.font(800) },
  btn: { width: 120 },
}));
