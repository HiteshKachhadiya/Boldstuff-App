// Stay on track (mockup "rperm"): one reason, a preview of a real reminder, then the phone's own
// permission prompt. "Not now" asks again at most once a week, never as a pop-up nag.
import { fmtClock } from '@hc/shared';
import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, ListGroup, ListItem, Screen, Tile, TopBar } from '../../components';
import { allowReminders, setReminderPrefs } from '../../data/reminders';
import { useGoal, useProfile } from '../../data/profile';

export function PermissionScreen() {
  const insets = useSafeAreaInsets();
  const p = useProfile();
  const { sipMl } = useGoal();
  const done = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar />
        <View style={styles.hero}>
          <Gradient
            stops={[
              [0, '#DDF4FB'],
              [0.7, 'rgba(255,255,255,0.6)'],
              [1, 'rgba(255,255,255,0)'],
            ]}
          />
          <View style={styles.pv}>
            <View style={styles.app}>
              <View style={styles.appIcon}>
                <Icon name="drop" size={11} color="#FFFFFF" />
              </View>
              <AppText style={styles.appText}>Hydration Care · now</AppText>
            </View>
            <AppText style={styles.pvB}>Sip time!</AppText>
            <AppText style={styles.pvP}>{`${sipMl} ml keeps you on track.`}</AppText>
            <View style={styles.nact}>
              <View style={[styles.act, styles.actPr]}>
                <AppText style={[styles.actText, styles.actTextPr]}>{`+1 sip · ${sipMl} ml`}</AppText>
              </View>
              <View style={styles.act}>
                <AppText style={styles.actText}>Open</AppText>
              </View>
            </View>
          </View>
        </View>

        <AppText variant="h1" style={styles.title}>
          {'Stay on '}
          <AppText variant="h1" style={styles.grad}>
            track
          </AppText>
        </AppText>
        <AppText variant="lead" color="ink2" style={styles.lead}>
          We&apos;ll remind you only when a sip is due. Never at night.
        </AppText>

        <View style={styles.list}>
          <ListGroup>
            <ListItem
              left={<Tile icon="clock" />}
              title="Only when a sip is due"
              subtitle="No reminder if you just had one"
            />
            <ListItem
              left={<Tile icon="bell" />}
              title={`Quiet from ${fmtClock(p.bedMin)} to ${fmtClock(p.wakeMin)}`}
              subtitle="From your bedtime and wake-up"
            />
            <ListItem
              left={<Tile icon="drop" />}
              title="Log from the reminder"
              subtitle='Tap "+1 sip" without opening the app'
            />
          </ListGroup>
        </View>
        <View style={{ height: 150 + insets.bottom }} />
      </Screen>

      <View style={[styles.buttons, { paddingBottom: 16 + insets.bottom }]}>
        <Button
          title="Allow reminders"
          onPress={async () => {
            await allowReminders();
            done();
          }}
        />
        <Button
          title="Not now"
          variant="ghost"
          onPress={() => {
            setReminderPrefs({ askedAt: new Date().toISOString() });
            done();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  hero: { borderRadius: 28, paddingVertical: 26, paddingHorizontal: 16, overflow: 'hidden' },
  pv: {
    backgroundColor: 'rgba(250,250,252,0.97)',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    boxShadow: '0px 18px 36px -16px rgba(11,37,64,0.45)',
  },
  app: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  appIcon: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: '#0A9CC7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appText: { color: '#666666', fontSize: 12, ...theme.font(600) },
  pvB: { color: '#111111', fontSize: 14.5, marginTop: 4, ...theme.font(700) },
  pvP: { color: '#333333', fontSize: 13.5, ...theme.font(500) },
  nact: { flexDirection: 'row', gap: 8, marginTop: 10 },
  act: {
    flex: 1,
    height: 34,
    borderRadius: 12,
    backgroundColor: 'rgba(11,37,64,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actPr: { backgroundColor: '#0A9CC7' },
  actText: { color: '#111111', fontSize: 13, ...theme.font(700) },
  actTextPr: { color: '#FFFFFF' },
  title: { marginTop: 20, textAlign: 'center' },
  grad: { color: '#12A8D6' },
  lead: { marginTop: 8, textAlign: 'center' },
  list: { marginTop: 16 },
  buttons: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: 8,
    paddingTop: 12,
    paddingHorizontal: theme.screenX,
    backgroundColor: theme.colors.bg,
  },
}));
