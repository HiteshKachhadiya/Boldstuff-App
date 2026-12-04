// Your day (mockup "day", R-38): wake, first sip, home, bed and how often to sip. From these we
// plan the sips and suggest a sip size; the goal card updates live.
import { fmtClock, fmtMl, INTERVALS, lastSipMin, sipsTooFew, suggestedSip, type Profile } from '@hc/shared';
import { router } from 'expo-router';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Card, Note, Screen, SectionLabel } from '../../components';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { Chips, Stepper } from './Fields';

const TIMES: { key: 'wakeMin' | 'firstSipMin' | 'homeMin' | 'bedMin'; label: string }[] = [
  { key: 'wakeMin', label: 'Wake up' },
  { key: 'firstSipMin', label: 'First sip' },
  { key: 'homeMin', label: 'Get home' },
  { key: 'bedMin', label: 'Sleep' },
];
const wrap = (m: number) => ((m % 1440) + 1440) % 1440;
const intervalLabel = (m: number) =>
  m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m / 60} hr`;

export function DayScreen() {
  const p = useProfile();
  const { goalMl, sipMl, slots } = useGoal();

  return (
    <Screen title="Roughly, how does your day go?" subtitle="Ballpark is fine. You can change it any time.">
      <DayFields p={p} set={setProfile} autoSipMl={suggestedSip(goalMl, slots)} />

      <Card style={styles.goal}>
        <AppText variant="label">Your daily goal</AppText>
        <AppText variant="hero">{fmtMl(goalMl)} ml</AppText>
        <AppText variant="body" color="ink2">
          {`${slots} sips of ${sipMl} ml, from ${fmtClock(p.firstSipMin)} to ${fmtClock(lastSipMin(p))}. The last one is at least an hour before bed.`}
        </AppText>
      </Card>
      {sipsTooFew(p, goalMl) ? (
        <View style={styles.mt12}>
          <Note tone="warn" icon="info">
            {`One sip is 250 ml at most, so ${slots} sips won't reach this goal. Choose a shorter gap between sips.`}
          </Note>
        </View>
      ) : null}
      {p.conditions.length ? (
        <View style={styles.mt12}>
          <Note tone="warn" icon="info">
            You listed a health condition. Please confirm this amount with your doctor.
          </Note>
        </View>
      ) : null}

      <View style={styles.mt20}>
        <Button title="Looks good" onPress={() => router.push('/setup/how-tapping-works')} />
      </View>
    </Screen>
  );
}

/** Times, sip gap and sip size: used by setup and by Day & sleep. */
export function DayFields({
  p,
  set,
  autoSipMl,
}: {
  p: Profile;
  set: (patch: Partial<Profile>) => void;
  /** the sip size we'd suggest for this goal and plan */
  autoSipMl: number;
}) {
  const shift = (key: (typeof TIMES)[number]['key'], d: number) => set({ [key]: wrap(p[key] + d) } as Partial<Profile>);
  return (
    <>
      <Card>
        {TIMES.map((t) => (
          <Stepper
            key={t.key}
            label={t.label}
            value={fmtClock(p[t.key])}
            onMinus={() => shift(t.key, -15)}
            onPlus={() => shift(t.key, 15)}
            minusLabel={`${t.label} 15 minutes earlier`}
            plusLabel={`${t.label} 15 minutes later`}
          />
        ))}
      </Card>

      <SectionLabel>How often do you want to sip?</SectionLabel>
      <Chips<number>
        options={INTERVALS.map((m) => ({ value: m, label: intervalLabel(m) }))}
        isOn={(m) => p.intervalMin === m}
        onPress={(intervalMin) => set({ intervalMin })}
      />

      <SectionLabel>How much is one sip?</SectionLabel>
      <Chips<number>
        options={[
          { value: 0, label: `${autoSipMl} ml`, hint: 'Suggested' },
          { value: 150, label: '150 ml', hint: 'Small' },
          { value: 200, label: '200 ml', hint: 'Medium' },
          { value: 250, label: '250 ml', hint: 'Large' },
        ]}
        isOn={(v) => (v === 0 ? p.sipMl === null : p.sipMl === v)}
        onPress={(v) => set({ sipMl: v === 0 ? null : v })}
      />
      <AppText variant="small" color="ink3" style={styles.mt6}>
        Each bottle tap adds this much.
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  mt6: { marginTop: 6, marginLeft: 4 },
  mt12: { marginTop: 12 },
  mt20: { marginTop: 20 },
  goal: { marginTop: 20, gap: 4 },
});
