// Learn tab (mockup "learn"): how much you've explored, today's card, the four sections and what to
// read next. Every card's text comes from @hc/shared LEARN (checked against the research report).
import { LEARN, LEARN_TYPES, learnOfType, todaysCard, type LearnCard, type LearnType } from '@hc/shared';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Screen, SectionLabel } from '../../components';
import { useLearn } from '../../data/learn';
import { useGoal, useProfile } from '../../data/profile';
import { useHistory } from '../history/useHistory';
import { LEARN_COLORS, LEARN_EMOJI, openCard } from './parts';

const SECTIONS: { type: LearnType; href: Href }[] = [
  { type: 'mf', href: { pathname: '/learn/story/[id]', params: { id: 'mf' } } },
  { type: 'sci', href: '/learn/science' },
  { type: 'tip', href: '/learn/tips' },
  { type: 'ayu', href: '/learn/ayurveda' },
];

/** Well behind the plan for this time of day (by at least one sip): show the kidneys card. */
function useBehind(): boolean {
  const p = useProfile();
  const { goalMl, sipMl } = useGoal();
  const data = useHistory();
  const logged = data.totals(data.today, data.today)[data.today] ?? 0;
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const end = Math.max(p.wakeMin + 60, p.bedMin - 60);
  const share = Math.max(0, Math.min(1, (mins - p.wakeMin) / (end - p.wakeMin)));
  return goalMl * share - logged >= sipMl;
}

export function LearnScreen() {
  const { read } = useLearn();
  const behind = useBehind();
  const today = todaysCard(read, behind);
  const nRead = LEARN.filter((c) => read[c.id]).length;
  const left = LEARN.length - nRead;
  const next = (['sci', 'mf', 'tip', 'ayu'] as LearnType[])
    .map((t) => LEARN.find((c) => c.type === t && !read[c.id] && c.id !== today.id))
    .filter((c): c is LearnCard => !!c)
    .slice(0, 3);

  return (
    <Screen title="Learn">
      <View style={styles.hero}>
        <Gradient angle="diagonal" stops={LEARN_COLORS.mf.grad} />
        <Ring done={nRead} total={LEARN.length} />
        <View style={styles.flex}>
          <AppText variant="small" weight={700} style={styles.heroSmall}>
            Your water wisdom
          </AppText>
          <AppText variant="h2" style={styles.heroTitle}>
            {`${Math.round((nRead / LEARN.length) * 100)}% explored`}
          </AppText>
          <AppText variant="small" style={styles.heroSmall}>
            {left ? `${left} cards to go · 1 min each` : 'You have read every card'}
          </AppText>
        </View>
      </View>

      <SectionLabel>{behind && today.id === 's2' ? 'For you right now' : "Today's card"}</SectionLabel>
      <CardRow card={today} big />

      <SectionLabel>Explore</SectionLabel>
      <View style={styles.grid}>
        {SECTIONS.map(({ type, href }) => {
          const all = learnOfType(type);
          const r = all.filter((c) => read[c.id]).length;
          return <Section key={type} type={type} done={r} total={all.length} onPress={() => router.push(href)} />;
        })}
      </View>

      {next.length ? (
        <>
          <SectionLabel>Up next for you</SectionLabel>
          <View style={styles.list}>
            {next.map((c) => (
              <CardRow key={c.id} card={c} />
            ))}
          </View>
        </>
      ) : null}

      <AppText variant="small" color="ink3" align="center" style={styles.foot}>
        Facts are checked against health bodies and research. Not medical advice.
      </AppText>
    </Screen>
  );
}

function Ring({ done, total }: { done: number; total: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <View style={styles.ring}>
      <Svg width={76} height={76} viewBox="0 0 76 76">
        <Circle cx={38} cy={38} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
        <Circle
          cx={38}
          cy={38}
          r={r}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - done / total)}
          transform="rotate(-90 38 38)"
        />
      </Svg>
      <View style={styles.ringText}>
        <AppText variant="h3" weight={800} style={styles.white}>
          {String(done)}
        </AppText>
        <AppText variant="small" style={styles.heroSmall}>
          {`of ${total}`}
        </AppText>
      </View>
    </View>
  );
}

function Section({
  type,
  done,
  total,
  onPress,
}: {
  type: LearnType;
  done: number;
  total: number;
  onPress: () => void;
}) {
  const col = LEARN_COLORS[type];
  return (
    <Pressable
      style={[styles.section, { backgroundColor: col.soft }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${LEARN_TYPES[type].name}: ${done} of ${total} read`}
    >
      <AppText style={styles.emoji}>{LEARN_EMOJI[type]}</AppText>
      <AppText variant="body" weight={800} style={{ color: col.ink }}>
        {LEARN_TYPES[type].name}
      </AppText>
      <AppText variant="small" color="ink2">
        {LEARN_TYPES[type].blurb}
      </AppText>
      <View style={styles.progRow}>
        <View style={styles.prog}>
          <View style={[styles.progFill, { width: `${(done / total) * 100}%`, backgroundColor: col.ink }]} />
        </View>
        <AppText variant="small" weight={800} style={{ color: col.ink }}>
          {`${done}/${total}`}
        </AppText>
      </View>
    </Pressable>
  );
}

function CardRow({ card, big }: { card: LearnCard; big?: boolean }) {
  const { theme } = useUnistyles();
  const { read } = useLearn();
  const col = LEARN_COLORS[card.type];
  return (
    <Pressable
      style={[styles.row, big && styles.rowBig]}
      onPress={() => openCard(card)}
      accessibilityRole="button"
      accessibilityLabel={`${LEARN_TYPES[card.type].name}: ${card.title}`}
    >
      <View style={[styles.rowIcon, { backgroundColor: col.soft }]}>
        <AppText style={styles.rowEmoji}>{card.emoji ?? LEARN_EMOJI[card.type]}</AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="small" weight={800} style={{ color: col.ink }}>
          {card.type === 'mf' ? 'Myth or fact?' : LEARN_TYPES[card.type].name}
        </AppText>
        <AppText variant="body" weight={800}>
          {card.type === 'mf' ? `“${card.title}”` : card.title}
        </AppText>
        {big && card.short ? (
          <AppText variant="small" color="ink2">
            {card.short.line}
          </AppText>
        ) : null}
      </View>
      {read[card.id] ? (
        <Icon name="check" size={16} color={theme.colors.good} />
      ) : (
        <Icon name="chevron" size={16} color={theme.colors.ink3} />
      )}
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
    borderRadius: theme.radius.xl,
    overflow: 'hidden',
  },
  heroSmall: { color: 'rgba(255,255,255,0.78)' },
  heroTitle: { color: '#FFFFFF', marginVertical: 2 },
  white: { color: '#FFFFFF' },
  ring: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  ringText: { position: 'absolute', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  section: { width: '48%', flexGrow: 1, padding: 14, borderRadius: theme.radius.lg, gap: 2 },
  emoji: { fontSize: 24, lineHeight: 30, marginBottom: 4 },
  progRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  prog: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(11,37,64,0.08)', overflow: 'hidden' },
  progFill: { height: 6, borderRadius: 3 },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  rowBig: { padding: 16 },
  rowIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rowEmoji: { fontSize: 22, lineHeight: 28 },
  foot: { marginTop: 24 },
}));
