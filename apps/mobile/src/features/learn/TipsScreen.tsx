// Tips: habit kit (mockup "ltips"): eight everyday tips as notes. Tap one to add it to your day.
import { learnOfType } from '@hc/shared';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Icon, Screen } from '../../components';
import { markRead, toggleTip, useLearn } from '../../data/learn';
import { LearnBar, Source } from './parts';

const TIPS = learnOfType('tip');
/** mockup TK_COL: note colour, text, accent */
const NOTE = [
  ['#FFF4C2', '#5B4500', '#E0A800'],
  ['#DDF4FF', '#0B3A57', '#0A86B3'],
  ['#E3F9E5', '#0F4D24', '#12A150'],
  ['#FFE4EC', '#6B1230', '#E11D48'],
  ['#EDE9FE', '#3B1C80', '#6D28D9'],
  ['#FFEBD6', '#6B3410', '#EA580C'],
  ['#E0F7F4', '#0F4B45', '#0F766E'],
  ['#F1F5F9', '#1E293B', '#475569'],
] as const;
const TILT = [-1.5, 1.2, -1, 1.5, -1.2, 1, -0.8, 1.2];

export function TipsScreen() {
  const { tips } = useLearn();
  useEffect(() => markRead(...TIPS.map((c) => c.id)), []);
  const n = TIPS.filter((c) => tips[c.id]).length;
  const r = 24;
  const circ = 2 * Math.PI * r;

  return (
    <Screen>
      <LearnBar title="Tips" />
      <View style={styles.hero}>
        <View style={styles.flex}>
          <AppText variant="small" weight={800} color="good">
            Your habit kit
          </AppText>
          <AppText variant="h2">Pick small habits, sip without thinking</AppText>
          <AppText variant="small" color="ink2" style={styles.mt4}>
            Tap a note to add it to your day.
          </AppText>
        </View>
        <View style={styles.ring}>
          <Svg width={60} height={60} viewBox="0 0 60 60">
            <Circle cx={30} cy={30} r={r} fill="none" stroke="rgba(11,37,64,0.08)" strokeWidth={7} />
            <Circle
              cx={30}
              cy={30}
              r={r}
              fill="none"
              stroke="#12A150"
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={`${circ} ${circ}`}
              strokeDashoffset={circ * (1 - n / TIPS.length)}
              transform="rotate(-90 30 30)"
            />
          </Svg>
          <AppText variant="small" weight={800} style={styles.ringText}>
            {`${n}/${TIPS.length}`}
          </AppText>
        </View>
      </View>

      <View style={styles.grid}>
        {TIPS.map((c, i) => {
          const [bg, ink, accent] = NOTE[i % NOTE.length]!;
          const on = !!tips[c.id];
          return (
            <Pressable
              key={c.id}
              onPress={() => toggleTip(c.id)}
              style={[
                styles.note,
                { backgroundColor: bg, transform: [{ rotate: `${TILT[i % TILT.length]}deg` }] },
                on && { borderColor: accent, borderWidth: 2 },
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={c.title}
            >
              <AppText style={styles.emoji}>{c.emoji ?? '💧'}</AppText>
              <AppText variant="body" weight={800} style={{ color: ink }}>
                {c.title}
              </AppText>
              <AppText variant="small" style={[styles.flexText, { color: ink }]}>
                {c.body}
              </AppText>
              <View style={styles.state}>
                {on ? <Icon name="check" size={13} color={accent} /> : null}
                <AppText variant="small" weight={800} style={{ color: accent }}>
                  {on ? 'In my day' : '+ Add to my day'}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      {n ? (
        <View style={styles.done}>
          <AppText variant="body" weight={800} color="good">
            {`${n} habit${n > 1 ? 's' : ''} in your day`}
          </AppText>
          <AppText variant="small" color="ink2">
            Saved on this phone. Reminders will use them once reminders are on.
          </AppText>
        </View>
      ) : null}
      <Source card={TIPS[0]!} />
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  flexText: { flexGrow: 1 },
  mt4: { marginTop: 4 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: theme.radius.xl,
    backgroundColor: '#E7FAF1',
  },
  ring: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  ringText: { position: 'absolute', color: theme.colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  note: {
    width: '47%',
    flexGrow: 1,
    padding: 14,
    borderRadius: 16,
    gap: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emoji: { fontSize: 24, lineHeight: 30 },
  state: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  done: { marginTop: 16, padding: 14, borderRadius: theme.radius.lg, backgroundColor: theme.colors.goodSoft, gap: 2 },
}));
