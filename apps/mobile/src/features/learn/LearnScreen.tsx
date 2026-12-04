// Learn tab (mockup "learn"): your water wisdom (cards read, % explored, reading streak), the four
// sections as colour tiles with progress, then one unread card from each section.
import { LEARN, LEARN_TYPES, learnOfType, type LearnCard, type LearnType } from '@hc/shared';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Screen, TopBar } from '../../components';
import { learnStreak, useLearn } from '../../data/learn';
import { LearnIcon, LN } from './art';
import { openCard } from './parts';

const SECTIONS: { type: LearnType; href: Href }[] = [
  { type: 'mf', href: { pathname: '/learn/story/[id]', params: { id: 'mf' } } },
  { type: 'sci', href: '/learn/science' },
  { type: 'tip', href: '/learn/tips' },
  { type: 'ayu', href: '/learn/ayurveda' },
];

export function LearnScreen() {
  const { read, days } = useLearn();
  const streak = learnStreak(days);
  const nRead = LEARN.filter((c) => read[c.id]).length;
  const left = LEARN.length - nRead;
  const next = (['sci', 'mf', 'tip', 'ayu'] as LearnType[])
    .map((t) => LEARN.find((c) => c.type === t && !read[c.id]))
    .filter((c): c is LearnCard => !!c)
    .slice(0, 3);

  return (
    <Screen>
      <TopBar title="Learn" back={false} />
      <View style={styles.hero}>
        <Gradient
          angle="diagonal"
          stops={[
            [0, '#0B2540'],
            [0.5, '#0E4466'],
            [1, '#0A9CC7'],
          ]}
        />
        <View style={[styles.bub, styles.b1]} />
        <View style={[styles.bub, styles.b2]} />
        <View style={[styles.bub, styles.b3]} />
        <Ring done={nRead} total={LEARN.length} />
        <View style={styles.flex}>
          <AppText style={styles.heroSmall}>YOUR WATER WISDOM</AppText>
          <AppText style={styles.heroTitle}>{`${Math.round((nRead / LEARN.length) * 100)}% explored`}</AppText>
          <AppText style={styles.heroP}>
            {left ? `${left} cards to go · 1 min each` : 'You have read every card 🎉'}
          </AppText>
          <View style={styles.streak}>
            <AppText style={styles.fire}>🔥</AppText>
            <AppText style={styles.streakText}>
              {streak ? (
                <>
                  <AppText style={styles.streakNum}>{String(streak)}</AppText>
                  {` day streak`}
                </>
              ) : (
                'Start a streak today'
              )}
            </AppText>
          </View>
        </View>
      </View>

      <Header left="Explore" right="Quick stories · 1 min" />
      <View style={styles.grid}>
        {SECTIONS.map(({ type, href }) => {
          const all = learnOfType(type);
          const r = all.filter((c) => read[c.id]).length;
          return (
            <Pressable
              key={type}
              style={styles.tile}
              onPress={() => router.push(href)}
              accessibilityRole="button"
              accessibilityLabel={`${LEARN_TYPES[type].name}: ${r} of ${all.length} read`}
            >
              <Gradient angle="diagonal" stops={LN[type].grad} />
              <View style={styles.tileBg}>
                <LearnIcon type={type} size={96} />
              </View>
              <View style={styles.tileIcon}>
                <LearnIcon type={type} size={22} />
              </View>
              <AppText style={styles.tileName}>{LEARN_TYPES[type].name}</AppText>
              <AppText style={styles.tileBlurb}>{LEARN_TYPES[type].blurb}</AppText>
              <View style={styles.tileFoot}>
                <View style={styles.tileTrack}>
                  <View style={[styles.tileFill, { width: `${(r / all.length) * 100}%` }]} />
                </View>
                <AppText style={styles.tileCount}>{`${r}/${all.length}`}</AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      {next.length ? (
        <>
          <Header left="Up next for you" right="Unread" />
          <View style={styles.list}>
            {next.map((c) => (
              <NextRow key={c.id} card={c} />
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function Header({ left, right }: { left: string; right: string }) {
  return (
    <View style={styles.header}>
      <AppText style={styles.headerLeft}>{left.toUpperCase()}</AppText>
      <AppText variant="small" color="ink3">
        {right}
      </AppText>
    </View>
  );
}

function Ring({ done, total }: { done: number; total: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <View style={styles.ring}>
      <Svg width={84} height={84} viewBox="0 0 84 84">
        <Circle cx={42} cy={42} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={9} />
        <Circle
          cx={42}
          cy={42}
          r={r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - done / total)}
          transform="rotate(-90 42 42)"
        />
      </Svg>
      <View style={styles.ringText}>
        <AppText style={styles.ringNum}>{String(done)}</AppText>
        <AppText style={styles.ringOf}>{`of ${total}`}</AppText>
      </View>
    </View>
  );
}

function NextRow({ card }: { card: LearnCard }) {
  const { theme } = useUnistyles();
  const col = LN[card.type];
  return (
    <Pressable
      style={styles.row}
      onPress={() => openCard(card)}
      accessibilityRole="button"
      accessibilityLabel={`${col.name}: ${card.title}`}
    >
      <View style={styles.rowIcon}>
        <Gradient angle="diagonal" stops={col.grad} />
        <LearnIcon type={card.type} size={18} />
      </View>
      <View style={styles.flex}>
        <AppText style={styles.rowTitle} numberOfLines={1}>
          {card.type === 'mf' ? `“${card.title}”` : card.title}
        </AppText>
        <AppText
          style={[styles.rowSub, { color: col.ink }]}
        >{`${card.type === 'tip' ? 'Tip' : col.name} · 1 min`}</AppText>
      </View>
      <Icon name="chevron" size={14} color={theme.colors.ink3} />
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 26,
    overflow: 'hidden',
    boxShadow: '0px 20px 36px -22px rgba(10,90,140,0.9)',
  },
  bub: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' },
  b1: { width: 120, height: 120, right: -30, top: -40 },
  b2: { width: 46, height: 46, right: 70, bottom: -14 },
  b3: { width: 18, height: 18, right: 34, bottom: 26 },
  ring: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center' },
  ringText: { position: 'absolute', alignItems: 'center' },
  ringNum: { color: '#FFFFFF', fontSize: 20, lineHeight: 24, ...theme.font(800) },
  ringOf: { color: 'rgba(255,255,255,0.75)', fontSize: 9.5, lineHeight: 12, ...theme.font(700) },
  heroSmall: { color: '#9DDCF0', fontSize: 11, lineHeight: 14, letterSpacing: 0.9, ...theme.font(800) },
  heroTitle: { color: '#FFFFFF', fontSize: 22, lineHeight: 28, marginTop: 3, ...theme.font(800) },
  heroP: { color: '#CBE8F3', fontSize: 12.5, lineHeight: 17, marginTop: 2, ...theme.font(600) },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    marginTop: 9,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.95)',
  },
  fire: { fontSize: 12, lineHeight: 16 },
  streakText: { color: '#C2410C', fontSize: 11.5, lineHeight: 16, ...theme.font(700) },
  streakNum: { color: '#C2410C', fontSize: 13, ...theme.font(800) },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 22 },
  headerLeft: { color: theme.colors.ink3, fontSize: 11.5, letterSpacing: 1.1, ...theme.font(800) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  tile: {
    width: '48.4%',
    minHeight: 158,
    padding: 14,
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'flex-start',
  },
  tileBg: { position: 'absolute', right: -18, bottom: -14, opacity: 0.14, transform: [{ rotate: '-12deg' }] },
  tileIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  tileName: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, marginTop: 'auto', paddingTop: 12, ...theme.font(800) },
  tileBlurb: { color: 'rgba(255,255,255,0.82)', fontSize: 11.5, lineHeight: 15, marginTop: 2, ...theme.font(600) },
  tileFoot: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', marginTop: 10 },
  tileTrack: { flex: 1, height: 6, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' },
  tileFill: { height: 6, borderRadius: 99, backgroundColor: '#FFFFFF' },
  tileCount: { color: '#FFFFFF', fontSize: 11, lineHeight: 14, ...theme.font(800) },
  list: { gap: 8, marginTop: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
    boxShadow: '0px 10px 20px -18px rgba(11,37,64,0.5)',
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { color: theme.colors.ink, fontSize: 14, lineHeight: 18, ...theme.font(800) },
  rowSub: { fontSize: 11.5, lineHeight: 15, marginTop: 2, ...theme.font(700) },
}));
