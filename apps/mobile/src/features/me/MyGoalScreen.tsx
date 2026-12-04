// My goal (mockup "sgoal", GOAL-01 / GOAL-03): the daily goal, how it was worked out part by part,
// a way to change it (within the admin's limits) and back to the suggestion, and the sip size.
// "Why this number" uses only Confirmed claims from the research report.
import { fmtMl, goalAdjFor, goalParts, suggestedSip, type Profile } from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Card, Icon, Note, Screen, SectionLabel } from '../../components';
import { useConfig } from '../../data/config';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { Chips } from '../setup/Fields';
import { BackBar } from './parts';

const STEP = 50;

export function MyGoalScreen() {
  const { theme } = useUnistyles();
  const p = useProfile();
  const { settings } = useConfig();
  const { goalMl, suggestedMl, sipMl, slots } = useGoal();
  const parts = goalParts(p, settings);
  const minMl = Number(settings['goal.minMl']);
  const maxMl = Number(settings['goal.maxMl']);
  const changedByYou = goalMl - suggestedMl;
  const autoSip = suggestedSip(goalMl, slots);

  const setGoal = (ml: number) =>
    setProfile({ goalAdjMl: goalAdjFor(p, settings, Math.max(minMl, Math.min(maxMl, ml))) });

  const rows: { color: string; label: string; sub: string; ml: number }[] = [
    {
      color: '#0A9CC7',
      label:
        p.gender === 'Male'
          ? 'Starting point · men'
          : p.gender === 'Female'
            ? 'Starting point · women'
            : 'Starting point',
      sub: 'From drinks, per health bodies',
      ml: parts.base,
    },
    {
      color: '#7DD3EA',
      label: `Your weight · ${p.weightKg} kg`,
      sub: parts.weight ? `Small nudge${p.weightKg > 100 ? ', stops at 100 kg' : ''}` : 'No change',
      ml: parts.weight,
    },
    { color: '#7C3AED', label: 'Activity', sub: ACTIVITY[p.activity], ml: parts.activity },
  ];
  if (parts.life)
    rows.push({
      color: '#E11D48',
      label: p.conditions.includes('Breastfeeding') ? 'Breastfeeding' : 'Pregnancy',
      sub: 'EFSA',
      ml: parts.life,
    });
  if (changedByYou) rows.push({ color: '#F59E0B', label: 'Your change', sub: 'Set by you', ml: changedByYou });
  const shown = rows.filter((r) => r.ml > 0);
  const clipped = goalMl !== Math.round((parts.raw + p.goalAdjMl) / 10) * 10;
  const health = p.conditions.length > 0;

  return (
    <Screen>
      <BackBar title="My goal" />

      <Card style={styles.hero}>
        <AppText variant="label" weight={800} align="center">
          Daily goal · an estimate
        </AppText>
        <View style={styles.stepRow}>
          <StepButton
            icon="minus"
            label={`${STEP} ml less`}
            disabled={goalMl <= minMl}
            onPress={() => setGoal(goalMl - STEP)}
          />
          <AppText variant="hero" weight={800} align="center" style={styles.big}>
            {fmtMl(goalMl)}
            <AppText variant="h3" color="ink3">
              {' '}
              ml
            </AppText>
          </AppText>
          <StepButton
            icon="plus"
            label={`${STEP} ml more`}
            disabled={goalMl >= maxMl}
            onPress={() => setGoal(goalMl + STEP)}
          />
        </View>
        <AppText variant="body" color="ink2" align="center">
          {`About ${Math.ceil(goalMl / sipMl)} sips of ${sipMl} ml`}
        </AppText>
        {changedByYou ? (
          <Pressable onPress={() => setProfile({ goalAdjMl: 0 })} style={styles.reset} accessibilityRole="button">
            <AppText variant="small" weight={800} color="accentDeep" align="center">
              {`Back to suggested (${fmtMl(suggestedMl)} ml)`}
            </AppText>
          </Pressable>
        ) : (
          <AppText variant="small" color="ink3" align="center" style={styles.reset}>
            This is the suggested goal
          </AppText>
        )}
        <AppText variant="small" color="ink3" align="center">
          {`Between ${fmtMl(minMl)} and ${fmtMl(maxMl)} ml`}
        </AppText>
      </Card>

      <SectionLabel>How we got this number</SectionLabel>
      <Card>
        <View style={styles.stack}>
          {shown.map((r) => (
            <View key={r.label} style={{ flex: r.ml, backgroundColor: r.color }} />
          ))}
        </View>
        {rows.map((r, i) => (
          <View key={r.label} style={styles.part}>
            <View style={[styles.swatch, { backgroundColor: r.color }]} />
            <View style={styles.flex}>
              <AppText variant="body" weight={700}>
                {r.label}
              </AppText>
              <AppText variant="small" color="ink3">
                {r.sub}
              </AppText>
            </View>
            <AppText variant="body" weight={800}>
              {`${i > 0 && r.ml > 0 ? '+' : r.ml < 0 ? '−' : ''}${fmtMl(Math.abs(r.ml))} ml`}
            </AppText>
          </View>
        ))}
        <View style={[styles.part, styles.total]}>
          <AppText variant="body" weight={800} style={styles.flex}>
            Your daily goal
          </AppText>
          <AppText variant="body" weight={800}>
            {fmtMl(goalMl)} ml
          </AppText>
        </View>
        {clipped ? (
          <AppText variant="small" color="ink3" style={styles.mt8}>
            {`Kept between ${fmtMl(minMl)} and ${fmtMl(maxMl)} ml.`}
          </AppText>
        ) : null}
        <Pressable style={styles.link} onPress={() => router.push('/me/profile')} accessibilityRole="button">
          <AppText variant="body" weight={800} color="accentDeep" style={styles.flex}>
            Change weight, activity or health
          </AppText>
          <Icon name="chevron" size={16} color={theme.colors.accentDeep} />
        </Pressable>
      </Card>

      <SectionLabel>{p.sipMl === null ? 'Sip size · worked out for you' : 'Sip size · set by you'}</SectionLabel>
      <Chips<number>
        options={[
          { value: 0, label: 'Auto', hint: `${autoSip} ml` },
          ...[150, 200, 250].map((v) => ({ value: v, label: `${v} ml`, hint: `${Math.ceil(goalMl / v)} sips` })),
        ]}
        isOn={(v) => (v === 0 ? p.sipMl === null : p.sipMl === v)}
        onPress={(v) => setProfile({ sipMl: v === 0 ? null : v } as Partial<Profile>)}
      />
      <AppText variant="small" color="ink3" style={styles.mt8}>
        One tap logs this much. 250 ml is the most per sip.
      </AppText>

      <SectionLabel>Why this number</SectionLabel>
      <Card style={styles.why}>
        <Bullet>
          {
            "It's an estimate, not a medical rule. Health bodies give amounts by sex and age: roughly 2.0 to 3.0 L a day from drinks for men and 1.6 to 2.2 L for women."
          }
        </Bullet>
        <Bullet>
          {
            'Weight only nudges it a little. No official body gives a "ml per kg" rule for healthy adults, so we stop counting at 100 kg.'
          }
        </Bullet>
        <Bullet>
          {
            "More is not always better. Healthy kidneys clear only about 0.8 to 1 litre an hour. That's why we go sip by sip."
          }
        </Bullet>
        {health ? (
          <Note tone="warn" icon="info">
            You told us about a health condition. Check your daily amount with your doctor, and set it here.
          </Note>
        ) : null}
      </Card>
    </Screen>
  );
}

const ACTIVITY = { low: 'Mostly sitting', moderate: 'Somewhat active', high: 'Very active' } as const;

function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'minus' | 'plus';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const { theme } = useUnistyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={6}
      style={[styles.step, disabled && styles.off]}
    >
      <Icon name={icon} size={20} color={theme.colors.ink} />
    </Pressable>
  );
}

function Bullet({ children }: { children: string }) {
  return (
    <View style={styles.bullet}>
      <View style={styles.dot} />
      <AppText variant="small" color="ink2" style={styles.flex}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  hero: { gap: 6, alignItems: 'stretch' },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 4 },
  big: { fontSize: 44, lineHeight: 54 },
  step: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.35 },
  reset: { marginTop: 4, paddingVertical: 4 },
  stack: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginBottom: 8 },
  part: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  total: { borderTopWidth: 1, borderTopColor: theme.colors.line, marginTop: 4 },
  link: { flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingVertical: 6 },
  mt8: { marginTop: 8 },
  why: { gap: 10 },
  bullet: { flexDirection: 'row', gap: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.colors.accent, marginTop: 7 },
}));
