// About you (mockup "about", business rules R-38): asked once after sign-in. Used only to set the
// daily goal, which updates live at the bottom.
import { AGE_RANGE, fmtMl, WEIGHT_RANGE, type Activity, type Condition, type Gender, type Profile } from '@hc/shared';
import { router } from 'expo-router';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Card, Input, Note, Screen, SectionLabel, Segmented } from '../../components';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { useConfig } from '../../data/config';
import { Chips, Stepper } from './Fields';

const CONDITIONS: Condition[] = ['Pregnancy', 'Breastfeeding', 'Kidney or heart condition', 'Other'];
const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.max(lo, Math.min(hi, v));

export function AboutScreen() {
  const p = useProfile();
  const { goalMl } = useGoal();

  return (
    <Screen title="A bit about you" subtitle="A few quick taps. Used only to set your daily water goal.">
      <AboutFields p={p} set={setProfile} />

      <Card style={styles.goal}>
        <View style={styles.goalRow}>
          <View style={styles.flex}>
            <AppText variant="small" color="ink2">
              Your goal
            </AppText>
            <AppText variant="h2">{fmtMl(goalMl)} ml</AppText>
          </View>
          <View style={styles.btn}>
            <Button title="Continue" size="small" onPress={() => router.push('/setup/day')} />
          </View>
        </View>
      </Card>
    </Screen>
  );
}

/** The About you fields, used by setup (saves as you go) and by Profile (saves on Save). */
export function AboutFields({ p, set }: { p: Profile; set: (patch: Partial<Profile>) => void }) {
  const { settings } = useConfig();
  const plus = (k: 'goal.activityModerateMl' | 'goal.activityHighMl') => `+${String(settings[k])} ml`;

  const toggleCondition = (c: Condition | 'None') => {
    if (c === 'None') return set({ conditions: [] });
    const has = p.conditions.includes(c);
    let next = has ? p.conditions.filter((x) => x !== c) : [...p.conditions, c];
    // pregnancy and breastfeeding don't go together in the goal: keep the one just picked
    if (!has && c === 'Pregnancy') next = next.filter((x) => x !== 'Breastfeeding');
    if (!has && c === 'Breastfeeding') next = next.filter((x) => x !== 'Pregnancy');
    set({ conditions: next });
  };

  return (
    <>
      <Card>
        <Input
          label="Your first name"
          value={p.name}
          onChangeText={(name) => set({ name })}
          placeholder="e.g. Aarav"
          autoCapitalize="words"
          maxLength={40}
        />
      </Card>

      <SectionLabel>You</SectionLabel>
      <Card>
        <Stepper
          label="Age"
          value={String(p.age)}
          unit="years"
          onMinus={() => set({ age: clamp(p.age - 1, AGE_RANGE) })}
          onPlus={() => set({ age: clamp(p.age + 1, AGE_RANGE) })}
          minusLabel="Younger"
          plusLabel="Older"
        />
        <Stepper
          label="Weight"
          value={String(p.weightKg)}
          unit="kg"
          onMinus={() => set({ weightKg: clamp(p.weightKg - 1, WEIGHT_RANGE) })}
          onPlus={() => set({ weightKg: clamp(p.weightKg + 1, WEIGHT_RANGE) })}
          minusLabel="Lighter"
          plusLabel="Heavier"
        />
        <AppText variant="label" style={styles.fieldLabel}>
          Gender
        </AppText>
        <Chips<Gender>
          options={[
            { value: 'Female', label: 'Female' },
            { value: 'Male', label: 'Male' },
          ]}
          isOn={(g) => p.gender === g}
          onPress={(g) => set({ gender: p.gender === g ? null : g })}
        />
      </Card>

      <SectionLabel>How active are you?</SectionLabel>
      <Segmented<Activity>
        options={[
          { value: 'low', label: 'Mostly sitting', hint: 'Base goal' },
          { value: 'moderate', label: 'Somewhat active', hint: plus('goal.activityModerateMl') },
          { value: 'high', label: 'Very active', hint: plus('goal.activityHighMl') },
        ]}
        value={p.activity}
        onChange={(activity) => set({ activity })}
      />

      <SectionLabel>Health</SectionLabel>
      <Card>
        <AppText variant="small" color="ink2" style={styles.mb8}>
          Anything that changes how much you should drink? Pick all that apply.
        </AppText>
        <Chips<Condition | 'None'>
          options={[{ value: 'None', label: 'None' }, ...CONDITIONS.map((c) => ({ value: c, label: c }))]}
          isOn={(c) => (c === 'None' ? p.conditions.length === 0 : p.conditions.includes(c))}
          onPress={toggleCondition}
        />
        {p.conditions.some((c) => c === 'Kidney or heart condition' || c === 'Other') ? (
          <View style={styles.mt12}>
            <Note tone="warn" icon="info">
              Please check your daily amount with your doctor. This app gives general wellness guidance, not medical
              advice.
            </Note>
          </View>
        ) : null}
      </Card>

      <SectionLabel>City</SectionLabel>
      <Input
        value={p.city}
        onChangeText={(city) => set({ city })}
        placeholder="For hot-day goals, e.g. Ahmedabad"
        autoCapitalize="words"
        maxLength={60}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fieldLabel: { marginTop: 10, marginBottom: 8 },
  mb8: { marginBottom: 8 },
  mt12: { marginTop: 12 },
  goal: { marginTop: 20 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  btn: { width: 140 },
});
