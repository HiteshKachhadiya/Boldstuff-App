// Ayurveda: then & now (mockup "layu"): warm parchment pages, one per teaching. The Sanskrit verse
// between dashed lines, then what the texts say next to what science says, joined by ✓ (agrees) or
// ≈ (partly agrees), so tradition is never shown as medical fact.
import { learnOfType } from '@hc/shared';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient } from '../../components';
import { markRead, setHelp, useLearn } from '../../data/learn';
import { RoundButton } from './MythFactScreen';

const CARDS = learnOfType('ayu');
const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

export function AyurvedaScreen() {
  const insets = useSafeAreaInsets();
  const { help } = useLearn();
  useEffect(() => markRead(...CARDS.map((c) => c.id)), []);

  return (
    <View style={styles.screen}>
      <Gradient
        stops={[
          [0, '#FFE9C2'],
          [0.35, '#FBF4E6'],
          [1, '#FBF4E6'],
        ]}
      />
      <ScrollView
        contentContainerStyle={[styles.pad, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 34 }]}
      >
        <View style={styles.bar}>
          <RoundButton
            icon="back"
            label="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/learn'))}
          />
          <AppText style={styles.barTitle}>Ayurveda</AppText>
          <View style={styles.spacer} />
        </View>

        <View style={styles.hero}>
          <View style={styles.mandala}>
            <Svg width={120} height={120} viewBox="0 0 120 120">
              {Array.from({ length: 12 }, (_, k) => (
                <Path
                  key={k}
                  d="M60 60 C52 40 52 22 60 8 C68 22 68 40 60 60Z"
                  fill="none"
                  stroke="#E8B86A"
                  strokeWidth={1}
                  transform={`rotate(${k * 30} 60 60)`}
                />
              ))}
              <Circle cx={60} cy={60} r={56} fill="none" stroke="#EBC98E" strokeWidth={1} strokeDasharray="2 4" />
            </Svg>
          </View>
          <AppText style={styles.lotus}>🪷</AppText>
          <AppText style={styles.kicker}>ANCIENT WISDOM</AppText>
          <AppText style={styles.h2}>Old texts, new science</AppText>
        </View>

        {CARDS.map((c) => {
          const partly = /science partly/i.test(c.body);
          const liked = help[c.id] === 1;
          return (
            <View key={c.id} style={styles.page}>
              <Pressable
                onPress={() => setHelp(c.id, 1)}
                style={[styles.fb, liked && styles.fbOn]}
                accessibilityRole="button"
                accessibilityLabel="Learned something"
                accessibilityState={{ selected: liked }}
              >
                <AppText style={styles.fbEmoji}>{liked ? '🙏' : '🤩'}</AppText>
              </Pressable>
              <View style={styles.top}>
                <View style={styles.ic}>
                  <AppText style={styles.icEmoji}>{c.emoji ?? '🌿'}</AppText>
                </View>
                <AppText style={styles.h3}>{c.title}</AppText>
              </View>
              {c.verse ? (
                <View style={styles.verse}>
                  <AppText style={styles.verseText}>{`“${c.verse}”`}</AppText>
                  <AppText style={styles.verseSmall}>Sanskrit verse</AppText>
                </View>
              ) : null}
              <View style={styles.cmp}>
                <View style={[styles.box, styles.then]}>
                  <AppText style={[styles.boxKicker, { color: '#B45309' }]}>📜 TEXTS</AppText>
                  <AppText style={[styles.boxText, { color: '#3D2A18' }]}>{c.then ?? ''}</AppText>
                </View>
                <View style={[styles.box, styles.now]}>
                  <AppText style={[styles.boxKicker, { color: '#0F766E' }]}>🔬 SCIENCE</AppText>
                  <AppText style={[styles.boxText, { color: '#123F3B' }]}>{c.now ?? ''}</AppText>
                </View>
                <View
                  style={[styles.link, partly && styles.linkPart]}
                  accessibilityLabel={partly ? 'Science partly agrees' : 'Science agrees'}
                >
                  <AppText style={styles.linkText}>{partly ? '≈' : '✓'}</AppText>
                </View>
              </View>
            </View>
          );
        })}
        <AppText style={styles.note}>Tradition, not medical advice.</AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: { flex: 1, backgroundColor: '#FBF4E6' },
  pad: { paddingHorizontal: 18 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  barTitle: { color: '#5B3410', fontSize: 17, ...theme.font(800) },
  spacer: { width: 42 },
  hero: { alignItems: 'center', paddingTop: 18, paddingBottom: 4 },
  mandala: { position: 'absolute', top: 4, opacity: 0.55 },
  lotus: { fontSize: 44, lineHeight: 56, marginTop: 14 },
  kicker: { color: '#B45309', fontSize: 11.5, letterSpacing: 1.6, marginTop: 6, ...theme.font(800) },
  h2: { color: '#4A2A0A', fontFamily: SERIF, fontSize: 24, lineHeight: 30, fontWeight: '700', marginTop: 6 },
  page: {
    marginTop: 16,
    padding: 16,
    paddingBottom: 14,
    borderRadius: 22,
    backgroundColor: '#FFFBF0',
    borderWidth: 1,
    borderColor: '#F0D9AE',
    boxShadow: '0px 18px 30px -22px rgba(120,60,10,0.55)',
  },
  fb: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#EFD2A1',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  fbOn: { backgroundColor: '#FFEBC8', borderColor: '#D08A2E' },
  fbEmoji: { fontSize: 18, lineHeight: 24 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 44 },
  ic: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFEBC8',
    borderWidth: 4,
    borderColor: '#FFF4DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icEmoji: { fontSize: 22, lineHeight: 28 },
  h3: { flex: 1, color: '#4A2A0A', fontFamily: SERIF, fontSize: 19, lineHeight: 24, fontWeight: '700' },
  verse: {
    alignItems: 'center',
    marginTop: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#EBC98E',
  },
  verseText: {
    color: '#7C2D12',
    fontFamily: SERIF,
    fontStyle: 'italic',
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  verseSmall: { color: '#A16207', fontSize: 11, marginTop: 4, ...theme.font(700) },
  cmp: { flexDirection: 'row', gap: 10, marginTop: 12 },
  box: { flex: 1, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  then: { backgroundColor: '#FFF0D6', borderColor: '#F5D39A' },
  now: { backgroundColor: '#E6F6F4', borderColor: '#B5E3DC' },
  boxKicker: { fontSize: 11.5, letterSpacing: 0.7, ...theme.font(800) },
  boxText: { fontSize: 13.5, lineHeight: 19, marginTop: 4, ...theme.font(600) },
  link: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 28,
    height: 28,
    marginLeft: -14,
    marginTop: -14,
    borderRadius: 14,
    backgroundColor: '#12A150',
    borderWidth: 3,
    borderColor: '#FFFBF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkPart: { backgroundColor: '#D97706' },
  linkText: { color: '#FFFFFF', fontSize: 13, lineHeight: 16, ...theme.font(800) },
  note: { color: '#A07850', fontSize: 12, textAlign: 'center', marginTop: 18, ...theme.font(600) },
}));
