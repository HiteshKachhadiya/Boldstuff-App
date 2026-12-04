// Science: water lab (mockup "lsci"): light grid paper, topic chips, one finding per card with a big
// number and one line, "Read the science" for the rest, and Learned something / Next at the bottom.
import { learnOfType } from '@hc/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient, Icon } from '../../components';
import { markRead, setHelp, useLearn } from '../../data/learn';
import { LAB_C, LAB_I, LAB_SHORT, mix, sentences, tint } from './art';
import { LAB_ART, LabArt, useRingSpin } from './LabArt';
import { Marked, RoundButton, shareCard } from './MythFactScreen';

const CARDS = learnOfType('sci');

export function ScienceScreen() {
  const ring = useRingSpin();
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${ring.get() * 360}deg` }] }));
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { read, help } = useLearn();
  const [i, setI] = useState(() =>
    Math.max(
      0,
      CARDS.findIndex((c) => c.id === id),
    ),
  );
  const [more, setMore] = useState(false);
  const chips = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const c = CARDS[i]!;
  const col = LAB_C[i % LAB_C.length]!;
  const t = tint(col, 12);
  const m = mix(col, 70, '#0B2540');
  useEffect(() => markRead(c.id), [c.id]);
  useEffect(() => chips.current?.scrollTo({ x: Math.max(0, i * 120 - 80), animated: true }), [i]);
  const go = (k: number) => {
    setI(k);
    setMore(false);
  };
  const nRead = CARDS.filter((x) => read[x.id]).length;
  const learned = help[c.id] === 1;
  const last = i === CARDS.length - 1;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 18 }]}>
      <Gradient
        stops={[
          [0, t],
          [0.3, '#F6FBFD'],
          [1, '#F6FBFD'],
        ]}
      />
      <Grid />
      <View style={styles.bar}>
        <RoundButton
          icon="back"
          label="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/learn'))}
        />
        <View style={styles.center}>
          <AppText style={styles.title}>Water lab</AppText>
          <AppText style={styles.sub}>{`${nRead} of ${CARDS.length} explored`}</AppText>
        </View>
        <RoundButton icon="share" label="Share" onPress={() => void shareCard(c)} />
      </View>

      <ScrollView
        ref={chips as never}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsWrap}
        contentContainerStyle={styles.chips}
      >
        {CARDS.map((x, k) => {
          const kc = LAB_C[k % LAB_C.length]!;
          const on = k === i;
          return (
            <Pressable
              key={x.id}
              onPress={() => go(k)}
              style={[styles.chip, on && { backgroundColor: kc, borderColor: kc }]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
            >
              <AppText style={styles.chipEmoji}>{LAB_I[k % LAB_I.length]}</AppText>
              <AppText style={[styles.chipText, on && styles.chipOn]}>{LAB_SHORT[x.id] ?? x.title}</AppText>
              {read[x.id] && !on ? <View style={[styles.readDot, { backgroundColor: kc }]} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView style={styles.flex} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { borderColor: tint(col, 22), boxShadow: `0px 22px 40px -28px ${col}` }]}>
          <View style={styles.dishWrap}>
            <View style={[styles.ring2, { borderColor: tint(col, 35) }]} />
            <Animated.View style={[styles.ring1, { borderColor: tint(col, 35) }, ringStyle]} />
            <View style={[styles.dish, { backgroundColor: col, boxShadow: `0px 16px 28px -14px ${col}` }]}>
              <Gradient
                angle="diagonal"
                stops={[
                  [0, tint(col, 55)],
                  [1, col],
                ]}
              />
              <LabArt key={c.id} art={LAB_ART[c.id] ?? 'fill'} />
            </View>
          </View>
          <View style={[styles.tag, { backgroundColor: t }]}>
            <AppText style={[styles.tagText, { color: m }]}>{`🧪 FINDING ${String(i + 1).padStart(2, '0')}`}</AppText>
          </View>
          <AppText style={[styles.num, { color: m }]}>{c.short?.big ?? ''}</AppText>
          <AppText style={styles.lbl}>{(c.short?.label ?? '').toUpperCase()}</AppText>
          <AppText style={styles.h2}>{c.title}</AppText>
          <AppText style={styles.one}>{c.short?.line ?? ''}</AppText>
          <Pressable
            onPress={() => setMore(!more)}
            style={[styles.more, { backgroundColor: t }]}
            accessibilityRole="button"
            accessibilityState={{ expanded: more }}
          >
            <AppText style={[styles.moreText, { color: m }]}>{more ? 'Hide the science' : 'Read the science'}</AppText>
            <View style={{ transform: [{ rotate: more ? '-90deg' : '90deg' }] }}>
              <Icon name="chevron" size={13} color={m} />
            </View>
          </Pressable>
          {more ? (
            <View style={styles.pts}>
              {sentences(c.body).map((s) => (
                <View key={s} style={styles.pt}>
                  <Marked text={s} col={m} style={styles.ptText} />
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.ft}>
        <Pressable
          onPress={() => go(i - 1)}
          disabled={i === 0}
          style={[styles.nv, i === 0 && styles.off]}
          accessibilityRole="button"
          accessibilityLabel="Previous"
        >
          <View style={styles.flipIcon}>
            <Icon name="chevron" size={18} color="#0B2540" />
          </View>
        </Pressable>
        <Pressable
          onPress={() => setHelp(c.id, 1)}
          style={[styles.lk, learned && { backgroundColor: t, borderColor: col }]}
          accessibilityRole="button"
          accessibilityState={{ selected: learned }}
        >
          <AppText
            style={[styles.lkText, learned && { color: m }]}
          >{`🤩 ${learned ? 'Learned!' : 'Learned something'}`}</AppText>
        </Pressable>
        <Pressable
          onPress={() => (last ? router.back() : go(i + 1))}
          style={[styles.nx, { backgroundColor: col, boxShadow: `0px 12px 22px -12px ${col}` }]}
          accessibilityRole="button"
        >
          <AppText style={styles.nxText}>{last ? 'Done' : 'Next'}</AppText>
          <Icon name="chevron" size={15} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

/** Grid paper (22 px squares). */
function Grid() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 50 }, (_, k) => (
        <View key={`h${k}`} style={[styles.gh, { top: k * 22 }]} />
      ))}
      {Array.from({ length: 22 }, (_, k) => (
        <View key={`v${k}`} style={[styles.gv, { left: k * 22 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  screen: { flex: 1, paddingHorizontal: 18, backgroundColor: '#F6FBFD' },
  gh: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(14,116,144,0.055)' },
  gv: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(14,116,144,0.055)' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center' },
  title: { color: theme.colors.ink, fontSize: 17, lineHeight: 22, ...theme.font(800) },
  sub: { color: theme.colors.ink3, fontSize: 11.5, lineHeight: 15, ...theme.font(700) },
  flipIcon: { transform: [{ rotate: '180deg' }] },
  chipsWrap: { flexGrow: 0, marginHorizontal: -18, marginTop: 14 },
  chips: { gap: 8, paddingHorizontal: 18, paddingVertical: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 13,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(11,37,64,0.08)',
  },
  chipEmoji: { fontSize: 15, lineHeight: 20 },
  chipText: { color: theme.colors.ink2, fontSize: 13, ...theme.font(700) },
  chipOn: { color: '#FFFFFF' },
  readDot: { position: 'absolute', right: 5, top: 5, width: 6, height: 6, borderRadius: 3 },
  body: { paddingTop: 16, paddingBottom: 8 },
  card: {
    paddingTop: 30,
    paddingHorizontal: 18,
    paddingBottom: 16,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    alignItems: 'center',
  },
  dishWrap: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center' },
  ring1: {
    position: 'absolute',
    top: -9,
    left: -9,
    right: -9,
    bottom: -9,
    borderRadius: 99,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  ring2: {
    position: 'absolute',
    top: -18,
    left: -18,
    right: -18,
    bottom: -18,
    borderRadius: 99,
    borderWidth: 1,
    opacity: 0.5,
  },
  dish: {
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: { marginTop: 24, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 99 },
  tagText: { fontSize: 11.5, letterSpacing: 0.7, ...theme.font(800) },
  num: { fontSize: 42, lineHeight: 46, letterSpacing: -1.2, marginTop: 8, textAlign: 'center', ...theme.font(800) },
  lbl: { color: theme.colors.ink3, fontSize: 12.5, letterSpacing: 0.75, marginTop: 2, ...theme.font(800) },
  h2: { color: theme.colors.ink, fontSize: 20, lineHeight: 26, marginTop: 12, textAlign: 'center', ...theme.font(800) },
  one: {
    color: theme.colors.ink2,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
    textAlign: 'center',
    ...theme.font(600),
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 99,
  },
  moreText: { fontSize: 13, ...theme.font(800) },
  pts: { gap: 8, marginTop: 12, alignSelf: 'stretch' },
  pt: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: '#F6FAFC' },
  ptText: { color: theme.colors.ink2, fontSize: 14, lineHeight: 21, ...theme.font(600) },
  ft: { flexDirection: 'row', gap: 10, paddingTop: 16 },
  nv: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 8px 18px -12px rgba(11,37,64,0.5)',
  },
  off: { opacity: 0.4 },
  lk: {
    flex: 1,
    height: 50,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(11,37,64,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lkText: { color: theme.colors.ink2, fontSize: 14, ...theme.font(800) },
  nx: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 50, paddingHorizontal: 20, borderRadius: 99 },
  nxText: { color: '#FFFFFF', fontSize: 14, ...theme.font(800) },
}));
