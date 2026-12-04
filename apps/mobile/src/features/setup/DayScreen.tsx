// Your day (mockup "day", R-38), setup step 2: wake, first sip, home and bed as time tiles, how often
// to sip, sip size, which days get reminders, and the goal card with its slider. Saves as you go.
import {
  fmtClock,
  goalAdjFor,
  INTERVALS,
  lastSipMin,
  MAX_SIP_ML,
  MIN_SIP_ML,
  sipsTooFew,
  suggestedSip,
  type Profile,
} from '@hc/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Note, Screen, Sheet, TopBar } from '../../components';
import { useConfig } from '../../data/config';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { setReminderPrefs, useReminders } from '../../data/reminders';
import { GoalSlider } from '../me/GoalSlider';
import { Steps } from './parts';

type TimeKey = 'wakeMin' | 'firstSipMin' | 'homeMin' | 'bedMin';
const TIMES: [TimeKey, string, string][] = [
  ['wakeMin', 'Wake up', '☀️'],
  ['firstSipMin', 'First sip', '💧'],
  ['homeMin', 'Get home', '🏠'],
  ['bedMin', 'Sleep', '🌙'],
];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const wrap = (m: number) => ((m % 1440) + 1440) % 1440;
/** mockup fmtT: 7 AM, 7:30 AM */
const T = (m: number) => fmtClock(m).replace(':00', '');
const durLabel = (m: number) =>
  m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`;

export function DayScreen() {
  const { theme } = useUnistyles();
  const p = useProfile();
  const { goalMl, suggestedMl, sipMl, slots } = useGoal();
  const { settings } = useConfig();
  const { prefs } = useReminders();
  const [time, setTime] = useState<TimeKey | null>(null);
  const [gapOpen, setGapOpen] = useState(false);
  const [otherOpen, setOtherOpen] = useState(false);
  const custom = p.sipMl !== null && ![150, 200, 250].includes(p.sipMl);
  const [drag, setDrag] = useState<number | null>(null);
  const minMl = Number(settings['goal.minMl']);
  const maxMl = Number(settings['goal.maxMl']);
  const shown = drag ?? goalMl;
  const autoSip = suggestedSip(goalMl, slots);
  const days = prefs.days ?? DAYS.map(() => true);
  const setGoal = (ml: number) =>
    setProfile({ goalAdjMl: goalAdjFor(p, settings, Math.max(minMl, Math.min(maxMl, ml))) });

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar />
        <Steps step={2} of={2} />
        <AppText style={styles.h2}>Roughly, how does your day go?</AppText>
        <AppText style={styles.sm}>Ballpark is fine. You can change it any time.</AppText>

        <View style={styles.tinG}>
          {TIMES.map(([k, l, e]) => (
            <TimeTile
              key={k}
              label={`${e} ${l}`}
              min={p[k]}
              onPress={() => setTime(k)}
              a11y={`${l} time, ${T(p[k])}`}
            />
          ))}
        </View>

        <AppText style={styles.qh}>How often do you want to sip?</AppText>
        <Pressable
          style={[styles.tin, styles.mt10]}
          onPress={() => setGapOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Sip every ${durLabel(p.intervalMin)}`}
        >
          <AppText style={styles.tinL}>⏱️ Sip every</AppText>
          <AppText style={styles.tinV}>
            {p.intervalMin >= 60 ? String(Math.floor(p.intervalMin / 60)) : String(p.intervalMin)}
            <AppText style={styles.tinVs}>{p.intervalMin >= 60 ? ' hr' : ' min'}</AppText>
            {p.intervalMin >= 60 && p.intervalMin % 60 ? (
              <>
                {` ${p.intervalMin % 60}`}
                <AppText style={styles.tinVs}> min</AppText>
              </>
            ) : null}
          </AppText>
          <View style={styles.tinIc}>
            <Icon name="edit" size={14} color="#0A9CC7" />
          </View>
        </Pressable>

        <AppText style={styles.qh}>
          {'How much is one sip? '}
          <AppText style={styles.qhSmall}>each bottle tap adds this</AppText>
        </AppText>
        <View style={styles.qchips}>
          {(
            [
              [0, autoSip, 'Suggested'],
              [150, 150, 'Small'],
              [200, 200, 'Medium'],
              [250, 250, 'Large'],
            ] as const
          ).map(([k, v, l]) => {
            const on = k === 0 ? p.sipMl === null : p.sipMl === v;
            return (
              <Pressable
                key={k}
                onPress={() => setProfile({ sipMl: k === 0 ? null : v })}
                style={[styles.qchip, on && styles.qchipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${v} ml, ${l}`}
              >
                <AppText style={[styles.qchipT, on && styles.qchipTOn]}>{`${v} ml`}</AppText>
                <AppText style={[styles.qchipS, on && styles.qchipTOn]}>{l}</AppText>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setOtherOpen(true)}
            style={[styles.qchip, custom && styles.qchipOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: custom }}
            accessibilityLabel="Other sip size, any amount"
          >
            <View style={styles.otherRow}>
              <Icon name="edit" size={13} color={custom ? '#076E91' : theme.colors.ink} />
              <AppText style={[styles.qchipT, custom && styles.qchipTOn]}>{custom ? `${p.sipMl} ml` : 'Other'}</AppText>
            </View>
            <AppText style={[styles.qchipS, custom && styles.qchipTOn]}>any amount</AppText>
          </Pressable>
        </View>

        <AppText style={styles.qh}>Which days do you want reminders?</AppText>
        <View style={styles.dsel}>
          {DAYS.map((d, k) => {
            const on = days[k] !== false;
            return (
              <Pressable
                key={d}
                onPress={() => setReminderPrefs({ days: days.map((x, j) => (j === k ? !on : x !== false)) })}
                style={[styles.dbtn, on && styles.dbtnOn]}
                accessibilityRole="button"
                accessibilityLabel={DAY_NAMES[k]}
                accessibilityState={{ selected: on }}
              >
                {on ? (
                  <Gradient
                    stops={[
                      [0, '#1DBBE5'],
                      [1, '#0A8FBF'],
                    ]}
                  />
                ) : null}
                <AppText style={[styles.dText, on && styles.white]}>{d}</AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.goalcard}>
          <Gradient
            angle="diagonal"
            stops={[
              [0, '#0A1A4F'],
              [0.45, '#13297A'],
              [1, '#1E3FA8'],
            ]}
          />
          <AppText style={styles.gl}>YOUR DAILY GOAL</AppText>
          <AppText style={styles.gv}>
            {shown.toLocaleString('en-IN')}
            <AppText style={styles.gvs}> ml</AppText>
          </AppText>
          <AppText style={styles.gs}>
            <AppText style={styles.gsB}>{`${slots} sips of ${sipMl} ml`}</AppText>
            {`, from ${T(p.firstSipMin)} to ${T(lastSipMin(p))}. The last one is an hour before bed.`}
          </AppText>
          <View style={styles.mt16}>
            <GoalSlider
              dark
              value={shown}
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
        </View>

        {sipsTooFew(p, goalMl) ? (
          <View style={styles.mt12}>
            <Note tone="warn" icon="info">
              {`One sip is 250 ml at most, so ${slots} sips won't reach this goal. Choose a shorter gap between sips.`}
            </Note>
          </View>
        ) : null}
        {p.conditions.length ? (
          <View style={styles.mt12}>
            <Note tone="warn" icon="info">
              You listed a health condition. Please confirm this amount with your doctor.
            </Note>
          </View>
        ) : null}

        <View style={styles.mt16}>
          <Button title="Looks good" onPress={() => router.push('/setup/how-tapping-works')} />
        </View>
      </Screen>

      <Sheet open={time !== null} onClose={() => setTime(null)}>
        {time ? <TimeSheet k={time} p={p} onDone={() => setTime(null)} /> : null}
      </Sheet>
      <Sheet open={otherOpen} onClose={() => setOtherOpen(false)}>
        <AppText style={styles.sheetT}>One sip</AppText>
        <AppText style={styles.sheetV}>{`${p.sipMl ?? autoSip} ml`}</AppText>
        <View style={styles.sheetRow}>
          {(
            [
              [-50, '− 50'],
              [-10, '− 10'],
              [10, '+ 10'],
              [50, '+ 50'],
            ] as const
          ).map(([d, l]) => (
            <Pressable
              key={d}
              onPress={() =>
                setProfile({ sipMl: Math.max(MIN_SIP_ML, Math.min(MAX_SIP_ML, (p.sipMl ?? autoSip) + d)) })
              }
              style={styles.nudge}
              accessibilityRole="button"
              accessibilityLabel={`${l} ml`}
            >
              <AppText style={styles.nudgeText}>{`${l} ml`}</AppText>
            </Pressable>
          ))}
        </View>
        <AppText
          style={styles.sheetHint}
        >{`Between ${MIN_SIP_ML} and ${MAX_SIP_ML} ml. Each bottle tap adds this.`}</AppText>
        <View style={styles.mt16}>
          <Button title="Done" onPress={() => setOtherOpen(false)} />
        </View>
      </Sheet>
      <Sheet open={gapOpen} onClose={() => setGapOpen(false)}>
        <AppText style={styles.sheetT}>⏱️ Sip every</AppText>
        <View style={styles.gapGrid}>
          {INTERVALS.map((m) => {
            const on = p.intervalMin === m;
            return (
              <Pressable
                key={m}
                onPress={() => {
                  setProfile({ intervalMin: m });
                  setGapOpen(false);
                }}
                style={[styles.gapBtn, on && styles.gapOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <AppText style={[styles.gapText, on && styles.white]}>{durLabel(m)}</AppText>
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}

function TimeTile({ label, min, onPress, a11y }: { label: string; min: number; onPress: () => void; a11y: string }) {
  const m = wrap(min);
  const h = Math.floor(m / 60);
  return (
    <Pressable style={styles.tin} onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}>
      <AppText style={styles.tinL}>{label}</AppText>
      <AppText style={styles.tinV}>
        {`${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`}
        <AppText style={styles.tinVs}>{h < 12 ? ' AM' : ' PM'}</AppText>
      </AppText>
      <View style={styles.tinIc}>
        <Icon name="edit" size={14} color="#0A9CC7" />
      </View>
    </Pressable>
  );
}

/** Pick a time: 15-minute and 1-hour steps around the current value. */
function TimeSheet({ k, p, onDone }: { k: TimeKey; p: Profile; onDone: () => void }) {
  const [, label, e] = TIMES.find((t) => t[0] === k)!;
  const shift = (d: number) => setProfile({ [k]: wrap(p[k] + d) } as Partial<Profile>);
  return (
    <View>
      <AppText style={styles.sheetT}>{`${e} ${label}`}</AppText>
      <AppText style={styles.sheetV}>{fmtClock(p[k])}</AppText>
      <View style={styles.sheetRow}>
        {(
          [
            [-60, '− 1 hr'],
            [-15, '− 15 min'],
            [15, '+ 15 min'],
            [60, '+ 1 hr'],
          ] as const
        ).map(([d, t]) => (
          <Pressable
            key={d}
            onPress={() => shift(d)}
            style={styles.nudge}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${t}`}
          >
            <AppText style={styles.nudgeText}>{t}</AppText>
          </Pressable>
        ))}
      </View>
      <View style={styles.mt16}>
        <Button title="Done" onPress={onDone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  mt10: { marginTop: 10 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  white: { color: '#FFFFFF' },
  h2: { color: theme.colors.ink, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, marginTop: 12, ...theme.font(800) },
  sm: { color: theme.colors.ink2, fontSize: 14, lineHeight: 20, marginTop: 4, ...theme.font(500) },
  tinG: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  tin: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: 4,
    padding: 12,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: theme.colors.line,
  },
  tinL: { color: theme.colors.ink3, fontSize: 12.5, ...theme.font(700) },
  tinV: { color: theme.colors.ink, fontSize: 22, lineHeight: 28, letterSpacing: -0.2, ...theme.font(800) },
  tinVs: { color: theme.colors.ink3, fontSize: 13, ...theme.font(800) },
  tinIc: { position: 'absolute', right: 12, top: 12 },
  qh: { color: theme.colors.ink, fontSize: 16, lineHeight: 22, marginTop: 22, ...theme.font(700) },
  qhSmall: { color: theme.colors.ink3, fontSize: 12, ...theme.font(600) },
  qchips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  qchip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: '#FFFFFF',
  },
  qchipOn: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
  qchipT: { color: theme.colors.ink, fontSize: 14, lineHeight: 17, ...theme.font(700) },
  qchipS: { color: theme.colors.ink2, fontSize: 10.5, lineHeight: 13, opacity: 0.75, ...theme.font(600) },
  qchipTOn: { color: '#076E91' },
  dsel: { flexDirection: 'row', gap: 6, marginTop: 10 },
  dbtn: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dbtnOn: { borderColor: 'transparent', boxShadow: '0px 8px 14px -8px rgba(10,143,191,0.9)' },
  dText: { color: theme.colors.ink3, fontSize: 11.5, ...theme.font(800) },
  goalcard: {
    marginTop: 24,
    padding: 18,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(245,201,74,0.35)',
    boxShadow: '0px 22px 34px -22px rgba(10,26,79,0.9)',
  },
  gl: { color: '#F5C94A', fontSize: 11, letterSpacing: 1.3, ...theme.font(800) },
  gv: { color: '#FFFFFF', fontSize: 44, lineHeight: 48, letterSpacing: -1.3, marginTop: 6, ...theme.font(800) },
  gvs: { color: 'rgba(255,255,255,0.85)', fontSize: 17, letterSpacing: 0, ...theme.font(700) },
  gs: { color: 'rgba(255,255,255,0.95)', fontSize: 13.5, lineHeight: 20, marginTop: 8, ...theme.font(500) },
  gsB: { color: '#FFFFFF', fontSize: 13.5, ...theme.font(800) },
  sheetT: { color: theme.colors.ink, fontSize: 18, textAlign: 'center', ...theme.font(800) },
  sheetV: {
    color: theme.colors.ink,
    fontSize: 44,
    lineHeight: 52,
    textAlign: 'center',
    marginTop: 10,
    ...theme.font(800),
  },
  otherRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sheetHint: { color: theme.colors.ink3, fontSize: 12.5, textAlign: 'center', marginTop: 12, ...theme.font(600) },
  sheetRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  nudge: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: theme.colors.accentSoft,
    justifyContent: 'center',
  },
  nudgeText: { color: '#076E91', fontSize: 13, ...theme.font(800) },
  gapGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' },
  gapBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: '#F6FAFC',
    justifyContent: 'center',
  },
  gapOn: { backgroundColor: theme.colors.ink, borderColor: theme.colors.ink },
  gapText: { color: theme.colors.ink, fontSize: 14, ...theme.font(800) },
}));
