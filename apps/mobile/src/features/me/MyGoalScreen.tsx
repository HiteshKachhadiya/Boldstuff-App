// My goal (mockup "sgoal", GOAL-01 / GOAL-03): the daily goal, how it was worked out part by part,
// a way to change it (within the admin's limits) and back to the suggestion, and the sip size.
// "Why this number" uses only Confirmed claims from the research report.
import { fmtMl, goalAdjFor, goalParts, suggestedSip, type Profile } from '@hc/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Screen } from '../../components';
import { useConfig } from '../../data/config';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { GoalSlider } from './GoalSlider';
import { BackBar } from './parts';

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
  const [drag, setDrag] = useState<number | null>(null);
  const shownGoal = drag ?? goalMl;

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

      <View style={styles.gh}>
        <Gradient
          stops={[
            [0, '#E6F7FC'],
            [1, '#FFFFFF'],
          ]}
        />
        <AppText style={styles.lbl}>DAILY GOAL · AN ESTIMATE</AppText>
        <AppText style={styles.n}>
          {fmtMl(shownGoal)}
          <AppText style={styles.nSmall}> ml</AppText>
        </AppText>
        <AppText style={styles.sb}>{`About ${Math.ceil(shownGoal / sipMl)} sips of ${sipMl} ml`}</AppText>
        <View style={[styles.tag, shownGoal !== suggestedMl && styles.tagC]}>
          <AppText style={[styles.tagText, shownGoal !== suggestedMl && styles.tagTextC]}>
            {shownGoal === suggestedMl
              ? '✓ Suggested for you'
              : `${shownGoal > suggestedMl ? '+' : '−'}${fmtMl(Math.abs(shownGoal - suggestedMl))} ml vs suggested ${fmtMl(suggestedMl)}`}
          </AppText>
        </View>
        <GoalSlider
          value={shownGoal}
          min={minMl}
          max={maxMl}
          suggested={suggestedMl}
          onChange={setDrag}
          onCommit={(ml) => {
            setDrag(null);
            setGoal(ml);
          }}
        />
      </View>

      <View style={[styles.card, styles.mt16]}>
        <AppText style={styles.ch}>How we got this number</AppText>
        <View style={styles.stack}>
          {shown.map((r) => (
            <View key={r.label} style={{ flex: r.ml, backgroundColor: r.color }} />
          ))}
        </View>
        {rows.map((r, i) => (
          <View key={r.label} style={styles.br}>
            <View style={[styles.swatch, { backgroundColor: r.color }]} />
            <View style={styles.flex}>
              <AppText style={styles.k}>{r.label}</AppText>
              <AppText style={styles.kSmall}>{r.sub}</AppText>
            </View>
            <AppText style={styles.brB}>
              {`${i > 0 && r.ml > 0 ? '+' : r.ml < 0 ? '−' : ''}${fmtMl(Math.abs(r.ml))} ml`}
            </AppText>
          </View>
        ))}
        <View style={[styles.br, styles.tot]}>
          <AppText style={[styles.k, styles.flex]}>Your daily goal</AppText>
          <AppText style={styles.brB}>{`${fmtMl(goalMl)} ml`}</AppText>
        </View>
        {clipped ? <AppText style={styles.xs}>{`Kept between ${fmtMl(minMl)} and ${fmtMl(maxMl)} ml.`}</AppText> : null}
        <Pressable style={styles.q} onPress={() => router.push('/me/profile')} accessibilityRole="button">
          <View style={styles.qTi}>
            <Icon name="user" size={16} color="#0A8FBF" />
          </View>
          <AppText style={styles.qB}>Change weight, activity or health</AppText>
          <AppText style={styles.qGo}>Profile ›</AppText>
        </Pressable>
      </View>

      <View style={[styles.card, styles.mt12]}>
        <View style={styles.chRow}>
          <AppText style={styles.ch}>Sip size</AppText>
          <AppText style={styles.chSmall}>{p.sipMl === null ? 'worked out for you' : 'set by you'}</AppText>
        </View>
        <View style={styles.seg}>
          {[0, 150, 200, 250].map((v) => {
            const on = v === 0 ? p.sipMl === null : p.sipMl === v;
            return (
              <Pressable
                key={v}
                onPress={() => setProfile({ sipMl: v === 0 ? null : v } as Partial<Profile>)}
                style={[styles.segBtn, on && styles.segOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <AppText style={[styles.segText, on && styles.segTextOn]}>{v === 0 ? 'Auto' : `${v} ml`}</AppText>
                <AppText style={[styles.segSmall, on && styles.segSmallOn]}>
                  {v === 0 ? `${autoSip} ml` : `${Math.ceil(goalMl / v)} sips`}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText style={styles.xs}>One tap logs this much. 250 ml is the most per sip.</AppText>
      </View>

      <View style={[styles.card, styles.mt12]}>
        <View style={styles.chRow}>
          <Icon name="info" size={16} color={theme.colors.ink} />
          <AppText style={styles.ch}>Why this number</AppText>
        </View>
        <View style={styles.why}>
          <Bullet
            parts={[
              "It's an ",
              ['estimate, not a medical rule'],
              '. Health bodies give amounts by sex and age: roughly ',
              ['2.0 to 3.0 L a day from drinks for men'],
              ' and ',
              ['1.6 to 2.2 L for women'],
              '.',
            ]}
          />
          <Bullet
            parts={[
              'Weight only nudges it a little. ',
              ['No official body gives a "ml per kg" rule'],
              ' for healthy adults, so we stop counting at 100 kg.',
            ]}
          />
          <Bullet
            parts={[
              ['More is not always better.'],
              ' Healthy kidneys clear only about ',
              ['0.8 to 1 litre an hour'],
              ". That's why we go sip by sip.",
            ]}
          />
        </View>
        {health ? (
          <View style={styles.note}>
            <Icon name="info" size={16} color="#D97706" />
            <AppText style={styles.noteText}>
              {'You told us about a health condition. '}
              <AppText style={styles.bold}>Check your daily amount with your doctor</AppText>
              {', and set it here.'}
            </AppText>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const ACTIVITY = { low: 'Mostly sitting', moderate: 'Somewhat active', high: 'Very active' } as const;

function Bullet({ parts }: { parts: (string | [string])[] }) {
  return (
    <View style={styles.li}>
      <View style={styles.dot} />
      <AppText style={styles.liText}>
        {parts.map((x, i) =>
          typeof x === 'string' ? (
            x
          ) : (
            <AppText key={i} style={[styles.liText, styles.bold]}>
              {x[0]}
            </AppText>
          ),
        )}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  gh: {
    borderRadius: 28,
    paddingVertical: 20,
    paddingHorizontal: 18,
    alignItems: 'center',
    overflow: 'hidden',
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  lbl: { color: theme.colors.ink3, fontSize: 11.5, letterSpacing: 0.9, ...theme.font(800) },
  n: { color: theme.colors.ink, fontSize: 46, lineHeight: 52, letterSpacing: -1.4, marginTop: 8, ...theme.font(800) },
  nSmall: { color: theme.colors.ink3, fontSize: 17, letterSpacing: 0, ...theme.font(700) },
  sb: { color: theme.colors.ink2, fontSize: 13, marginTop: 6, ...theme.font(700) },
  tag: {
    marginTop: 10,
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 99,
    backgroundColor: '#E3F6EA',
    justifyContent: 'center',
  },
  tagC: { backgroundColor: '#EEE9FE' },
  tagText: { color: '#0F7A3D', fontSize: 11.5, ...theme.font(800) },
  tagTextC: { color: '#5B21B6' },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 16,
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  ch: { color: theme.colors.ink, fontSize: 15, ...theme.font(800) },
  chRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chSmall: { marginLeft: 'auto', color: theme.colors.ink3, fontSize: 11.5, ...theme.font(700) },
  stack: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 99,
    overflow: 'hidden',
    gap: 2,
    marginTop: 12,
    marginBottom: 6,
  },
  br: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: theme.colors.line,
  },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  k: { color: theme.colors.ink, fontSize: 13.5, ...theme.font(700) },
  kSmall: { color: theme.colors.ink3, fontSize: 11.5, ...theme.font(600) },
  brB: { color: theme.colors.ink, fontSize: 13.5, ...theme.font(800) },
  tot: {
    borderBottomWidth: 0,
    borderTopWidth: 1.5,
    borderStyle: 'solid',
    borderTopColor: theme.colors.ink,
    marginTop: 4,
    paddingTop: 11,
  },
  xs: { color: theme.colors.ink3, fontSize: 12, lineHeight: 17, marginTop: 8, ...theme.font(600) },
  q: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  qTi: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#E0F4FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qB: { flex: 1, color: theme.colors.ink, fontSize: 14, ...theme.font(800) },
  qGo: { color: theme.colors.accent, fontSize: 13, ...theme.font(800) },
  seg: { flexDirection: 'row', gap: 6, marginTop: 10 },
  segBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 13,
    backgroundColor: '#F2F6F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segOn: { backgroundColor: theme.colors.ink },
  segText: { color: theme.colors.ink2, fontSize: 12.5, lineHeight: 15, ...theme.font(800) },
  segTextOn: { color: '#FFFFFF' },
  segSmall: { color: theme.colors.ink3, fontSize: 10.5, lineHeight: 13, ...theme.font(700) },
  segSmallOn: { color: '#9DB8CA' },
  why: { marginTop: 10, gap: 8 },
  li: { flexDirection: 'row', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#0A9CC7', marginTop: 7 },
  liText: { flex: 1, color: theme.colors.ink2, fontSize: 13, lineHeight: 19.5, ...theme.font(500) },
  bold: { color: theme.colors.ink, ...theme.font(800) },
  note: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
    marginTop: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#FFF6E8',
  },
  noteText: { flex: 1, color: theme.colors.ink2, fontSize: 12.5, lineHeight: 18, ...theme.font(500) },
}));
