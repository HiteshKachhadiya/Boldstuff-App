// Bottle found (mockup "found"): the genuine seal, model and specs, then "Make it yours", which
// opens the number and code sheet on its own after a moment.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { font } from '../../theme/fonts';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Pill, Screen, TopBar } from '../../components';
import { claimBottle } from '../../data/auth';
import { Steps } from '../setup/parts';
import { BOTTLES, modelName, TEST_BOTTLE } from './bottles';
import { ClaimSheet } from './ClaimSheet';

export function FoundScreen() {
  const model = TEST_BOTTLE; // the tapped tag says which model, once NFC is read
  const b = BOTTLES[model];
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar title="Bottle found" fallback="/welcome" />
        <Steps step={1} of={3} />
        <View style={styles.podium}>
          <Image source={b.image} style={{ height: 220, width: 220 * b.aspect }} resizeMode="contain" />
          <View style={styles.mt16}>
            <Pill label="Genuine Boldstuff" tone="good" icon="shield" />
          </View>
          <AppText variant="h2" align="center" style={styles.mt8}>
            {modelName(model)}
          </AppText>
        </View>
        <View style={styles.specs}>
          {[
            [b.capacity, 'Capacity'],
            [b.colour, 'Colour'],
            ['Test', 'Serial'],
          ].map(([v, k]) => (
            <View key={k} style={styles.spec}>
              <AppText style={styles.specV}>{v}</AppText>
              <AppText style={styles.specK}>{k}</AppText>
            </View>
          ))}
        </View>
        <AppText variant="h2" style={styles.mt24}>
          {'Make it '}
          <AppText variant="h2" style={styles.grad}>
            yours
          </AppText>
        </AppText>
        <AppText variant="lead" style={styles.mt8}>
          {'One quick code to your phone and this bottle is yours. '}
          <AppText variant="lead" weight={800} color="ink">
            Every sip counts
          </AppText>
          {' from here on.'}
        </AppText>
        <View style={styles.mt20}>
          <Button title="Continue" onPress={() => setOpen(true)} />
        </View>
      </Screen>
      <ClaimSheet
        open={open}
        bottle={model}
        onClose={() => setOpen(false)}
        onSignedIn={() => {
          claimBottle(model);
          setOpen(false);
          router.replace('/tap/claimed');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  podium: {
    marginTop: 18,
    alignItems: 'center',
    paddingTop: 26,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderRadius: 26,
    backgroundColor: '#F1FBFE',
    overflow: 'hidden',
  },
  specs: { flexDirection: 'row', gap: 8, marginTop: 12 },
  spec: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  specV: { fontSize: 15, ...font(800), color: theme.colors.ink },
  specK: { fontSize: 11, ...font(600), color: theme.colors.ink3 },
  grad: { color: '#12A8D6' },
  mt8: { marginTop: 8 },
  mt16: { marginTop: 16 },
  mt20: { marginTop: 20 },
  mt24: { marginTop: 24 },
}));
