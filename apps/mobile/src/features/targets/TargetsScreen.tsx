// Time targets (mockup "targets", optional extra): split the day into smaller targets, like the
// morning and afternoon at work. The daily goal stays the same. Free: up to 2; Premium: unlimited.
import {
  clashWith,
  fmtClock,
  goalAdjFor,
  localDay,
  TT_COLORS,
  TT_FREE_MAX,
  TT_TEMPLATES,
  ttContains,
  ttDaysLabel,
  ttDone,
  ttForDay,
  ttNewDraft,
  ttSum,
  weekdayIndex,
  type TimeTarget,
  type TtTemplate,
} from '@hc/shared';
import { randomUUID } from 'expo-crypto';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  AppText,
  Button,
  Gradient,
  Icon,
  Screen,
  Sheet,
  Switch,
  Toast,
  TopBar,
  useGate,
  type ToastMessage,
} from '../../components';
import { useConfig } from '../../data/config';
import { setProfile, useGoal, useProfile } from '../../data/profile';
import { getRevision, sipsForDay, subscribe } from '../../data/sipStore';
import { deleteTarget, saveTarget, setPausedToday, setTargets, useTimeTargets } from '../../data/timeTargets';
import { TargetEditor } from './TargetEditor';
import { fmtL2, tx } from './util';

const L1 = 1440;
const T = (m: number) => fmtClock(m).replace(':00', '');
let toastSeq = 0;
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function TargetsScreen() {
  const { list, pausedToday } = useTimeTargets();
  const { goalMl, sipMl } = useGoal();
  const p = useProfile();
  const { settings } = useConfig();
  const more = useGate('timeTargets');
  useSyncExternalStore(subscribe, getRevision); // redraw when a sip is logged
  const [now, setNow] = useState(() => new Date());
  const [edit, setEdit] = useState<TimeTarget | null>(null);
  const [raise, setRaise] = useState<{ to: number; sum: number } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const day = weekdayIndex(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const today = ttForDay(list, day);
  const sum = ttSum(list, day);
  const sips = sipsForDay(localDay(now)).map((s) => ({ ml: s.ml, at: new Date(s.at) }));
  const doneAll = today.reduce((a, t) => a + Math.min(t.ml, ttDone(t, sips)), 0);
  const color = (t: TimeTarget) =>
    TT_COLORS[
      Math.max(
        0,
        list.findIndex((x) => x.id === t.id),
      ) % TT_COLORS.length
    ]!;
  const maxMl = Number(settings['goal.maxMl']);
  const say = (title: string, body?: string, onUndo?: () => void) =>
    setToast({ id: ++toastSeq, title, body, icon: 'clock', onUndo });

  const checkGoal = (next: TimeTarget[]) => {
    const s = ttSum(next, day);
    if (s > goalMl) setRaise({ to: Math.min(maxMl, Math.ceil(s / 10) * 10), sum: s });
  };
  const add = () =>
    list.length >= TT_FREE_MAX
      ? more.run(() => setEdit(ttNewDraft(list, randomUUID())))
      : setEdit(ttNewDraft(list, randomUUID()));
  const template = (k: TtTemplate) => {
    const items = TT_TEMPLATES[k].items;
    const go = () => {
      const next = items.map(([name, startMin, endMin, ml]) => ({
        id: randomUUID(),
        name,
        startMin,
        endMin,
        ml,
        days: [0, 1, 2, 3, 4],
        reminders: true,
        on: true,
      }));
      setTargets(next);
      say('Quick start added', `${items.length} time targets, Mon–Fri. Tap one to change it.`);
      checkGoal(next);
    };
    if (items.length > TT_FREE_MAX) more.run(go);
    else go();
  };
  const toggle = (t: TimeTarget) => {
    if (!t.on) {
      const c = clashWith({ ...t, on: true }, list);
      if (c)
        return say(
          `Overlaps ${c.name}`,
          `${T(c.startMin)} – ${T(c.endMin)}. Change the time first, then switch it on.`,
        );
    }
    saveTarget({ ...t, on: !t.on });
    say(
      t.on ? `${t.name} is off` : `${t.name} is on`,
      t.on ? 'Kept in your list. Switch it on any time.' : `${T(t.startMin)} – ${T(t.endMin)} · ${fmtL2(t.ml)}`,
    );
  };
  const status = (t: TimeTarget): [string, 'live' | 'done' | ''] => {
    if (!t.on) return ['Off', ''];
    if (!t.days.includes(day)) return ['Not today', ''];
    if (pausedToday) return ['Paused', ''];
    if (ttContains(t, nowMin)) return ['Now', 'live'];
    const d = ttDone(t, sips);
    if (t.startMin < t.endMin && t.endMin <= nowMin)
      return d >= t.ml ? ['Done', 'done'] : [`${Math.round((d / t.ml) * 100)}%`, ''];
    return [`Starts ${T(t.startMin)}`, ''];
  };

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar title="Time targets" fallback="/me" />
        <AppText style={styles.sm}>
          Split your day into smaller targets, like the morning and afternoon at work. Your daily goal stays the same.
        </AppText>

        <View style={styles.hero}>
          <Gradient
            angle="diagonal"
            stops={[
              [0, '#0B5F8C'],
              [1, '#0A3A5E'],
            ]}
          />
          <View style={styles.heroBlob} pointerEvents="none" />
          <View style={styles.kRow}>
            <AppText style={styles.k}>{`TODAY · ${DAY_NAMES[day]!.toUpperCase()}`}</AppText>
            {pausedToday ? (
              <View style={styles.pz}>
                <AppText style={styles.pzText}>PAUSED TODAY</AppText>
              </View>
            ) : null}
          </View>
          <View style={styles.vRow}>
            <AppText style={styles.vB}>{fmtL2(sum)}</AppText>
            <AppText
              style={styles.vS}
            >{`planned in ${today.length} time target${today.length === 1 ? '' : 's'}`}</AppText>
          </View>
          <AppText style={styles.sub}>
            {`${doneAll.toLocaleString('en-IN')} ml done so far · daily goal `}
            <AppText style={styles.subB}>{fmtL2(goalMl)}</AppText>
          </AppText>
          <View style={styles.tl}>
            <View style={styles.tr} />
            <View style={[styles.past, { width: `${tx(nowMin)}%` }]} />
            {today.map((t) => {
              const a = t.startMin;
              const b = t.startMin < t.endMin ? t.endMin : L1;
              const w = tx(b) - tx(a);
              const c = color(t);
              return (
                <View
                  key={t.id}
                  style={[styles.bk, { left: `${tx(a)}%`, width: `${w}%`, borderColor: c, backgroundColor: `${c}73` }]}
                >
                  <View
                    style={[
                      styles.bkFill,
                      { width: `${Math.min(100, (ttDone(t, sips) / t.ml) * 100)}%`, backgroundColor: c },
                    ]}
                  />
                  {w > 7 ? <AppText style={styles.bkText}>{fmtL2(t.ml)}</AppText> : null}
                </View>
              );
            })}
            {(
              [
                [360, '6a'],
                [540, '9'],
                [720, '12p'],
                [900, '3'],
                [1080, '6'],
                [1260, '9'],
                [1440, '12a'],
              ] as const
            ).map(([m, l]) => (
              <AppText key={m} style={[styles.hr, { left: `${tx(m)}%` }]}>
                {l}
              </AppText>
            ))}
            <View style={[styles.nw, { left: `${tx(nowMin)}%` }]}>
              <View style={styles.nwTag}>
                <AppText style={styles.nwText}>{T(nowMin)}</AppText>
              </View>
            </View>
          </View>
        </View>

        {sum > goalMl ? (
          <View style={styles.warn}>
            <Icon name="info" size={18} color="#8A5A07" />
            <AppText style={styles.warnText}>
              {"Today's targets add up to "}
              <AppText style={styles.warnB}>{fmtL2(sum)}</AppText>
              {`, more than your daily goal of ${fmtL2(goalMl)}.`}
            </AppText>
          </View>
        ) : null}

        <View style={styles.sec}>
          <AppText style={styles.secB}>YOUR TIME TARGETS</AppText>
          <Pressable
            onPress={add}
            style={styles.secBtn}
            accessibilityRole="button"
            accessibilityLabel="Add a time target"
            hitSlop={8}
          >
            <Icon name="plus" size={15} color="#0A8FBF" stroke={2.6} />
            <AppText style={styles.secBtnText}>Add</AppText>
          </Pressable>
        </View>

        {list.length ? (
          list.map((t) => {
            const [st, sc] = status(t);
            const d = ttDone(t, sips);
            const c = color(t);
            const show =
              t.on &&
              t.days.includes(day) &&
              !pausedToday &&
              (ttContains(t, nowMin) || (t.startMin < t.endMin && t.endMin <= nowMin));
            return (
              <Pressable
                key={t.id}
                onPress={() => setEdit(t)}
                style={[styles.ttk, !t.on && styles.ttkOff]}
                accessibilityRole="button"
                accessibilityLabel={`${t.name}, ${T(t.startMin)} to ${T(t.endMin)}, ${fmtL2(t.ml)}, ${st}. Edit`}
              >
                <View style={[styles.bar, { backgroundColor: t.on ? c : '#C9D5DE' }]} />
                <View style={styles.r1}>
                  <AppText style={[styles.nm, !t.on && styles.offText]}>{t.name}</AppText>
                  <View
                    style={[
                      styles.chip2,
                      sc === 'live' && { backgroundColor: `${c}24` },
                      sc === 'done' && styles.chipDone,
                    ]}
                  >
                    {sc === 'live' ? <View style={[styles.liveDot, { backgroundColor: c }]} /> : null}
                    <AppText
                      style={[styles.chipText, sc === 'live' && { color: c }, sc === 'done' && styles.chipDoneText]}
                    >
                      {st}
                    </AppText>
                  </View>
                  <View style={styles.sw}>
                    <Switch value={t.on} onChange={() => toggle(t)} accessibilityLabel={`${t.name} on or off`} />
                  </View>
                </View>
                <View style={styles.r2}>
                  <AppText style={[styles.tm, !t.on && styles.offText]}>{`${T(t.startMin)} – ${T(t.endMin)}`}</AppText>
                  <AppText style={[styles.ml, { color: t.on ? c : '#9AAAB8' }]}>{fmtL2(t.ml)}</AppText>
                </View>
                <View style={styles.mt2}>
                  <Icon name="clock" size={13} color="#8DA0B2" />
                  <AppText
                    style={styles.mt2Text}
                  >{`${ttDaysLabel(t.days)} · ~${Math.ceil(t.ml / sipMl)} sips`}</AppText>
                  {t.reminders ? (
                    <>
                      <Icon name="bell" size={13} color="#8DA0B2" />
                      <AppText style={styles.mt2Text}>reminders</AppText>
                    </>
                  ) : null}
                </View>
                {show ? (
                  <View style={styles.pg2}>
                    <View style={styles.pgB}>
                      <View
                        style={[styles.pgI, { width: `${Math.min(100, (d / t.ml) * 100)}%`, backgroundColor: c }]}
                      />
                    </View>
                    <AppText
                      style={styles.pgT}
                    >{`${d.toLocaleString('en-IN')} / ${t.ml.toLocaleString('en-IN')} ml`}</AppText>
                  </View>
                ) : null}
              </Pressable>
            );
          })
        ) : (
          <View style={styles.note}>
            <Icon name="info" size={18} color="#075E7E" />
            <AppText style={styles.noteText}>No time targets yet. Add one, or pick a quick start below.</AppText>
          </View>
        )}

        <Pressable onPress={add} style={styles.add} accessibilityRole="button">
          <Icon name="plus" size={18} color="#0A8FBF" stroke={2.6} />
          <AppText style={styles.addText}>Add a time target</AppText>
          {!more.unlocked && list.length >= TT_FREE_MAX ? (
            <View style={styles.premPill}>
              <Icon name="star" size={11} color="#9A6B00" />
              <AppText style={styles.premText}>Premium</AppText>
            </View>
          ) : null}
        </Pressable>
        <AppText style={styles.xs}>Sips outside your time targets still count towards the day.</AppText>

        <View style={styles.sec}>
          <AppText style={styles.secB}>QUICK START</AppText>
        </View>
        <View style={styles.tpl}>
          {(Object.keys(TT_TEMPLATES) as TtTemplate[]).map((k) => {
            const tp = TT_TEMPLATES[k];
            return (
              <Pressable
                key={k}
                onPress={() => template(k)}
                style={styles.tplBtn}
                accessibilityRole="button"
                accessibilityLabel={`${tp.title}: ${tp.sub}`}
              >
                {!more.unlocked && tp.items.length > TT_FREE_MAX ? (
                  <View style={styles.pp}>
                    <AppText style={styles.ppText}>PREMIUM</AppText>
                  </View>
                ) : null}
                <View style={styles.pv}>
                  {tp.items.map(([, s, e], i) => (
                    <View
                      key={i}
                      style={[
                        styles.pvI,
                        { left: `${tx(s)}%`, width: `${tx(e) - tx(s)}%`, backgroundColor: TT_COLORS[i] },
                      ]}
                    />
                  ))}
                </View>
                <AppText style={styles.tplB}>{tp.title}</AppText>
                <AppText style={styles.tplS}>{tp.sub}</AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.row}>
          <View style={styles.tile}>
            <Icon name="bell" size={18} color="#0A9CC7" />
          </View>
          <View style={styles.flex}>
            <AppText style={styles.rowB}>Not at work today?</AppText>
            <AppText style={styles.rowS}>{"Pause today's time targets. Nothing counts as missed."}</AppText>
          </View>
          <Switch value={pausedToday} onChange={setPausedToday} accessibilityLabel="Pause today" />
        </View>
        <AppText style={[styles.xs, styles.mt16]}>
          {more.unlocked ? 'Premium: unlimited time targets.' : `Free plan: up to ${TT_FREE_MAX} time targets.`}
        </AppText>
      </Screen>

      <Sheet open={edit !== null} onClose={() => setEdit(null)}>
        {edit ? (
          <TargetEditor
            draft={edit}
            list={list}
            color={
              TT_COLORS[
                (list.findIndex((x) => x.id === edit.id) < 0 ? list.length : list.findIndex((x) => x.id === edit.id)) %
                  TT_COLORS.length
              ]!
            }
            sipMl={sipMl}
            onCancel={() => setEdit(null)}
            onSave={(t) => {
              const isNew = !list.some((x) => x.id === t.id);
              saveTarget(t);
              setEdit(null);
              say(
                isNew ? 'Time target added' : 'Time target saved',
                `${t.name} · ${T(t.startMin)} – ${T(t.endMin)} · ${fmtL2(t.ml)}`,
              );
              checkGoal(isNew ? [...list, t] : list.map((x) => (x.id === t.id ? t : x)));
            }}
            onDelete={(t) => {
              const gone = deleteTarget(t.id);
              setEdit(null);
              say('Time target deleted', t.name, gone ? () => saveTarget(gone) : undefined);
            }}
          />
        ) : null}
      </Sheet>

      <Sheet open={raise !== null} onClose={() => setRaise(null)}>
        <AppText style={styles.h2}>Raise your daily goal?</AppText>
        <AppText style={styles.raiseText}>
          {"Today's time targets add up to "}
          <AppText style={styles.raiseB}>{fmtL2(raise?.sum ?? sum)}</AppText>
          {', more than your daily goal of '}
          <AppText style={styles.raiseB}>{fmtL2(goalMl)}</AppText>.
        </AppText>
        <View style={styles.raiseBtns}>
          <Button
            title={`Raise daily goal to ${fmtL2(raise?.to ?? goalMl)}`}
            onPress={() => {
              if (raise) setProfile({ goalAdjMl: goalAdjFor(p, settings, raise.to) });
              setRaise(null);
              say('Daily goal raised', `Now ${fmtL2(raise?.to ?? goalMl)}`);
            }}
          />
          <Button title="Keep my goal" variant="ghost" onPress={() => setRaise(null)} />
        </View>
      </Sheet>
      <Toast toast={toast} onHide={hideToast} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  mt16: { marginTop: 16 },
  sm: { color: theme.colors.ink2, fontSize: 14, lineHeight: 20, marginTop: 4, ...theme.font(500) },
  hero: {
    marginTop: 12,
    borderRadius: 26,
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 16,
    overflow: 'hidden',
    boxShadow: '0px 22px 40px -24px rgba(11,37,64,0.8)',
  },
  heroBlob: {
    position: 'absolute',
    right: -50,
    bottom: -70,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  kRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  k: { color: 'rgba(255,255,255,0.7)', fontSize: 11.5, letterSpacing: 1.1, ...theme.font(800) },
  pz: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(255,213,107,0.18)',
    borderRadius: 99,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  pzText: { color: '#FFD56B', fontSize: 10.5, letterSpacing: 0.4, ...theme.font(800) },
  vRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6 },
  vB: { color: '#FFFFFF', fontSize: 40, lineHeight: 44, letterSpacing: -1.2, ...theme.font(800) },
  vS: { color: 'rgba(255,255,255,0.8)', fontSize: 14, ...theme.font(600) },
  sub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4, ...theme.font(500) },
  subB: { color: '#FFFFFF', fontSize: 13, ...theme.font(800) },
  tl: { height: 64, marginTop: 16 },
  tr: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 16,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  past: {
    position: 'absolute',
    left: 0,
    top: 16,
    height: 30,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  bk: {
    position: 'absolute',
    top: 16,
    height: 30,
    borderRadius: 9,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bkFill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  bkText: { color: '#FFFFFF', fontSize: 10.5, ...theme.font(800) },
  hr: {
    position: 'absolute',
    top: 50,
    width: 30,
    marginLeft: -15,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.55)',
    fontSize: 10,
    ...theme.font(700),
  },
  nw: {
    position: 'absolute',
    top: 8,
    height: 46,
    width: 2,
    marginLeft: -1,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    alignItems: 'center',
  },
  nwTag: { position: 'absolute', top: -14, width: 70, alignItems: 'center' },
  nwText: {
    backgroundColor: '#FFFFFF',
    color: '#0A3A5E',
    fontSize: 9.5,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 99,
    overflow: 'hidden',
    ...theme.font(800),
  },
  warn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#FFF4DC',
  },
  warnText: { flex: 1, color: '#8A5A07', fontSize: 13.5, lineHeight: 19, ...theme.font(600) },
  warnB: { color: '#8A5A07', fontSize: 13.5, ...theme.font(800) },
  sec: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 2,
    marginHorizontal: 2,
  },
  secB: { color: theme.colors.ink3, fontSize: 12, letterSpacing: 1.1, ...theme.font(800) },
  secBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  secBtnText: { color: '#0A8FBF', fontSize: 13, ...theme.font(800) },
  ttk: {
    marginTop: 10,
    borderRadius: 20,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
    overflow: 'hidden',
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  ttkOff: { backgroundColor: 'rgba(255,255,255,0.6)' },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  r1: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nm: { color: theme.colors.ink, fontSize: 16, ...theme.font(800) },
  offText: { color: '#9AAAB8' },
  chip2: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 99,
    backgroundColor: '#EEF3F7',
  },
  chipText: { color: theme.colors.ink2, fontSize: 11, ...theme.font(800) },
  chipDone: { backgroundColor: '#E3F6EA' },
  chipDoneText: { color: '#12A150' },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  sw: { marginLeft: 'auto' },
  r2: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 8 },
  tm: { color: theme.colors.ink, fontSize: 21, letterSpacing: -0.4, ...theme.font(800) },
  ml: { marginLeft: 'auto', fontSize: 15, ...theme.font(800) },
  mt2: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  mt2Text: { color: theme.colors.ink3, fontSize: 12.5, ...theme.font(600) },
  pg2: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 11 },
  pgB: { flex: 1, height: 7, borderRadius: 99, backgroundColor: '#EAF0F4', overflow: 'hidden' },
  pgI: { height: 7, borderRadius: 99 },
  pgT: { color: theme.colors.ink2, fontSize: 11.5, ...theme.font(800) },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: theme.colors.accentSoft,
  },
  noteText: { flex: 1, color: '#075E7E', fontSize: 13.5, lineHeight: 19, ...theme.font(600) },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 50,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(10,143,191,0.45)',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  addText: { color: '#0A8FBF', fontSize: 15, ...theme.font(800) },
  premPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 22,
    marginLeft: 4,
    paddingHorizontal: 8,
    borderRadius: 99,
    backgroundColor: '#FFF3D1',
  },
  premText: { color: '#9A6B00', fontSize: 11.5, ...theme.font(800) },
  xs: { color: theme.colors.ink3, fontSize: 12, textAlign: 'center', marginTop: 8, ...theme.font(600) },
  tpl: { flexDirection: 'row', gap: 8, marginTop: 8 },
  tplBtn: {
    flex: 1,
    paddingTop: 11,
    paddingHorizontal: 10,
    paddingBottom: 10,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.88)',
    boxShadow: '0px 10px 22px -18px rgba(11,37,64,0.45)',
  },
  pp: {
    position: 'absolute',
    top: -7,
    right: 8,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 99,
    backgroundColor: '#FFE7A3',
    zIndex: 2,
  },
  ppText: { color: '#9A6B00', fontSize: 9, letterSpacing: 0.5, ...theme.font(800) },
  pv: { height: 8, borderRadius: 99, backgroundColor: '#EAF0F4', marginBottom: 9, overflow: 'hidden' },
  pvI: { position: 'absolute', top: 0, bottom: 0, borderRadius: 99 },
  tplB: { color: theme.colors.ink, fontSize: 13.5, ...theme.font(800) },
  tplS: { color: theme.colors.ink3, fontSize: 11, lineHeight: 14, marginTop: 2, ...theme.font(600) },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowB: { color: theme.colors.ink, fontSize: 14.5, ...theme.font(800) },
  rowS: { color: theme.colors.ink3, fontSize: 12, lineHeight: 16, marginTop: 1, ...theme.font(600) },
  h2: { color: theme.colors.ink, fontSize: 21, textAlign: 'center', ...theme.font(800) },
  raiseText: {
    color: theme.colors.ink2,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    ...theme.font(500),
  },
  raiseB: { color: theme.colors.ink, fontSize: 14, ...theme.font(800) },
  raiseBtns: { marginTop: 16, gap: 4 },
}));
