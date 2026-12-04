// Tips: habit kit (mockup "ltips"): eight everyday tips as tilted sticky notes with a pin. Tap a
// note to add it to your day; the ring shows how many you picked.
import { learnOfType } from '@hc/shared';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient, Icon } from '../../components';
import { markRead, toggleTip, useLearn } from '../../data/learn';
import { RoundButton } from './MythFactScreen';

const TIPS = learnOfType('tip');
/** mockup TK_COL: note, text, accent */
const NOTE = [
  ['#FFF4C2', '#8A6A00', '#F5C842'],
  ['#D9F7E8', '#0F6B45', '#34C38F'],
  ['#FFE3D3', '#9A3B0C', '#FB8A4C'],
  ['#DCEEFF', '#0B4F8A', '#4FA3F7'],
  ['#EDE4FF', '#5B2EA6', '#A47BF5'],
  ['#FFE0EC', '#9D1D52', '#F472A6'],
  ['#EAF7C9', '#4D6B00', '#9ACD32'],
  ['#D5F5F6', '#0B6B70', '#2EC4CB'],
] as const;
const TILT = [-2.5, 2, -1.5, 2.5, -2, 1.5, -1, 2];

export function TipsScreen() {
  const insets = useSafeAreaInsets();
  const { tips } = useLearn();
  useEffect(() => markRead(...TIPS.map((c) => c.id)), []);
  const n = TIPS.filter((c) => tips[c.id]).length;
  const C = 2 * Math.PI * 26;
  const left = TIPS.filter((_, i) => i % 2 === 0);
  const right = TIPS.filter((_, i) => i % 2 === 1);

  const note = (c: (typeof TIPS)[number]) => {
    const i = TIPS.indexOf(c);
    const [bg, ink, ac] = NOTE[i % NOTE.length]!;
    const on = !!tips[c.id];
    return (
      <Pressable
        key={c.id}
        onPress={() => toggleTip(c.id)}
        style={[
          styles.note,
          { backgroundColor: bg, transform: [{ rotate: on ? '0deg' : `${TILT[i % TILT.length]}deg` }] },
          on && { borderWidth: 3, borderColor: ac },
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${c.title}. ${on ? 'In my day' : 'Add to my day'}`}
      >
        <View style={[styles.pin, { backgroundColor: ac }]} />
        <AppText style={styles.emo}>{c.emoji ?? '💧'}</AppText>
        <AppText style={[styles.noteTitle, { color: ink }]}>{c.title}</AppText>
        <AppText style={[styles.noteBody, { color: ink }]}>{c.body}</AppText>
        <View style={[styles.st, on && { backgroundColor: ac }]}>
          {on ? <Icon name="check" size={13} color="#FFFFFF" stroke={3.2} /> : null}
          <AppText style={[styles.stText, { color: on ? '#FFFFFF' : ink }]}>
            {on ? 'In my day' : '+ Add to my day'}
          </AppText>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.screen}>
      <Gradient
        angle="diagonal"
        stops={[
          [0, '#FFF6D8'],
          [0.45, '#F7FAF8'],
          [1, '#E3F8EC'],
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
          <AppText style={styles.barTitle}>Tips</AppText>
          <View style={styles.spacer} />
        </View>
        <View style={styles.hero}>
          <View style={styles.flex}>
            <AppText style={styles.kicker}>YOUR HABIT KIT</AppText>
            <AppText style={styles.h2}>{'Pick small habits,\nsip without thinking'}</AppText>
            <AppText style={styles.p}>Tap a note to add it to your day.</AppText>
          </View>
          <Svg width={70} height={70} viewBox="0 0 64 64">
            <Circle cx={32} cy={32} r={26} fill="none" stroke="rgba(11,37,64,0.08)" strokeWidth={7} />
            <Circle
              cx={32}
              cy={32}
              r={26}
              fill="none"
              stroke="#12A150"
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${C} ${C}`}
              strokeDashoffset={C * (1 - n / TIPS.length)}
              transform="rotate(-90 32 32)"
            />
            <SvgText x={32} y={37} textAnchor="middle" fontSize={15} fontWeight="800" fill="#0B2540">
              {`${n}/${TIPS.length}`}
            </SvgText>
          </Svg>
        </View>
        <View style={styles.grid}>
          <View style={styles.col}>{left.map(note)}</View>
          <View style={[styles.col, styles.colShift]}>{right.map(note)}</View>
        </View>
        {n ? (
          <View style={styles.done}>
            <AppText style={styles.doneText}>
              {`🌟 ${n} habit${n > 1 ? 's' : ''} in your day. We'll weave ${n > 1 ? 'them' : 'it'} into your reminders.`}
            </AppText>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#F7FAF8' },
  pad: { paddingHorizontal: 18 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  barTitle: { color: theme.colors.ink, fontSize: 17, ...theme.font(800) },
  spacer: { width: 42 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16 },
  kicker: { color: '#12A150', fontSize: 11.5, letterSpacing: 0.9, ...theme.font(800) },
  h2: { color: theme.colors.ink, fontSize: 24, lineHeight: 29, letterSpacing: -0.5, marginTop: 4, ...theme.font(800) },
  p: { color: theme.colors.ink3, fontSize: 13, lineHeight: 18, marginTop: 4, ...theme.font(600) },
  grid: { flexDirection: 'row', gap: 12, marginTop: 20 },
  col: { flex: 1, gap: 14 },
  colShift: { marginTop: 18 },
  note: {
    alignItems: 'flex-start',
    paddingTop: 22,
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    boxShadow: '0px 14px 22px -16px rgba(11,37,64,0.55)',
  },
  pin: {
    position: 'absolute',
    left: '50%',
    top: -7,
    width: 16,
    height: 16,
    marginLeft: -8,
    borderRadius: 8,
    boxShadow: '0px 3px 5px rgba(0,0,0,0.25)',
  },
  emo: { fontSize: 36, lineHeight: 44 },
  noteTitle: { fontSize: 15, lineHeight: 19, marginTop: 8, ...theme.font(800) },
  noteBody: { fontSize: 12.5, lineHeight: 17.5, opacity: 0.8, marginTop: 5, ...theme.font(600) },
  st: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  stText: { fontSize: 11.5, ...theme.font(800) },
  done: {
    marginTop: 22,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#34C38F',
  },
  doneText: { color: '#0F6B45', fontSize: 13.5, lineHeight: 19, textAlign: 'center', ...theme.font(700) },
}));
