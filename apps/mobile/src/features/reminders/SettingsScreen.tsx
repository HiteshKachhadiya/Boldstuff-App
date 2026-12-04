// Reminder settings (mockup "rsettings"): on or off, your day, when reminders come (2 times for
// Free, every sip slot for Premium), which kinds, weekends and quiet hours, and the calm rules.
import { FREE_REMINDER_TIMES, fmtClock, lastSipMin, sipSlots, type WeekendMode } from '@hc/shared';
import notifee from '@notifee/react-native';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  AppText,
  Button,
  Card,
  Icon,
  ListGroup,
  ListItem,
  Note,
  Pill,
  Screen,
  SectionLabel,
  Switch,
  useGate,
} from '../../components';
import { useProfile } from '../../data/profile';
import {
  checkPermission,
  nextReminder,
  reschedule,
  sendTestReminder,
  setReminderPrefs,
  useReminders,
} from '../../data/reminders';
import { BackBar } from '../me/parts';
import { Chips, Stepper } from '../setup/Fields';

const WEEKEND: { value: WeekendMode; label: string; hint: string }[] = [
  { value: 'same', label: 'Same', hint: 'as weekdays' },
  { value: 'later', label: 'Later', hint: '+2 hours' },
  { value: 'off', label: 'Off', hint: 'no reminders' },
];

export function ReminderSettingsScreen() {
  const p = useProfile();
  const { prefs, permitted } = useReminders();
  const more = useGate('extraReminders');
  useEffect(() => {
    void checkPermission();
  }, []);
  const on = prefs.enabled && permitted !== false;
  const next = nextReminder();
  const shiftFree = (k: 0 | 1, by: number) => {
    const t: [number, number] = [...prefs.freeTimes];
    t[k] = Math.max(p.wakeMin, Math.min(p.bedMin - 30, t[k] + by));
    setReminderPrefs({ freeTimes: t });
  };

  return (
    <Screen>
      <BackBar title="Reminder settings" />

      <Card style={styles.status}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="h3" weight={800}>
              {on ? 'Reminders are on' : 'Reminders are off'}
            </AppText>
            <AppText variant="small" color="ink3">
              {on
                ? next
                  ? `Next: ${new Date(next.at).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`
                  : 'Nothing due right now'
                : permitted === false && prefs.enabled
                  ? 'Notifications are blocked in your phone settings'
                  : 'Turn them on to get a nudge when a sip is due'}
            </AppText>
          </View>
          <Switch
            value={on}
            accessibilityLabel="Reminders"
            onChange={(v) => {
              if (!v) setReminderPrefs({ enabled: false });
              else if (permitted === false && prefs.enabled) void notifee.openNotificationSettings();
              else router.push('/reminders/permission');
            }}
          />
        </View>
      </Card>

      <Card style={styles.day}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="label" weight={800}>
              Your day
            </AppText>
            <AppText variant="body" weight={800} style={styles.mt4}>
              {`Every ${p.intervalMin} min · ${fmtClock(p.firstSipMin)} to ${fmtClock(lastSipMin(p))}`}
            </AppText>
            <AppText variant="small" color="ink3" style={styles.mt4}>
              {`Wake ${fmtClock(p.wakeMin)} · Home ${fmtClock(p.homeMin)} · Bed ${fmtClock(p.bedMin)} · ${sipSlots(p)} slots`}
            </AppText>
          </View>
          <Pressable onPress={() => router.push('/me/day')} accessibilityRole="button" style={styles.edit} hitSlop={6}>
            <Icon name="edit" size={12} color="#0A86B3" />
            <AppText style={styles.editText}>Edit</AppText>
          </Pressable>
        </View>
      </Card>

      <SectionLabel>When reminders come</SectionLabel>
      {more.unlocked ? (
        <Note icon="info">
          At each sip in your day, only when you&apos;re behind by then. On pace or just sipped? No reminder.
        </Note>
      ) : (
        <>
          <Card>
            {prefs.freeTimes.map((t, k) => (
              <Stepper
                key={k}
                label={`Reminder ${k + 1}`}
                value={fmtClock(t)}
                onMinus={() => shiftFree(k as 0 | 1, -30)}
                onPlus={() => shiftFree(k as 0 | 1, 30)}
                minusLabel={`Reminder ${k + 1} 30 minutes earlier`}
                plusLabel={`Reminder ${k + 1} 30 minutes later`}
              />
            ))}
          </Card>
          <Pressable style={styles.upsell} onPress={() => more.run(() => undefined)} accessibilityRole="button">
            <Pill label="Premium" tone="prem" />
            <AppText variant="small" color="ink2" style={styles.flex}>
              {`Free has ${FREE_REMINDER_TIMES} a day. Premium reminds you at every sip, only when you're behind.`}
            </AppText>
          </Pressable>
        </>
      )}

      <SectionLabel>Reminder types</SectionLabel>
      <ListGroup>
        <ListItem
          title="Sip reminders"
          subtitle="When a sip is due and you haven't had one"
          right={
            <Switch
              value={prefs.sip}
              onChange={(v) => setReminderPrefs({ sip: v })}
              accessibilityLabel="Sip reminders"
            />
          }
        />
        <ListItem
          title="Weekly summary"
          subtitle="Sunday 7 PM, one card about your week"
          right={
            <Switch
              value={prefs.weekly}
              onChange={(v) => setReminderPrefs({ weekly: v })}
              accessibilityLabel="Weekly summary"
            />
          }
        />
        <ListItem title="Hot day" subtitle="Coming later: mornings when your city is very hot" />
      </ListGroup>

      <SectionLabel>Weekends</SectionLabel>
      <Chips<WeekendMode>
        options={WEEKEND}
        isOn={(v) => prefs.weekend === v}
        onPress={(v) => setReminderPrefs({ weekend: v })}
      />

      <SectionLabel>Quiet hours</SectionLabel>
      <ListGroup>
        <ListItem
          title="Night"
          subtitle={`${fmtClock(p.bedMin)} to ${fmtClock(p.wakeMin)}, from your bedtime and wake-up`}
        />
      </ListGroup>

      <Card style={styles.rules}>
        <AppText variant="body" weight={800}>
          How we keep reminders calm
        </AppText>
        {[
          `No reminder if you sipped in the last ${p.intervalMin} minutes.`,
          'None once you reach your goal for the day.',
          'Never at night.',
          'A "+1 sip" button on every sip reminder, and no snooze.',
        ].map((r) => (
          <AppText key={r} variant="small" color="ink2">
            {`•  ${r}`}
          </AppText>
        ))}
      </Card>

      {on ? (
        <View style={styles.test}>
          <Button title="Send a test reminder" variant="secondary" onPress={() => void sendTestReminder()} />
          <AppText variant="small" color="ink3" align="center">
            Samsung, Xiaomi and some other phones can delay reminders to save battery. If they come late, set Hydration
            Care&apos;s battery use to Unrestricted.
          </AppText>
          <Button
            title="Battery settings"
            variant="ghost"
            onPress={() => void notifee.openBatteryOptimizationSettings()}
          />
        </View>
      ) : null}
      {__DEV__ || process.env.EXPO_PUBLIC_DEV_TOOLS === '1' ? (
        <Button title="Dev: plan again now" variant="ghost" onPress={() => void reschedule()} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  status: { marginTop: 2 },
  day: { marginTop: 20 },
  mt4: { marginTop: 4 },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 99,
    backgroundColor: '#E6F6FC',
  },
  editText: { color: '#0A86B3', fontSize: 12.5, ...theme.font(800) },
  upsell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    padding: 12,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface2,
  },
  rules: { marginTop: 20, gap: 6 },
  test: { marginTop: 20, gap: 8 },
}));
