// Ayurveda: then and now (mockup "layu"): each teaching with its verse, what the old texts say next
// to what science says, and whether science agrees or only partly. Tradition, not medical advice.
import { learnOfType } from '@hc/shared';
import { useEffect } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient, Screen } from '../../components';
import { markRead } from '../../data/learn';
import { LEARN_COLORS, LearnBar, Source } from './parts';

const CARDS = learnOfType('ayu');
const COL = LEARN_COLORS.ayu;

export function AyurvedaScreen() {
  useEffect(() => markRead(...CARDS.map((c) => c.id)), []);
  return (
    <Screen>
      <LearnBar title="Ayurveda" />
      <View style={styles.hero}>
        <Gradient angle="diagonal" stops={COL.grad} />
        <AppText style={styles.lotus}>🪷</AppText>
        <AppText variant="small" weight={800} style={styles.heroSmall}>
          ANCIENT WISDOM
        </AppText>
        <AppText variant="h2" style={styles.heroTitle}>
          Old texts, new science
        </AppText>
      </View>

      {CARDS.map((c, k) => {
        const partly = /partly agrees/i.test(c.body);
        return (
          <View key={c.id} style={styles.page}>
            <View style={styles.titleRow}>
              <AppText style={styles.num}>{['I', 'II', 'III', 'IV'][k] ?? String(k + 1)}</AppText>
              <AppText style={styles.icon}>{c.emoji ?? '🌿'}</AppText>
              <AppText variant="h3" weight={800} style={styles.flex}>
                {c.title}
              </AppText>
            </View>
            {c.verse ? (
              <View style={styles.verse}>
                <AppText variant="body" weight={700} style={styles.verseText}>
                  {`“${c.verse}”`}
                </AppText>
                <AppText variant="small" color="ink3">
                  Sanskrit verse
                </AppText>
              </View>
            ) : null}
            <View style={styles.compare}>
              <View style={[styles.side, { backgroundColor: COL.soft }]}>
                <AppText variant="small" weight={800} style={{ color: COL.ink }}>
                  📜 The texts
                </AppText>
                <AppText variant="small" color="ink2">
                  {c.then ?? ''}
                </AppText>
              </View>
              <View style={[styles.side, { backgroundColor: '#E3F7F7' }]}>
                <AppText variant="small" weight={800} style={{ color: '#0E7490' }}>
                  🔬 Science
                </AppText>
                <AppText variant="small" color="ink2">
                  {c.now ?? ''}
                </AppText>
              </View>
            </View>
            <AppText variant="small" weight={800} color={partly ? 'warn' : 'good'} style={styles.agree}>
              {partly ? '≈ Science partly agrees' : '✓ Science agrees'}
            </AppText>
            <AppText variant="small" color="ink2">
              {c.body}
            </AppText>
            <Source card={c} />
          </View>
        );
      })}
      <AppText variant="small" color="ink3" align="center" style={styles.note}>
        Tradition, not medical advice.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  hero: { padding: 20, borderRadius: theme.radius.xl, overflow: 'hidden', alignItems: 'center' },
  lotus: { fontSize: 40, lineHeight: 48 },
  heroSmall: { color: 'rgba(255,255,255,0.8)', letterSpacing: 0.8, marginTop: 6 },
  heroTitle: { color: '#FFFFFF', marginTop: 2 },
  page: {
    marginTop: 14,
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: '#FFFBF3',
    borderWidth: 1,
    borderColor: '#F3E3C3',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  num: { color: COL.ink, fontSize: 14, lineHeight: 20, fontFamily: theme.type.h3.fontFamily, minWidth: 22 },
  icon: { fontSize: 20, lineHeight: 26 },
  verse: { marginTop: 12, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F3E3C3' },
  verseText: { color: COL.ink, fontStyle: 'italic' },
  compare: { flexDirection: 'row', gap: 8, marginTop: 12 },
  side: { flex: 1, padding: 10, borderRadius: theme.radius.md, gap: 4 },
  agree: { marginTop: 10, marginBottom: 4 },
  note: { marginTop: 20 },
}));
