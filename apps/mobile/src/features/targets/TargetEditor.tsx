// Add or edit a time target (mockup ttDraw): name, start and end, amount, days and reminders, with a
// preview on the day's timeline. The rules (30 min, about 1 L an hour, no overlap, a day) block Save
// and say why, with a one-tap fix when there is one.
import {
  EVERY_DAY,
  fmtClock,
  TT_ML_RANGE,
  TT_NAMES,
  ttDaysLabel,
  ttDuration,
  ttProblem,
  WEEKDAYS,
  WEEKEND,
  type TimeTarget,
  type TtProblem,
} from '@hc/shared';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Icon, Switch } from '../../components';
import { fmtL2, tx } from './util';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const T = (m: number) => fmtClock(m).replace(':00', '');
const wrap = (m: number) => ((m % 1440) + 1440) % 1440;
const fmtDur = (m: number) =>
  m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`;

function problemText(p: TtProblem): { text: string; fix?: string } {
  if (p.kind === 'short') return { text: 'A time target needs at least 30 minutes.' };
  if (p.kind === 'tooMuch')
    return {
      text: `That's more than about 1 litre an hour. Your kidneys can clear only about 0.8 to 1 litre an hour, so keep this window at ${fmtL2(p.maxMl)} or less, or make it longer.`,
      fix: `Set ${fmtL2(p.maxMl)}`,
    };
  if (p.kind === 'noDays') return { text: 'Pick at least one day.' };
  return {
    text: `This overlaps ${p.with.name} (${T(p.with.startMin)} – ${T(p.with.endMin)}). Time targets can't overlap.`,
    fix: p.fixStartMin !== null ? `Start at ${T(p.fixStartMin)}` : undefined,
  };
}

export function TargetEditor({
  draft,
  list,
  color,
  sipMl,
  onSave,
  onDelete,
  onCancel,
}: {
  draft: TimeTarget;
  list: TimeTarget[];
  color: string;
  sipMl: number;
  onSave: (t: TimeTarget) => void;
  onDelete: (t: TimeTarget) => void;
  onCancel: () => void;
}) {
  const [t, setT] = useState<TimeTarget>(draft);
  const isNew = !list.some((x) => x.id === draft.id);
  const set = (patch: Partial<TimeTarget>) => setT((x) => ({ ...x, ...patch }));
  const dur = ttDuration(t);
  const sips = Math.max(1, Math.ceil(t.ml / sipMl));
  const problem = ttProblem(t, list);
  const msg = problem ? problemText(problem) : null;
  const names = TT_NAMES.includes(t.name) ? TT_NAMES : [...TT_NAMES, t.name];
  const setMl = (v: number) => set({ ml: Math.max(TT_ML_RANGE[0], Math.min(TT_ML_RANGE[1], Math.round(v / 50) * 50)) });
  const others = list.filter((o) => o.id !== t.id && o.on && o.days.some((d) => t.days.includes(d)));
  const end = (x: TimeTarget) => (x.startMin < x.endMin ? x.endMin : 1440);

  return (
    <View>
      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <AppText style={styles.h2}>{isNew ? 'New time target' : 'Edit time target'}</AppText>
        <AppText style={styles.sm}>A smaller target inside your day. Your daily goal stays the same.</AppText>

        <View style={[styles.pv, { borderColor: `${color}40`, backgroundColor: `${color}0F` }]}>
          <View style={styles.t1}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <AppText style={styles.pvName}>{t.name}</AppText>
            <AppText style={[styles.pvAm, { color }]}>{fmtL2(t.ml)}</AppText>
          </View>
          <AppText
            style={styles.t2}
          >{`${T(t.startMin)} – ${T(t.endMin)} · ${ttDaysLabel(t.days) || 'No days'}`}</AppText>
          <View style={styles.tl}>
            <View style={styles.tr} />
            {others.map((o) => (
              <View
                key={o.id}
                style={[styles.o, { left: `${tx(o.startMin)}%`, width: `${tx(end(o)) - tx(o.startMin)}%` }]}
              />
            ))}
            <View
              style={[
                styles.me,
                {
                  left: `${tx(t.startMin)}%`,
                  width: `${Math.max(1.5, tx(end(t)) - tx(t.startMin))}%`,
                  backgroundColor: problem?.kind === 'overlap' ? '#E5584A' : color,
                },
              ]}
            />
            {(
              [
                [360, '6a'],
                [720, '12p'],
                [1080, '6p'],
                [1440, '12a'],
              ] as const
            ).map(([m, l]) => (
              <AppText key={m} style={[styles.hr, { left: `${tx(m)}%` }]}>
                {l}
              </AppText>
            ))}
          </View>
        </View>

        <AppText style={styles.sec}>NAME</AppText>
        <View style={styles.wrapRow}>
          {names.map((n) => (
            <Chip key={n} label={n} on={t.name === n} onPress={() => set({ name: n })} />
          ))}
        </View>

        <AppText style={styles.sec}>TIME</AppText>
        <View style={styles.time}>
          <TimeBox label="Starts" min={t.startMin} onStep={(d) => set({ startMin: wrap(t.startMin + d) })} />
          <View style={styles.dur}>
            <Icon name="chevron" size={14} color="#8DA0B2" />
            <AppText style={styles.durText}>{fmtDur(dur)}</AppText>
          </View>
          <TimeBox label="Ends" min={t.endMin} onStep={(d) => set({ endMin: wrap(t.endMin + d) })} />
        </View>
        {t.endMin <= t.startMin ? <AppText style={styles.xs}>Goes past midnight</AppText> : null}

        <AppText style={styles.sec}>TARGET</AppText>
        <AppText style={styles.amt}>
          {t.ml.toLocaleString('en-IN')}
          <AppText style={styles.amtS}> ml</AppText>
        </AppText>
        <View style={styles.stepRow}>
          <Round icon="minus" label="Less" onPress={() => setMl(t.ml - 50)} />
          <View style={styles.wrapRow}>
            {[500, 750, 1000, 1500].map((v) => (
              <Chip key={v} label={fmtL2(v)} on={t.ml === v} onPress={() => setMl(v)} />
            ))}
          </View>
          <Round icon="plus" label="More" onPress={() => setMl(t.ml + 50)} />
        </View>
        <View style={styles.pace}>
          <Icon name="drop" size={14} color="#0A86B3" />
          <AppText
            style={styles.paceText}
          >{`≈ ${sips} sips of ${sipMl} ml · one every ${fmtDur(Math.round(dur / sips))}`}</AppText>
        </View>

        <View style={styles.secRow}>
          <AppText style={styles.sec}>DAYS</AppText>
          <View style={styles.presets}>
            {(
              [
                ['Weekdays', WEEKDAYS],
                ['Every day', EVERY_DAY],
                ['Weekends', WEEKEND],
              ] as const
            ).map(([n, d]) => (
              <Pressable key={n} onPress={() => set({ days: [...d] })} accessibilityRole="button" hitSlop={6}>
                <AppText style={styles.preset}>{n}</AppText>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.days}>
          {DAY_LETTERS.map((d, i) => {
            const on = t.days.includes(i);
            return (
              <Pressable
                key={i}
                onPress={() => set({ days: on ? t.days.filter((x) => x !== i) : [...t.days, i].sort((a, b) => a - b) })}
                style={[styles.day, on && { backgroundColor: color, borderColor: color }]}
                accessibilityRole="button"
                accessibilityLabel={DAY_NAMES[i]}
                accessibilityState={{ selected: on }}
              >
                <AppText style={[styles.dayText, on && styles.white]}>{d}</AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.rem}>
          <View style={styles.tile}>
            <Icon name="bell" size={18} color="#0A9CC7" />
          </View>
          <View style={styles.flex}>
            <AppText style={styles.remB}>Reminders</AppText>
            <AppText style={styles.remS}>Coming with time-target reminders</AppText>
          </View>
          <Switch value={t.reminders} onChange={(v) => set({ reminders: v })} accessibilityLabel="Reminders" />
        </View>
      </ScrollView>

      <View style={styles.foot}>
        {msg ? (
          <View style={styles.err}>
            <Icon name="info" size={18} color="#9A3412" />
            <View style={styles.flex}>
              <AppText style={styles.errText}>{msg.text}</AppText>
              {msg.fix ? (
                <Pressable
                  onPress={() => {
                    if (problem?.kind === 'tooMuch') set({ ml: problem.maxMl });
                    if (problem?.kind === 'overlap' && problem.fixStartMin !== null)
                      set({ startMin: problem.fixStartMin });
                  }}
                  accessibilityRole="button"
                  hitSlop={6}
                >
                  <AppText style={styles.fix}>{msg.fix}</AppText>
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}
        <Button title={isNew ? 'Add time target' : 'Save changes'} disabled={!!problem} onPress={() => onSave(t)} />
        {isNew ? (
          <Button title="Cancel" variant="ghost" onPress={onCancel} />
        ) : (
          <Button title="Delete" variant="ghost" onPress={() => onDelete(draft)} />
        )}
      </View>
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
    >
      <AppText style={[styles.chipText, on && styles.white]}>{label}</AppText>
    </Pressable>
  );
}

function Round({ icon, label, onPress }: { icon: 'minus' | 'plus'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.round} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}>
      <Icon name={icon} size={18} color="#076E91" />
    </Pressable>
  );
}

function TimeBox({ label, min, onStep }: { label: string; min: number; onStep: (d: number) => void }) {
  const [a, b] = T(min).split(' ');
  return (
    <View style={styles.tb}>
      <AppText style={styles.tbL}>{label}</AppText>
      <AppText style={styles.tbV}>
        {a}
        <AppText style={styles.tbS}>{` ${b ?? ''}`}</AppText>
      </AppText>
      <View style={styles.tbSt}>
        <Round icon="minus" label={`${label} 30 minutes earlier`} onPress={() => onStep(-30)} />
        <Round icon="plus" label={`${label} 30 minutes later`} onPress={() => onStep(30)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  white: { color: '#FFFFFF' },
  body: { maxHeight: 470 },
  h2: { color: theme.colors.ink, fontSize: 21, textAlign: 'center', ...theme.font(800) },
  sm: { color: theme.colors.ink2, fontSize: 13.5, textAlign: 'center', marginTop: 4, ...theme.font(500) },
  pv: { marginTop: 14, padding: 14, borderRadius: 18, borderWidth: 1 },
  t1: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  pvName: { color: theme.colors.ink, fontSize: 16, ...theme.font(800) },
  pvAm: { marginLeft: 'auto', fontSize: 16, ...theme.font(800) },
  t2: { color: theme.colors.ink3, fontSize: 12.5, marginTop: 3, ...theme.font(600) },
  tl: { height: 34, marginTop: 10 },
  tr: { position: 'absolute', left: 0, right: 0, top: 4, height: 14, borderRadius: 7, backgroundColor: '#EAF0F4' },
  o: { position: 'absolute', top: 4, height: 14, borderRadius: 7, backgroundColor: '#C9D5DE' },
  me: { position: 'absolute', top: 2, height: 18, borderRadius: 9 },
  hr: {
    position: 'absolute',
    top: 22,
    width: 30,
    marginLeft: -15,
    textAlign: 'center',
    color: theme.colors.ink3,
    fontSize: 10,
    ...theme.font(700),
  },
  sec: {
    color: theme.colors.ink3,
    fontSize: 11.5,
    letterSpacing: 1,
    marginTop: 18,
    marginBottom: 8,
    ...theme.font(800),
  },
  secRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  presets: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  preset: { color: '#0A8FBF', fontSize: 12.5, ...theme.font(800) },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, flexShrink: 1, justifyContent: 'center' },
  chip: {
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: '#F6FAFC',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: theme.colors.ink, borderColor: theme.colors.ink },
  chipText: { color: theme.colors.ink, fontSize: 13.5, ...theme.font(700) },
  time: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tb: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#F6FAFC',
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    alignItems: 'center',
  },
  tbL: { color: theme.colors.ink3, fontSize: 12, ...theme.font(700) },
  tbV: { color: theme.colors.ink, fontSize: 22, lineHeight: 28, marginTop: 2, ...theme.font(800) },
  tbS: { color: theme.colors.ink3, fontSize: 12, ...theme.font(800) },
  tbSt: { flexDirection: 'row', gap: 10, marginTop: 8 },
  dur: { alignItems: 'center', gap: 2 },
  durText: { color: theme.colors.ink3, fontSize: 11.5, ...theme.font(800) },
  xs: { color: theme.colors.ink3, fontSize: 12, textAlign: 'center', marginTop: 8, ...theme.font(600) },
  amt: {
    color: theme.colors.ink,
    fontSize: 40,
    lineHeight: 46,
    textAlign: 'center',
    letterSpacing: -1,
    ...theme.font(800),
  },
  amtS: { color: theme.colors.ink3, fontSize: 16, letterSpacing: 0, ...theme.font(700) },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  round: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#E6F6FC',
  },
  paceText: { flex: 1, color: '#0A6E91', fontSize: 12.5, ...theme.font(700) },
  days: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { color: theme.colors.ink3, fontSize: 12.5, ...theme.font(800) },
  rem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    marginBottom: 6,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remB: { color: theme.colors.ink, fontSize: 14.5, ...theme.font(800) },
  remS: { color: theme.colors.ink3, fontSize: 12, ...theme.font(600) },
  foot: { marginTop: 10, gap: 4 },
  err: { flexDirection: 'row', gap: 10, marginBottom: 6, padding: 12, borderRadius: 14, backgroundColor: '#FFF1E8' },
  errText: { color: '#9A3412', fontSize: 13, lineHeight: 18, ...theme.font(600) },
  fix: { color: '#C2410C', fontSize: 13, marginTop: 6, ...theme.font(800) },
}));
