// Welcome splash (mockup "splash"): the bottle stands in the middle while water rushes up around
// it, then "Hydration Care", BY BOLDSTUFF and the tagline. Tap anywhere: hold your phone to the
// bottle. NFC tags come in milestone 2; until then test builds have "Simulate tap".
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font } from '../../theme/fonts';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Sheet } from '../../components';
import { TEST_SIGN_IN } from '../../data/auth';
import { BOTTLES, TEST_BOTTLE } from './bottles';
import { ClaimSheet } from './ClaimSheet';
import { Water } from './Water';

const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/** Fades and slides in after a delay (the mockup's wIn / fadeUp / fadeTo). */
function Reveal({
  delay,
  rise = 0,
  ms = 700,
  children,
}: {
  delay: number;
  rise?: number;
  ms?: number;
  children: React.ReactNode;
}) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.set(withDelay(delay, withTiming(1, { duration: ms, easing: EASE })));
  }, [v, delay, ms]);
  const st = useAnimatedStyle(() => ({ opacity: v.get(), transform: [{ translateY: (1 - v.get()) * rise }] }));
  return <Animated.View style={st}>{children}</Animated.View>;
}

export function WelcomeScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState<'scan' | 'hand' | null>(null);
  const s = W / 390;
  const b = BOTTLES[TEST_BOTTLE];
  const bh = Math.min(470 * s, H * 0.56);
  const bw = bh * b.aspect;
  const bottom = 48 * s + insets.bottom;
  const rest = H * (598 / 844);

  const bottleIn = useSharedValue(0);
  useEffect(() => {
    bottleIn.set(withDelay(50, withTiming(1, { duration: 700, easing: EASE })));
  }, [bottleIn]);
  const bottleSt = useAnimatedStyle(() => ({
    opacity: bottleIn.get(),
    transform: [{ translateY: (1 - bottleIn.get()) * 14 }, { scale: 0.97 + 0.03 * bottleIn.get() }],
  }));

  return (
    <Pressable style={styles.root} onPress={() => setSheet('scan')} accessibilityLabel="Tap anywhere to continue">
      <Gradient
        stops={[
          [0, '#FFFFFF'],
          [0.45, '#F2F9FC'],
          [1, '#DCEFF6'],
        ]}
        angle="vertical"
      />
      <Water W={W} H={H} rest={rest} />
      <View style={[styles.shadow, { bottom: bottom - 8, marginLeft: -100 * s, width: 200 * s }]} />
      <Animated.View style={[styles.bottle, { bottom, width: bw, height: bh, marginLeft: -bw / 2 }, bottleSt]}>
        <Image source={b.image} style={styles.img} resizeMode="contain" />
      </Animated.View>
      <Water W={W} H={H} rest={rest} front />

      <View style={[styles.title, { top: 118 * s + insets.top * 0.3 }]}>
        <View style={styles.words}>
          <Reveal delay={1050} rise={44}>
            <AppText style={styles.w}>Hydration</AppText>
          </Reveal>
          <Reveal delay={1170} rise={44}>
            <AppText style={styles.w}> Care</AppText>
          </Reveal>
        </View>
        <Reveal delay={1550} ms={600}>
          <AppText style={styles.by}>BY BOLDSTUFF</AppText>
        </Reveal>
        <Reveal delay={1750} rise={8} ms={600}>
          <AppText style={styles.tag}>Tap your bottle. Every sip counts.</AppText>
        </Reveal>
      </View>
      <View style={[styles.hint, { bottom: 16 + insets.bottom }]}>
        <Reveal delay={2300} ms={600}>
          <AppText style={styles.hintText}>Tap anywhere to continue</AppText>
        </Reveal>
      </View>

      <ScanSheet
        open={sheet === 'scan'}
        onClose={() => setSheet(null)}
        onFound={() => {
          setSheet(null);
          router.push('/tap/found');
        }}
        onNoBottle={() => setSheet('hand')}
      />
      <ClaimSheet
        open={sheet === 'hand'}
        bottle={null}
        onClose={() => setSheet(null)}
        onSignedIn={() => {
          setSheet(null);
          router.push('/consent');
        }}
      />
    </Pressable>
  );
}

/** Hold your phone to the glowing tag (mockup scanSheet). */
function ScanSheet({
  open,
  onClose,
  onFound,
  onNoBottle,
}: {
  open: boolean;
  onClose: () => void;
  onFound: () => void;
  onNoBottle: () => void;
}) {
  const { theme } = useUnistyles();
  const b = BOTTLES[TEST_BOTTLE];
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.set(withRepeat(withSequence(withTiming(1, { duration: 1000 }), withTiming(0, { duration: 1000 })), -1));
  }, [pulse]);
  const halo = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.5 * pulse.get(),
    transform: [{ scale: 0.9 + 0.2 * pulse.get() }],
  }));
  const dot = useAnimatedStyle(() => ({ opacity: 0.4 + 0.6 * pulse.get() }));
  const bh = 200;

  return (
    <Sheet open={open} onClose={onClose}>
      <View style={styles.zone}>
        <Animated.View style={[styles.halo, halo]} />
        <Image source={b.image} style={{ height: bh, width: bh * b.aspect }} resizeMode="contain" />
        <View style={styles.mark}>
          <Icon name="nfc" size={17} color="#fff" stroke={2.4} />
        </View>
        <AppText style={styles.tapLbl}>TAP HERE</AppText>
      </View>
      <View style={styles.center}>
        <View style={styles.status}>
          <Animated.View style={[styles.statusDot, dot]} />
          <AppText style={styles.statusText}>Looking for your bottle…</AppText>
        </View>
      </View>
      <AppText variant="h2" align="center" style={styles.mt12}>
        {'Hold the back of your\nphone to the glowing tag'}
      </AppText>
      <AppText style={styles.scanSm}>
        Look for the NFC mark on the front of your bottle. Keep still for a second. Make sure NFC is on.
      </AppText>
      {TEST_SIGN_IN ? (
        <View style={styles.mt16}>
          <Button title="Simulate tap" onPress={onFound} />
        </View>
      ) : null}
      <Pressable onPress={onNoBottle} style={styles.noBottle} accessibilityRole="button">
        <AppText style={[styles.noBottleText, { color: theme.colors.accentDeep }]}>
          No bottle yet? Add water by hand
        </AppText>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1, overflow: 'hidden', backgroundColor: '#F2F9FC' },
  shadow: {
    position: 'absolute',
    left: '50%',
    height: 22,
    borderRadius: 99,
    backgroundColor: 'rgba(11,37,64,0.16)',
  },
  bottle: { position: 'absolute', left: '50%' },
  img: { width: '100%', height: '100%' },
  title: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  words: { flexDirection: 'row', overflow: 'hidden' },
  w: { fontSize: 40, lineHeight: 46, ...font(800), letterSpacing: -1.2, color: '#0B2540' },
  by: { marginTop: 12, fontSize: 11.5, ...font(800), letterSpacing: 4.4, color: '#0A9CC7', textAlign: 'center' },
  tag: { marginTop: 10, fontSize: 14, color: '#4A6177', textAlign: 'center' },
  hint: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  hintText: { fontSize: 12, ...font(600), color: '#fff' },
  zone: { height: 250, alignItems: 'center', justifyContent: 'flex-end', marginTop: 6 },
  halo: {
    position: 'absolute',
    top: 96,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(34,225,255,0.28)',
  },
  mark: {
    position: 'absolute',
    bottom: 64,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: '#0A9CC7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapLbl: {
    position: 'absolute',
    bottom: 44,
    fontSize: 9.5,
    ...font(800),
    letterSpacing: 1.4,
    color: '#fff',
  },
  center: { alignItems: 'center' },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#fff',
    shadowColor: '#0B2540',
    shadowOpacity: 0.18,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.accent },
  statusText: { fontSize: 13, ...font(700), color: theme.colors.ink2 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  scanSm: { fontSize: 14, color: theme.colors.ink2, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  noBottle: { alignSelf: 'center', paddingVertical: 12, marginTop: 4 },
  noBottleText: { fontSize: 14, ...font(700) },
}));
