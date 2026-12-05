// Before you start: the consent step the DPDP Act 2023 needs. Not in the final mockup, so it uses
// the mockup's pieces (list rows, ticks, note). 18+ and the Terms/Privacy are required; WhatsApp
// offers are optional and off by default.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { font } from '../../theme/fonts';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Icon, Screen, TopBar } from '../../components';
import { acceptConsent, useAuth } from '../../data/auth';

const KEEP = [
  'We collect your mobile number, age, weight, activity, city and your sips.',
  'We use them to set your goal and send reminders.',
  'Your data is not sold to anyone.',
  'You can delete your account and data any time in Me → Privacy & data.',
];

function Tick({ on, title, sub, onPress }: { on: boolean; title: string; sub?: string; onPress: () => void }) {
  const { theme } = useUnistyles();
  return (
    <Pressable
      onPress={onPress}
      style={styles.row}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={title}
    >
      <View style={[styles.box, on ? styles.boxOn : null]}>
        {on ? <Icon name="check" size={16} color="#fff" stroke={3} /> : null}
      </View>
      <View style={styles.flex}>
        <AppText style={styles.t}>{title}</AppText>
        {sub ? <AppText style={[styles.s, { color: theme.colors.ink3 }]}>{sub}</AppText> : null}
      </View>
    </Pressable>
  );
}

export function ConsentScreen() {
  const auth = useAuth();
  const [adult, setAdult] = useState(!!auth.consentAt);
  const [terms, setTerms] = useState(!!auth.consentAt);
  const [wa, setWa] = useState(auth.whatsappOffers);

  return (
    <Screen>
      <TopBar />
      <AppText variant="h1" style={styles.mt8}>
        {'Before you '}
        <AppText variant="h1" style={styles.grad}>
          start
        </AppText>
      </AppText>
      <AppText variant="lead" style={styles.mt8}>
        Two quick ticks, then we set your daily goal.
      </AppText>

      <View style={styles.card}>
        <Tick on={adult} onPress={() => setAdult(!adult)} title="I am 18 or older" />
        <View style={styles.sep} />
        <Tick
          on={terms}
          onPress={() => setTerms(!terms)}
          title="I agree to the Terms of use and Privacy policy"
          sub="Required to use the app"
        />
        <View style={styles.sep} />
        <Tick
          on={wa}
          onPress={() => setWa(!wa)}
          title="Send me offers on WhatsApp"
          sub="Optional. Turn it off any time in Me."
        />
      </View>

      <View style={styles.keep}>
        <View style={styles.keepHd}>
          <Icon name="shield" size={18} color="#11713B" />
          <AppText style={styles.keepT}>Your data, in short</AppText>
        </View>
        {KEEP.map((k) => (
          <View key={k} style={styles.li}>
            <View style={styles.dot} />
            <AppText style={styles.liT}>{k}</AppText>
          </View>
        ))}
      </View>

      <View style={styles.mt20}>
        <Button
          title="Continue"
          disabled={!adult || !terms}
          onPress={() => {
            acceptConsent(wa);
            router.push('/setup/about');
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  grad: { color: '#12A8D6' },
  mt8: { marginTop: 8 },
  mt20: { marginTop: 20 },
  card: {
    marginTop: 20,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  sep: { height: 1, backgroundColor: theme.colors.line },
  box: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: theme.colors.accent, borderColor: theme.colors.accent },
  t: { fontSize: 15, ...font(700), color: theme.colors.ink, lineHeight: 20 },
  s: { fontSize: 12.5, marginTop: 2 },
  keep: { marginTop: 14, padding: 16, borderRadius: 18, backgroundColor: theme.colors.goodSoft },
  keepHd: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  keepT: { fontSize: 14, ...font(800), color: '#11713B' },
  li: { flexDirection: 'row', gap: 10, marginTop: 6 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#11713B', marginTop: 8 },
  liT: { flex: 1, fontSize: 13.5, lineHeight: 19, color: theme.colors.ink2 },
}));
