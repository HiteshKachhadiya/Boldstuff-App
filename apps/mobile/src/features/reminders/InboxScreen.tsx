// Reminders inbox (mockup "rinbox", SRS 14.1): reminders already shown, newest first, each with why
// it was sent, so the rules can be checked. Only sent ones are listed in the real app.
import { fmtClock } from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Icon, Screen, TopBar } from '../../components';
import { useProfile } from '../../data/profile';
import { nextReminder, sentReminders, useReminders } from '../../data/reminders';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

export function InboxScreen() {
  const { prefs } = useReminders(); // re-render when reminders are planned again
  const p = useProfile();
  const sent = sentReminders().slice(0, 30);
  const next = nextReminder();
  const why = (kind: 'sip' | 'weekly') =>
    kind === 'weekly'
      ? 'Your week in one card, every Sunday at 7 PM.'
      : `A sip was due and you hadn't had one in the last ${p.intervalMin} minutes.`;

  return (
    <Screen>
      <TopBar title="Reminders" fallback="/me" />
      <View style={styles.row}>
        <AppText style={styles.sm}>Your recent reminders, and why each one was sent.</AppText>
        <Pressable
          style={styles.pill}
          onPress={() => router.push('/reminders/settings')}
          accessibilityRole="button"
          accessibilityLabel="Reminder settings"
          hitSlop={6}
        >
          <Icon name="edit" size={12} color="#0A9CC7" />
          <AppText style={styles.pillText}>Settings</AppText>
        </Pressable>
      </View>

      {sent.length ? (
        <View style={styles.list}>
          {sent.map((r, k) => (
            <View key={r.id} style={[styles.it, k < sent.length - 1 && styles.itLine]}>
              <View style={styles.tile}>
                <Icon name={r.kind === 'weekly' ? 'history' : 'drop'} size={18} color="#0A9CC7" />
              </View>
              <View style={styles.flex}>
                <AppText style={styles.t}>{r.title}</AppText>
                {r.body ? <AppText style={styles.b}>{r.body}</AppText> : null}
                <View style={styles.m}>
                  <View style={styles.st}>
                    <AppText style={styles.stText}>Sent</AppText>
                  </View>
                  <AppText style={styles.mText}>{when(r.at)}</AppText>
                </View>
                <AppText style={styles.why}>{why(r.kind)}</AppText>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <View style={[styles.tile, styles.tileBig]}>
            <Icon name="bell" size={20} color="#0A9CC7" />
          </View>
          <AppText style={styles.h3}>No reminders yet</AppText>
          <AppText style={[styles.sm, styles.center]}>
            {!prefs.enabled
              ? 'Reminders are off. Turn them on in Settings.'
              : next
                ? `Your next one comes ${when(next.at)} if you haven't sipped by then.`
                : `Reminders you get show here, with why each one was sent. Quiet from ${fmtClock(p.bedMin)}.`}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  center: { textAlign: 'center', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  sm: { flex: 1, color: theme.colors.ink2, fontSize: 14, lineHeight: 20, ...theme.font(500) },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.accentSoft,
  },
  pillText: { color: theme.colors.accent, fontSize: 12.5, ...theme.font(700) },
  list: {
    marginTop: 12,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  it: { flexDirection: 'row', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  itLine: { borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBig: { alignSelf: 'center' },
  t: { color: theme.colors.ink, fontSize: 14, lineHeight: 19, ...theme.font(800) },
  b: { color: theme.colors.ink2, fontSize: 13, lineHeight: 18, marginTop: 2, ...theme.font(500) },
  m: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  st: { height: 20, paddingHorizontal: 8, borderRadius: 99, backgroundColor: '#E3F6EA', justifyContent: 'center' },
  stText: { color: '#0F7A3D', fontSize: 11, ...theme.font(800) },
  mText: { color: theme.colors.ink3, fontSize: 11.5, ...theme.font(700) },
  why: { color: theme.colors.ink3, fontSize: 12, lineHeight: 17, marginTop: 2, ...theme.font(500) },
  empty: {
    marginTop: 16,
    paddingVertical: 28,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  h3: { color: theme.colors.ink, fontSize: 17, marginTop: 12, ...theme.font(800) },
}));
