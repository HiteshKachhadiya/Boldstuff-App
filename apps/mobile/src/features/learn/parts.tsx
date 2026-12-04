// Shared pieces for the Learn screens: colours per category, the top bar and the source line.
import type { LearnCard, LearnType } from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Icon } from '../../components';

/** mockup LN_T: text colour, soft background, gradient */
export const LEARN_COLORS: Record<LearnType, { ink: string; soft: string; grad: [number, string][] }> = {
  mf: {
    ink: '#0A86B3',
    soft: '#E6F6FC',
    grad: [
      [0, '#0B2540'],
      [0.55, '#0E4466'],
      [1, '#0A86B3'],
    ],
  },
  sci: {
    ink: '#0E7490',
    soft: '#E3F7F7',
    grad: [
      [0, '#083344'],
      [0.6, '#0E7490'],
      [1, '#14B8A6'],
    ],
  },
  tip: {
    ink: '#047857',
    soft: '#E7FAF1',
    grad: [
      [0, '#064E3B'],
      [0.6, '#047857'],
      [1, '#10B981'],
    ],
  },
  ayu: {
    ink: '#B45309',
    soft: '#FFF4E0',
    grad: [
      [0, '#78350F'],
      [0.6, '#B45309'],
      [1, '#F59E0B'],
    ],
  },
};

export const LEARN_EMOJI: Record<LearnType, string> = { mf: '🤔', sci: '🧪', tip: '💪', ayu: '🪷' };

/** Where each card opens: myth or fact as a quiz, the rest on their own screens. */
export function openCard(c: LearnCard) {
  if (c.type === 'mf') router.push({ pathname: '/learn/story/[id]', params: { id: c.id } });
  else if (c.type === 'sci') router.push({ pathname: '/learn/science', params: { id: c.id } });
  else if (c.type === 'tip') router.push('/learn/tips');
  else router.push('/learn/ayurveda');
}

export function LearnBar({ title, sub }: { title: string; sub?: string }) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.bar}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/learn'))}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={styles.back}
      >
        <View style={styles.flip}>
          <Icon name="chevron" size={18} color={theme.colors.ink} />
        </View>
      </Pressable>
      <View style={styles.flex}>
        <AppText variant="h3" weight={800} accessibilityRole="header">
          {title}
        </AppText>
        {sub ? (
          <AppText variant="small" color="ink3">
            {sub}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const CONFIDENCE = { ok: 'Backed by research', part: 'Partly backed by research', tip: 'Everyday advice' } as const;

export function Source({ card }: { card: LearnCard }) {
  return (
    <View style={styles.src}>
      <AppText variant="small" weight={800} color={card.confidence === 'ok' ? 'good' : 'ink2'}>
        {CONFIDENCE[card.confidence]}
      </AppText>
      <AppText variant="small" color="ink3">
        {`Source: ${card.source}`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flip: { transform: [{ rotate: '180deg' }] },
  src: { marginTop: 12, gap: 2 },
}));
