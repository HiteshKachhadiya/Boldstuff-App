// Day & sleep (mockup "sday", SCH-03): wake, first sip, home, sleep and sip gap as quick pickers.
// The strip shows sleep, the sip window and the at-home part at a glance. Saves as you change it.
import { fmtClock, lastSipMin, sipsTooFew, type Profile } from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Screen, type IconName } from '../../components';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { setReminderPrefs, useReminders } from '../../data/reminders';
import { BackBar } from './parts';

// the strip runs from 5 AM to 1 AM
const A = 300;
const B = 1500;
const X = (m: number) => Math.max(0, Math.min(100, (((m < A ? m + 1440 : m) - A) / (B - A)) * 100));

/** mockup fmtT: 7 AM, 7:30 AM */
const T = (m: number) => fmtClock(m).replace(':00', '');

type Key = 'wakeMin' | 'firstSipMin' | 'homeMin' | 'bedMin' | 'intervalMin';
const PICKS: {
  key: Key;
  title: string;
  icon: IconName;
  b: string;
  c: string;
  opts: number[];
  fmt?: (v: number) => string;
}[] = [
  { key: 'wakeMin', title: 'Wake up', icon: 'sun', b: '#FFF6E5', c: '#D97706', opts: [300, 360, 420, 480, 540] },
  { key: 'firstSipMin', title: 'First sip', icon: 'drop', b: '#E0F4FA', c: '#0A8FBF', opts: [420, 480, 540, 600] },
  { key: 'homeMin', title: 'Get home', icon: 'pin', b: '#F3EEFF', c: '#7C3AED', opts: [1020, 1080, 1140, 1200, 1260] },
  { key: 'bedMin', title: 'Sleep', icon: 'moon', b: '#EEEAFE', c: '#4C1D95', opts: [1260, 1320, 1380, 1440] },
  {
    key: 'intervalMin',
    title: 'Sip every',
    icon: 'clock',
    b: '#E3F6EA',
    c: '#12A150',
    opts: [30, 45, 60, 90, 120],
    fmt: (v) => (v < 120 ? `${v} min` : '2 hours'),
  },
];
const WEEKEND = [
  ['same', 'Same', 'as weekdays'],
  ['later', 'Later', '+2 hours'],
  ['off', 'Off', 'no reminders'],
] as const;

export function DaySleepScreen() {
  const p = useProfile();
  const { goalMl, sipMl, slots } = useGoal();
  const { prefs } = useReminders();
  const last = lastSipMin(p);

  return (
    <Screen>
      <BackBar title="Day & sleep" />

      <View style={styles.card}>
        <View style={styles.chRow}>
          <AppText style={styles.ch}>Your day</AppText>
          <AppText style={styles.chSmall}>reminders follow it</AppText>
        </View>
        <View style={styles.day} accessibilityLabel={`Awake from ${T(p.wakeMin)} to ${T(p.bedMin)}`}>
          <View style={styles.tr} />
          <View style={[styles.sl, styles.slL, { left: 0, width: `${X(p.wakeMin)}%` }]}>
            <Icon name="moon" size={12} color="#5B6BA8" />
          </View>
          <View
            style={[styles.on, { left: `${X(p.firstSipMin)}%`, width: `${Math.max(0, X(last) - X(p.firstSipMin))}%` }]}
          >
            <Gradient
              angle="horizontal"
              stops={[
                [0, '#22C4EE'],
                [1, '#0A8FBF'],
              ]}
            />
          </View>
          <View style={[styles.hm, { left: `${X(p.homeMin)}%`, width: `${Math.max(0, X(last) - X(p.homeMin))}%` }]}>
            {Array.from({ length: 14 }, (_, k) => (
              <View key={k} style={[styles.hatch, { left: k * 10 - 10 }]} />
            ))}
          </View>
          <View style={[styles.sl, styles.slR, { left: `${X(p.bedMin)}%`, right: 0 }]}>
            <Icon name="moon" size={12} color="#5B6BA8" />
          </View>
          <Label at={X(p.firstSipMin)} top text="First sip" />
          <Label at={X(last)} top text="Last sip" />
          <Label at={X(p.wakeMin)} text={T(p.wakeMin)} />
          <Label at={X(p.homeMin)} text="Home" />
          <Label at={X(p.bedMin)} text={T(p.bedMin)} />
        </View>
        <View style={[styles.note, styles.noteBlue]}>
          <Icon name="drop" size={16} color="#0A8FBF" />
          <AppText style={styles.noteText}>
            <AppText style={styles.bold}>{`${slots} sips of ${sipMl} ml`}</AppText>
            {`, every ${p.intervalMin} min from ${T(p.firstSipMin)} to ${T(last)}. The last one is at least an hour before bed.`}
          </AppText>
        </View>
      </View>

      <View style={[styles.card, styles.mt12]}>
        {PICKS.map((k, i) => (
          <View key={k.key} style={i ? styles.mt14 : null}>
            <View style={styles.q}>
              <View style={[styles.ti, { backgroundColor: k.b }]}>
                <Icon name={k.icon} size={16} color={k.c} />
              </View>
              <AppText style={styles.qB}>{k.title}</AppText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pk}>
              {k.opts.map((v) => {
                const on = p[k.key] === v;
                return (
                  <Pressable
                    key={v}
                    onPress={() => setProfile({ [k.key]: v } as Partial<Profile>)}
                    style={[styles.pkBtn, on && styles.pkOn]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${k.title}: ${k.fmt ? k.fmt(v) : T(v)}`}
                  >
                    <AppText style={[styles.pkText, on && styles.pkTextOn]}>{k.fmt ? k.fmt(v) : T(v)}</AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ))}
        {sipsTooFew(p, goalMl) ? (
          <View style={styles.note}>
            <Icon name="info" size={16} color="#D97706" />
            <AppText style={styles.noteText}>
              {`One sip is 250 ml at most, so ${slots} sips won't reach your goal. Choose a shorter gap between sips.`}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={[styles.card, styles.mt12]}>
        <AppText style={styles.ch}>Weekends</AppText>
        <View style={styles.seg}>
          {WEEKEND.map(([k, l, sm]) => {
            const on = prefs.weekend === k;
            return (
              <Pressable
                key={k}
                onPress={() => setReminderPrefs({ weekend: k })}
                style={[styles.segBtn, on && styles.segOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <AppText style={[styles.segText, on && styles.segTextOn]}>{l}</AppText>
                <AppText style={[styles.segSmall, on && styles.segSmallOn]}>{sm}</AppText>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={[styles.q, styles.mt14]}
          onPress={() => router.push('/reminders/settings')}
          accessibilityRole="button"
        >
          <View style={[styles.ti, { backgroundColor: '#FFF1DC' }]}>
            <Icon name="bell" size={16} color="#C77700" />
          </View>
          <AppText style={styles.qB}>Quiet hours & reminder types</AppText>
          <AppText style={styles.qGo}>Reminders ›</AppText>
        </Pressable>
      </View>
      <AppText style={styles.foot}>Changes apply from your next day, which starts when you wake up.</AppText>
    </Screen>
  );
}

function Label({ at, text, top }: { at: number; text: string; top?: boolean }) {
  return (
    <View style={[styles.lbWrap, { left: `${at}%`, top: top ? 0 : 46 }]} pointerEvents="none">
      <AppText style={top ? styles.tp : styles.lb}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  mt12: { marginTop: 12 },
  mt14: { marginTop: 14 },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 16,
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  chRow: { flexDirection: 'row', alignItems: 'center' },
  ch: { color: theme.colors.ink, fontSize: 15, ...theme.font(800) },
  chSmall: { marginLeft: 'auto', color: theme.colors.ink3, fontSize: 11.5, ...theme.font(700) },
  day: { height: 66, marginTop: 12, marginHorizontal: 14 },
  tr: { position: 'absolute', left: 0, right: 0, top: 18, height: 22, borderRadius: 99, backgroundColor: '#EEF3F7' },
  sl: {
    position: 'absolute',
    top: 18,
    height: 22,
    backgroundColor: '#DCE3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slL: { borderTopLeftRadius: 99, borderBottomLeftRadius: 99 },
  slR: { borderTopRightRadius: 99, borderBottomRightRadius: 99 },
  on: { position: 'absolute', top: 18, height: 22, overflow: 'hidden' },
  hm: { position: 'absolute', top: 18, height: 22, overflow: 'hidden' },
  hatch: {
    position: 'absolute',
    top: -6,
    width: 5,
    height: 34,
    backgroundColor: 'rgba(255,255,255,0.35)',
    transform: [{ rotate: '45deg' }],
  },
  lbWrap: { position: 'absolute', width: 80, marginLeft: -40, alignItems: 'center' },
  tp: { color: theme.colors.ink2, fontSize: 10.5, ...theme.font(800) },
  lb: { color: theme.colors.ink3, fontSize: 10.5, ...theme.font(800) },
  note: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
    marginTop: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#FFF6E8',
  },
  noteBlue: { backgroundColor: '#EAF6FB' },
  noteText: { flex: 1, color: theme.colors.ink2, fontSize: 12.5, lineHeight: 18, ...theme.font(500) },
  bold: { color: theme.colors.ink, ...theme.font(800) },
  q: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ti: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  qB: { flex: 1, color: theme.colors.ink, fontSize: 14, ...theme.font(800) },
  qGo: { color: theme.colors.accent, fontSize: 13, ...theme.font(800) },
  pk: { gap: 6, marginTop: 8, paddingBottom: 2 },
  pkBtn: { height: 38, paddingHorizontal: 13, borderRadius: 12, backgroundColor: '#F2F6F9', justifyContent: 'center' },
  pkOn: { backgroundColor: theme.colors.ink },
  pkText: { color: theme.colors.ink2, fontSize: 13, ...theme.font(800) },
  pkTextOn: { color: '#FFFFFF' },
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
  segText: { color: theme.colors.ink2, fontSize: 12.5, lineHeight: 15, ...theme.font(800) },
  segTextOn: { color: '#FFFFFF' },
  segSmall: { color: theme.colors.ink3, fontSize: 10.5, lineHeight: 13, ...theme.font(700) },
  segSmallOn: { color: '#9DB8CA' },
  foot: { color: theme.colors.ink3, fontSize: 12, textAlign: 'center', marginTop: 12, ...theme.font(600) },
}));
