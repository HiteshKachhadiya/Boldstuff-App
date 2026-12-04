// Science: water lab (mockup "lsci"): one finding at a time, a big number and one line, and the full
// science and its source on request. ?id=s3 opens that finding.
import { learnOfType } from '@hc/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Screen } from '../../components';
import { markRead, useLearn } from '../../data/learn';
import { LEARN_COLORS, LearnBar, Source } from './parts';

const CARDS = learnOfType('sci');
const COL = LEARN_COLORS.sci;

export function ScienceScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { read } = useLearn();
  const [i, setI] = useState(() =>
    Math.max(
      0,
      CARDS.findIndex((c) => c.id === id),
    ),
  );
  const [more, setMore] = useState(false);
  const c = CARDS[i]!;
  useEffect(() => markRead(c.id), [c.id]);
  const go = (k: number) => {
    setI(k);
    setMore(false);
  };
  const nRead = CARDS.filter((x) => read[x.id]).length;

  return (
    <Screen>
      <LearnBar title="Water lab" sub={`${nRead} of ${CARDS.length} explored`} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CARDS.map((x, k) => (
          <Pressable
            key={x.id}
            onPress={() => go(k)}
            style={[styles.chip, k === i && styles.chipOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: k === i }}
          >
            <AppText variant="small" weight={800} style={{ color: k === i ? '#FFFFFF' : COL.ink }}>
              {`${String(k + 1).padStart(2, '0')}${read[x.id] && k !== i ? ' ✓' : ''}`}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.card}>
        <View style={styles.top}>
          <Gradient angle="diagonal" stops={COL.grad} />
          <AppText variant="small" weight={800} style={styles.tag}>
            {`🧪 FINDING ${String(i + 1).padStart(2, '0')}`}
          </AppText>
          <AppText style={styles.big}>{c.short?.big ?? ''}</AppText>
          <AppText variant="body" weight={700} style={styles.label}>
            {c.short?.label ?? ''}
          </AppText>
        </View>
        <View style={styles.inner}>
          <AppText variant="h3" weight={800}>
            {c.title}
          </AppText>
          <AppText variant="body" color="ink2" style={styles.mt6}>
            {c.short?.line ?? c.body}
          </AppText>
          <Pressable
            onPress={() => setMore(!more)}
            style={styles.more}
            accessibilityRole="button"
            accessibilityState={{ expanded: more }}
          >
            <AppText variant="small" weight={800} style={{ color: COL.ink }}>
              {more ? 'Hide the science' : 'Read the science'}
            </AppText>
            <View style={{ transform: [{ rotate: more ? '-90deg' : '90deg' }] }}>
              <Icon name="chevron" size={14} color={COL.ink} />
            </View>
          </Pressable>
          {more ? (
            <>
              <AppText variant="body" color="ink2">
                {c.body}
              </AppText>
              <Source card={c} />
            </>
          ) : null}
        </View>
      </View>

      <View style={styles.nav}>
        <View style={styles.navBtn}>
          <Button title="Previous" variant="secondary" disabled={i === 0} onPress={() => go(i - 1)} />
        </View>
        <View style={styles.navBtn}>
          <Button
            title={i + 1 < CARDS.length ? 'Next finding' : 'Back to Learn'}
            onPress={() => (i + 1 < CARDS.length ? go(i + 1) : router.replace('/learn'))}
          />
        </View>
      </View>
      <AppText variant="small" color="ink3" align="center" style={styles.mt6}>
        Not medical advice. Check with your doctor if you have a health condition.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  chips: { gap: 8, paddingBottom: 12 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: COL.soft,
  },
  chipOn: { backgroundColor: COL.ink },
  card: {
    borderRadius: theme.radius.sheet,
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  top: { padding: 20, overflow: 'hidden' },
  tag: { color: 'rgba(255,255,255,0.8)', letterSpacing: 0.8 },
  big: { color: '#FFFFFF', fontSize: 36, lineHeight: 44, marginTop: 10, fontFamily: theme.type.h1.fontFamily },
  label: { color: 'rgba(255,255,255,0.85)' },
  inner: { padding: 18 },
  mt6: { marginTop: 6 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 12 },
  nav: { flexDirection: 'row', gap: 10, marginTop: 16 },
  navBtn: { flex: 1 },
}));
