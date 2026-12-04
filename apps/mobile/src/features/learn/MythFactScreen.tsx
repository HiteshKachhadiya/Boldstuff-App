// Myth or Fact (mockup "lcard"): flip flashcards. The front has the picture and the claim; tap it or
// "See the answer" and it flips to the answer. Swipe or use the arrows for the next card.
import { learnOfType, type LearnCard } from '@hc/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient, Icon } from '../../components';
import { markRead, setHelp, useLearn } from '../../data/learn';
import { LearnIcon, MF_ART, NUMBER_RE, sentences, tint } from './art';

const CARDS = learnOfType('mf');

export function MythFactScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { read, help } = useLearn();
  const [i, setI] = useState(() => {
    const at = CARDS.findIndex((c) => c.id === id);
    if (at >= 0) return at;
    const unread = CARDS.findIndex((c) => !read[c.id]);
    return unread >= 0 ? unread : 0;
  });
  const [flipped, setFlipped] = useState(false);
  const c = CARDS[i]!;
  const [emoji, mark, col] = MF_ART[i % MF_ART.length]!;
  useEffect(() => markRead(c.id), [c.id]);

  const rot = useSharedValue(0);
  const dx = useSharedValue(0);
  const flip = () => {
    const next = !flipped;
    setFlipped(next);
    rot.value = withTiming(next ? 180 : 0, { duration: 550 });
  };
  const go = (d: number) => {
    setI((k) => (k + d + CARDS.length) % CARDS.length);
    setFlipped(false);
    rot.value = 0;
    dx.value = 0;
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((e) => {
      dx.value = e.translationX;
    })
    .onEnd((e) => {
      if (Math.abs(e.translationX) > 70) runOnJS(go)(e.translationX < 0 ? 1 : -1);
      else dx.value = withSpring(0);
    });
  const tap = Gesture.Tap().onEnd(() => runOnJS(flip)());
  const gesture = Gesture.Exclusive(pan, tap);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dx.value }, { rotate: `${dx.value / 18}deg` }],
  }));
  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1400 }, { rotateY: `${rot.value}deg` }],
    opacity: interpolate(rot.value, [89, 90], [1, 0], 'clamp'),
  }));
  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1400 }, { rotateY: `${rot.value + 180}deg` }],
    opacity: interpolate(rot.value, [89, 90], [0, 1], 'clamp'),
  }));

  const light: [number, string][] = [
    [0, tint(col, 7)],
    [1, tint(col, 24)],
  ];
  const [lead, ...points] = sentences(c.body);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 18 }]}>
      <Gradient
        stops={[
          [0, tint(col, 13)],
          [0.35, '#F4FAFD'],
          [1, '#EAF4F8'],
        ]}
      />
      <View style={styles.bar}>
        <RoundButton
          icon="back"
          label="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/learn'))}
        />
        <AppText style={styles.count}>
          <AppText style={[styles.countNum, { color: col }]}>{String(i + 1)}</AppText>
          {` / ${CARDS.length} · Myth or Fact`}
        </AppText>
        <RoundButton icon="share" label="Share" onPress={() => void shareCard(c)} />
      </View>
      <View style={styles.dots}>
        {CARDS.map((x, k) => (
          <View
            key={x.id}
            style={[
              styles.dot,
              k === i
                ? [styles.dotCur, { backgroundColor: col }]
                : read[x.id]
                  ? { borderWidth: 1.5, borderColor: col }
                  : null,
            ]}
          />
        ))}
      </View>

      <View style={styles.stage}>
        <View style={[styles.ghost, styles.g2, { backgroundColor: tint(col, 15), borderColor: tint(col, 30) }]} />
        <View style={[styles.ghost, styles.g1, { backgroundColor: tint(col, 15), borderColor: tint(col, 30) }]} />
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.card, cardStyle]}>
            <Animated.View style={[styles.face, { borderWidth: 2, borderColor: tint(col, 38) }, frontStyle]}>
              <Gradient angle="diagonal" stops={light} />
              <View style={styles.glow} />
              <View style={styles.front}>
                <View style={styles.kicker}>
                  <LearnIcon type="mf" size={14} color={col} />
                  <AppText style={[styles.kickerText, { color: col }]}>MYTH OR FACT?</AppText>
                </View>
                <View style={styles.art}>
                  <View style={styles.mf}>
                    <AppText style={styles.mfEmoji}>{emoji}</AppText>
                    <AppText style={[styles.mfMark, { color: col }]}>{mark}</AppText>
                    <View style={[styles.mfQ, { backgroundColor: col }]}>
                      <AppText style={styles.mfQText}>?</AppText>
                    </View>
                  </View>
                </View>
                <AppText style={styles.claim}>{`“${c.title}”`}</AppText>
              </View>
            </Animated.View>

            <Animated.View style={[styles.face, styles.back, backStyle]}>
              <View style={[styles.strip, { backgroundColor: col }]} />
              <View style={styles.wm}>
                <LearnIcon type="mf" size={190} color={col} />
              </View>
              <View style={styles.backIn}>
                <View style={[styles.pill, c.fact ? styles.pillFact : styles.pillMyth]}>
                  {c.fact ? (
                    <Icon name="check" size={13} color="#0F7A3D" stroke={3.2} />
                  ) : (
                    <AppText style={styles.pillEmoji}>💭</AppText>
                  )}
                  <AppText style={[styles.pillText, { color: c.fact ? '#0F7A3D' : '#B45309' }]}>
                    {c.fact ? "IT'S A FACT" : 'COMMON MYTH'}
                  </AppText>
                </View>
                <Marked text={lead ?? ''} col={col} style={styles.lead} />
                {points.length ? (
                  <View style={styles.points}>
                    {points.map((t, k) => (
                      <View key={t} style={styles.point}>
                        <View style={[styles.pointNum, { backgroundColor: col }]}>
                          <AppText style={styles.pointNumText}>{String(k + 1)}</AppText>
                        </View>
                        <Marked text={t} col={col} style={styles.pointText} />
                      </View>
                    ))}
                  </View>
                ) : null}
                <View style={styles.fb}>
                  <AppText style={styles.fbText}>Learned something?</AppText>
                  {([1, -1] as const).map((v) => (
                    <Pressable
                      key={v}
                      onPress={() => setHelp(c.id, v)}
                      style={[styles.fbBtn, help[c.id] === v && { backgroundColor: tint(col, 13), borderColor: col }]}
                      accessibilityRole="button"
                      accessibilityLabel={v > 0 ? 'Yes, learned something' : 'Not really'}
                      accessibilityState={{ selected: help[c.id] === v }}
                    >
                      <AppText style={styles.fbEmoji}>{v > 0 ? '🤩' : '😐'}</AppText>
                    </Pressable>
                  ))}
                </View>
              </View>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.ctl}>
        <RoundButton icon="back" label="Previous card" big onPress={() => go(-1)} />
        <Pressable style={[styles.flip, { backgroundColor: col }]} onPress={flip} accessibilityRole="button">
          <Icon name="undo" size={17} color="#FFFFFF" />
          <AppText style={styles.flipText}>{flipped ? 'Back to front' : 'See the answer'}</AppText>
        </Pressable>
        <RoundButton icon="next" label="Next card" big onPress={() => go(1)} />
      </View>
      <AppText style={styles.hint}>Swipe for the next card</AppText>
    </View>
  );
}

/** Share the card as text (the share card image comes later). */
export function shareCard(c: LearnCard) {
  const head = c.type === 'mf' ? `Myth or fact? “${c.title}” ${c.fact ? "It's a fact." : "It's a myth."}` : c.title;
  return Share.share({ message: `${head}\n\n${c.body}\n\nSource: ${c.source}\nVia Hydration Care by Boldstuff` });
}

/** Text with its numbers highlighted (mockup <mark>). */
export function Marked({ text, col, style }: { text: string; col: string; style: object }) {
  const parts = text.split(NUMBER_RE);
  return (
    <AppText style={style}>
      {parts.map((p, k) =>
        k % 2 ? (
          <AppText key={k} style={[style, styles.mark, { backgroundColor: tint(col, 13), color: col }]}>
            {` ${p} `}
          </AppText>
        ) : (
          p
        ),
      )}
    </AppText>
  );
}

export function RoundButton({
  icon,
  label,
  onPress,
  big,
}: {
  icon: 'back' | 'next' | 'share';
  label: string;
  onPress: () => void;
  big?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.round, big && styles.roundBig]}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
    >
      {icon === 'share' ? (
        <Icon name="share" size={18} color="#0B2540" />
      ) : (
        <View style={icon === 'back' ? styles.flipIcon : null}>
          <Icon name="chevron" size={20} color="#0B2540" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: { flex: 1, paddingHorizontal: 20 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 8px 18px -12px rgba(11,37,64,0.5)',
  },
  roundBig: { width: 52, height: 52, borderRadius: 26, boxShadow: '0px 10px 20px -14px rgba(11,37,64,0.6)' },
  flipIcon: { transform: [{ rotate: '180deg' }] },
  count: { color: theme.colors.ink3, fontSize: 13, lineHeight: 20, ...theme.font(700) },
  countNum: { fontSize: 16, ...theme.font(800) },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 12 },
  dot: { width: 7, height: 7, borderRadius: 99, backgroundColor: 'rgba(11,37,64,0.12)' },
  dotCur: { width: 22 },
  stage: { flex: 1, minHeight: 420, marginTop: 36 },
  ghost: { position: 'absolute', borderRadius: 30, borderWidth: 1.5 },
  g1: { left: 16, right: 16, top: -12, bottom: 12, opacity: 0.4 },
  g2: { left: 32, right: 32, top: -23, bottom: 24, opacity: 0.2 },
  card: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 30,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    boxShadow: '0px 30px 50px -26px rgba(11,37,64,0.6)',
  },
  glow: {
    position: 'absolute',
    right: -60,
    top: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  front: { flex: 1, alignItems: 'center', paddingTop: 20, paddingHorizontal: 22, paddingBottom: 22 },
  kicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 6px 14px -10px rgba(11,37,64,0.4)',
  },
  kickerText: { fontSize: 12.5, letterSpacing: 0.5, ...theme.font(800) },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 150 },
  mf: { width: 170, height: 150 },
  mfEmoji: { position: 'absolute', left: 28, top: 18, fontSize: 86, lineHeight: 104 },
  mfMark: { position: 'absolute', right: 6, top: 4, fontSize: 40, lineHeight: 50, ...theme.font(800) },
  mfQ: {
    position: 'absolute',
    right: 16,
    bottom: 6,
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 10px 18px -8px rgba(0,0,0,0.4)',
  },
  mfQText: { color: '#FFFFFF', fontSize: 26, lineHeight: 32, ...theme.font(800) },
  claim: {
    color: '#0B2540',
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.6,
    textAlign: 'center',
    ...theme.font(800),
  },
  back: { backgroundColor: '#FFFFFF' },
  strip: { height: 8 },
  wm: { position: 'absolute', right: -26, bottom: -26, opacity: 0.07, transform: [{ rotate: '-14deg' }] },
  backIn: { padding: 20, paddingTop: 20 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 99,
  },
  pillFact: { backgroundColor: '#E3F6EA' },
  pillMyth: { backgroundColor: '#FFF4E0' },
  pillEmoji: { fontSize: 12, lineHeight: 16 },
  pillText: { fontSize: 12.5, letterSpacing: 0.4, ...theme.font(800) },
  lead: {
    color: theme.colors.ink,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -0.3,
    marginTop: 14,
    ...theme.font(800),
  },
  mark: { borderRadius: 8 },
  points: { gap: 12, marginTop: 16 },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  pointNum: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pointNumText: { color: '#FFFFFF', fontSize: 12, lineHeight: 16, ...theme.font(800) },
  pointText: { flex: 1, color: theme.colors.ink2, fontSize: 15, lineHeight: 22, ...theme.font(600) },
  fb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  fbText: { flex: 1, color: theme.colors.ink2, fontSize: 13.5, ...theme.font(800) },
  fbBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F3F7FA',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fbEmoji: { fontSize: 22, lineHeight: 28 },
  ctl: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 22 },
  flip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    paddingHorizontal: 24,
    borderRadius: 99,
    boxShadow: '0px 14px 24px -14px rgba(11,37,64,0.6)',
  },
  flipText: { color: '#FFFFFF', fontSize: 15, ...theme.font(800) },
  hint: { textAlign: 'center', color: theme.colors.ink3, fontSize: 12, marginTop: 10, ...theme.font(600) },
}));
