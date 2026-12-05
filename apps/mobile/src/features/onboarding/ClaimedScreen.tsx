// It's yours (mockup "claimed"): the bottle, free Premium months from admin, how tapping works in
// 3 steps, and your name. The name shows in the title as you type.
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font } from '../../theme/fonts';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, ListGroup, ListItem, Screen, Tile, type IconName } from '../../components';
import { useAuth } from '../../data/auth';
import { useSetting } from '../../data/config';
import { setProfile, useProfile } from '../../data/profile';
import { BOTTLES, modelName, TEST_BOTTLE, type BottleModel } from './bottles';

const FLOW: [IconName, [number, string][], string, string][] = [
  [
    'nfc',
    [
      [0, '#22C7EE'],
      [1, '#0A86B3'],
    ],
    'Drink, then tap',
    'Each tap logs one sip',
  ],
  [
    'bell',
    [
      [0, '#FBBF24'],
      [1, '#D97706'],
    ],
    'Gentle nudges',
    'When a sip is due',
  ],
  [
    'star',
    [
      [0, '#A78BFA'],
      [1, '#6D28D9'],
    ],
    'Earn points',
    'For Premium & coupons',
  ],
];

export function ClaimedScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();
  const auth = useAuth();
  const p = useProfile();
  const months = Number(useSetting('premium.freeMonthsPerBottle'));
  const model = (auth.bottle?.model as BottleModel | undefined) ?? TEST_BOTTLE;
  const b = BOTTLES[model] ?? BOTTLES[TEST_BOTTLE];
  const [name, setName] = useState(p.name);
  const first = name.trim().split(/\s+/)[0] ?? '';
  const shown = first ? first.charAt(0).toUpperCase() + first.slice(1) : '';

  return (
    <Screen>
      <View style={{ height: insets.top + 10 }} />
      <View style={styles.hero}>
        <Image source={b.image} style={{ height: 150, width: 150 * b.aspect }} resizeMode="contain" />
      </View>
      <AppText variant="h1" align="center" style={styles.mt8}>
        {"It's "}
        <AppText variant="h1" style={shown ? null : styles.grad}>
          yours
        </AppText>
        {shown ? ', ' : ''}
        {shown ? (
          <AppText variant="h1" style={styles.grad}>
            {shown}
          </AppText>
        ) : null}
        !
      </AppText>
      <AppText variant="small" align="center" style={styles.mt4}>
        {modelName(model)}
      </AppText>

      <View style={styles.mt16}>
        <ListGroup>
          <ListItem
            left={<Tile icon="star" tone="prem" />}
            title={`+${months} month${months === 1 ? '' : 's'} Premium`}
            subtitle="A welcome gift with your bottle."
          />
        </ListGroup>
      </View>

      <View style={styles.flow}>
        <View style={styles.flowHd}>
          <AppText style={styles.flowHdB}>HOW IT WORKS</AppText>
          <AppText style={styles.flowHdS}>3 simple steps</AppText>
        </View>
        <View style={styles.flowRow}>
          <View style={styles.dots} />
          {FLOW.map(([icon, g, t, s], i) => (
            <View key={t} style={styles.flowRowItem}>
              <View style={styles.step}>
                <View style={styles.ic}>
                  <Gradient stops={g} angle="diagonal" />
                  <Icon name={icon} size={20} color="#fff" />
                </View>
                <AppText style={styles.stepB}>{t}</AppText>
                <AppText style={styles.stepS}>{s}</AppText>
              </View>
              {i < FLOW.length - 1 ? (
                <View style={styles.ar}>
                  <Icon name="chevron" size={12} color="#0A86B3" stroke={2.4} />
                </View>
              ) : null}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.mt16}>
        <AppText variant="label" style={styles.label}>
          Your name
        </AppText>
        <View style={styles.input}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={theme.colors.ink3}
            selectionColor={theme.colors.accent}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            maxLength={40}
            style={styles.inputText}
          />
        </View>
        <View style={styles.mt12}>
          <Button
            title="Continue"
            onPress={() => {
              setProfile({ name: name.trim() });
              router.push('/consent');
            }}
          />
        </View>
      </View>
      <View style={{ height: insets.bottom + 16 }} />
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  hero: { alignItems: 'center', paddingTop: 12, paddingBottom: 6, borderRadius: 26, backgroundColor: '#EEF9F4' },
  grad: { color: '#12A8D6' },
  mt4: { marginTop: 4 },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  flow: {
    marginTop: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: '#F6FBFD',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.05)',
  },
  flowHd: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 12,
  },
  flowHdB: { fontSize: 12, ...font(800), letterSpacing: 1, color: theme.colors.ink3 },
  flowHdS: { fontSize: 11.5, ...font(700), color: '#0A86B3' },
  flowRow: { flexDirection: 'row' },
  dots: {
    position: 'absolute',
    left: '17%',
    right: '17%',
    top: 23,
    borderTopWidth: 2,
    borderStyle: 'dotted',
    borderColor: 'rgba(10,134,179,0.35)',
  },
  flowRowItem: { flex: 1, flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: 3 },
  ic: {
    width: 46,
    height: 46,
    marginBottom: 6,
    borderRadius: 15,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  ar: { width: 12, height: 46, alignItems: 'center', justifyContent: 'center' },
  stepB: { fontSize: 12.5, ...font(800), color: theme.colors.ink, textAlign: 'center', lineHeight: 15 },
  stepS: { fontSize: 10.5, ...font(600), color: theme.colors.ink3, textAlign: 'center', lineHeight: 14 },
  label: { marginBottom: 6 },
  input: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  inputText: { fontSize: 16, ...font(600), color: theme.colors.ink, padding: 0 },
}));
