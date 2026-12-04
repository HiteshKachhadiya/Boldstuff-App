// Myth or Fact (mockup "lstory" for myths): one statement at a time. Pick Myth or Fact, then see the
// answer with its source. Opened with ?id=mf (first unread) or a card id.
import { learnOfType } from '@hc/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Screen } from '../../components';
import { markRead, useLearn } from '../../data/learn';
import { LEARN_COLORS, LearnBar, Source } from './parts';

const CARDS = learnOfType('mf');
const COL = LEARN_COLORS.mf;

export function MythFactScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { read } = useLearn();
  const [i, setI] = useState(() => {
    const at = CARDS.findIndex((c) => c.id === id);
    if (at >= 0) return at;
    const unread = CARDS.findIndex((c) => !read[c.id]);
    return unread >= 0 ? unread : 0;
  });
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const c = CARDS[i];

  if (!c) {
    const right = CARDS.filter((x) => picked[x.id] === x.fact).length;
    const tried = CARDS.filter((x) => x.id in picked).length;
    return (
      <Screen>
        <LearnBar title="Myth or Fact" sub="All done" />
        <View style={styles.done}>
          <AppText style={styles.trophy}>🏆</AppText>
          <AppText variant="h2" align="center">
            {`All ${CARDS.length} myth or fact cards done`}
          </AppText>
          {tried ? (
            <AppText variant="body" color="ink2" align="center">
              {`You got ${right} of ${tried} right this time.`}
            </AppText>
          ) : null}
          <View style={styles.buttons}>
            <Button title="Next: Science" onPress={() => router.replace('/learn/science')} />
            <Button title="Back to Learn" variant="ghost" onPress={() => router.replace('/learn')} />
          </View>
        </View>
      </Screen>
    );
  }

  const answer = picked[c.id];
  const shown = answer !== undefined;
  const pick = (fact: boolean) => {
    setPicked((p) => ({ ...p, [c.id]: fact }));
    markRead(c.id);
  };

  return (
    <Screen>
      <LearnBar title="Myth or Fact" sub={`Card ${i + 1} of ${CARDS.length}`} />
      <View style={styles.progress}>
        <View style={[styles.progressFill, { width: `${((i + 1) / CARDS.length) * 100}%` }]} />
      </View>

      <View style={styles.card}>
        <Gradient angle="diagonal" stops={COL.grad} />
        <AppText variant="small" weight={800} style={styles.kicker}>
          MYTH OR FACT?
        </AppText>
        <AppText variant="h2" style={styles.question}>
          {`“${c.title}”`}
        </AppText>
      </View>

      {shown ? (
        <View style={styles.answer}>
          <View style={styles.verdictRow}>
            <View style={[styles.verdict, { backgroundColor: c.fact ? '#E3F6EA' : '#FDE8E8' }]}>
              <Icon name={c.fact ? 'check' : 'close'} size={14} color={c.fact ? '#12A150' : '#D93B3B'} />
              <AppText variant="small" weight={800} style={{ color: c.fact ? '#0F7A3D' : '#B42323' }}>
                {c.fact ? "It's a fact" : "It's a myth"}
              </AppText>
            </View>
            <AppText variant="small" weight={800} color={answer === c.fact ? 'good' : 'ink3'}>
              {answer === c.fact ? 'You got it' : 'Not quite'}
            </AppText>
          </View>
          <AppText variant="body" color="ink2" style={styles.body}>
            {c.body}
          </AppText>
          <Source card={c} />
          <View style={styles.buttons}>
            <Button title={i + 1 < CARDS.length ? 'Next card' : 'Finish'} onPress={() => setI(i + 1)} />
          </View>
        </View>
      ) : (
        <View style={styles.pickWrap}>
          <AppText variant="body" color="ink2" align="center">
            What do you think?
          </AppText>
          <View style={styles.pick}>
            <PickButton label="Myth" onPress={() => pick(false)} />
            <PickButton label="Fact" onPress={() => pick(true)} />
          </View>
        </View>
      )}
    </Screen>
  );
}

function PickButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.pickBtn} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <AppText variant="h3" weight={800} style={{ color: COL.ink }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  progress: { height: 6, borderRadius: 3, backgroundColor: theme.colors.surface2, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: COL.ink },
  card: { marginTop: 14, padding: 22, minHeight: 190, borderRadius: theme.radius.sheet, overflow: 'hidden' },
  kicker: { color: 'rgba(255,255,255,0.75)', letterSpacing: 0.8 },
  question: { color: '#FFFFFF', marginTop: 12 },
  pickWrap: { marginTop: 22, gap: 12 },
  pick: { flexDirection: 'row', gap: 10 },
  pickBtn: {
    flex: 1,
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: theme.radius.lg,
    backgroundColor: COL.soft,
    borderWidth: 1.5,
    borderColor: 'rgba(10,134,179,0.25)',
  },
  answer: {
    marginTop: 14,
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  verdictRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  verdict: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: theme.radius.pill,
  },
  body: { marginTop: 10 },
  buttons: { marginTop: 16, gap: 8, alignSelf: 'stretch' },
  done: { alignItems: 'center', gap: 10, marginTop: 30 },
  trophy: { fontSize: 56, lineHeight: 68 },
}));
