// Day & sleep (mockup "sday", SCH-03): wake, first sip, home, sleep and sip gap. The strip shows
// sleep, the sip window and the at-home part at a glance. Saves as you change it.
import { fmtClock, lastSipMin, sipsTooFew, suggestedSip } from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Card, Icon, Note, Screen } from '../../components';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { DayFields } from '../setup/DayScreen';
import { BackBar } from './parts';

// the strip runs from 5 AM to 1 AM
const A = 300;
const B = 1500;
const X = (m: number) => Math.max(0, Math.min(100, (((m < A ? m + 1440 : m) - A) / (B - A)) * 100));

export function DaySleepScreen() {
  const { theme } = useUnistyles();
  const p = useProfile();
  const { goalMl, sipMl, slots } = useGoal();
  const last = lastSipMin(p);

  return (
    <Screen>
      <BackBar title="Day & sleep" />

      <Card>
        <AppText variant="label" weight={800}>
          Your day · reminders follow it
        </AppText>
        <View style={styles.strip} accessibilityLabel={`Awake from ${fmtClock(p.wakeMin)} to ${fmtClock(p.bedMin)}`}>
          <View style={[styles.sleep, { left: 0, width: `${X(p.wakeMin)}%` }]} />
          <View
            style={[styles.on, { left: `${X(p.firstSipMin)}%`, width: `${Math.max(0, X(last) - X(p.firstSipMin))}%` }]}
          />
          <View style={[styles.home, { left: `${X(p.homeMin)}%`, width: `${Math.max(0, X(last) - X(p.homeMin))}%` }]} />
          <View style={[styles.sleep, { left: `${X(p.bedMin)}%`, right: 0 }]} />
        </View>
        <View style={styles.labels}>
          <AppText variant="small" color="ink3">
            {fmtClock(p.wakeMin)}
          </AppText>
          <AppText variant="small" color="ink3">
            Home {fmtClock(p.homeMin)}
          </AppText>
          <AppText variant="small" color="ink3">
            {fmtClock(p.bedMin)}
          </AppText>
        </View>
        <View style={styles.legend}>
          <Key color={theme.colors.accent} label="Sips" />
          <Key color="#7C3AED" label="At home" />
          <Key color="#C9D5E0" label="Sleep" />
        </View>
        <View style={styles.mt12}>
          <Note icon="drop">
            {`${slots} sips of ${sipMl} ml, every ${p.intervalMin} min from ${fmtClock(p.firstSipMin)} to ${fmtClock(last)}. The last one is at least an hour before bed.`}
          </Note>
        </View>
      </Card>

      <View style={styles.mt12}>
        <DayFields p={p} set={setProfile} autoSipMl={suggestedSip(goalMl, slots)} />
      </View>

      {sipsTooFew(p, goalMl) ? (
        <View style={styles.mt12}>
          <Note tone="warn" icon="info">
            {`One sip is 250 ml at most, so ${slots} sips won't reach your goal. Choose a shorter gap between sips.`}
          </Note>
        </View>
      ) : null}

      <Pressable style={styles.link} onPress={() => router.push('/reminders/settings')} accessibilityRole="button">
        <Icon name="bell" size={16} color={theme.colors.warn} />
        <AppText variant="body" weight={800} style={styles.flex}>
          Quiet hours, weekends & reminder types
        </AppText>
        <Icon name="chevron" size={16} color={theme.colors.ink3} />
      </Pressable>

      <AppText variant="small" color="ink3" align="center" style={styles.mt12}>
        Changes apply from your next day, which starts when you wake up.
      </AppText>
    </Screen>
  );
}

function Key({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.key}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <AppText variant="small" color="ink2">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  strip: {
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.colors.surface2,
    overflow: 'hidden',
    marginTop: 12,
  },
  sleep: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#C9D5E0' },
  on: { position: 'absolute', top: 3, bottom: 3, borderRadius: 6, backgroundColor: theme.colors.accent },
  home: { position: 'absolute', top: 3, bottom: 3, borderRadius: 6, backgroundColor: '#7C3AED', opacity: 0.55 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  legend: { flexDirection: 'row', gap: 14, marginTop: 8 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  mt12: { marginTop: 12 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    padding: 14,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
}));
