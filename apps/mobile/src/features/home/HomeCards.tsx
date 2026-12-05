// Home 1 lower half (mockup hv1Low): time targets card with a day track, streak card with this week,
// and a big Learn card. The family row comes with Family (milestone 10): it only shows for people in a
// family, and nobody can be in one yet.
import {
  addDays,
  fmtClock,
  localDay,
  streaks,
  todaysCard,
  TT_COLORS,
  ttContains,
  ttDone,
  ttForDay,
  weekdayIndex,
  type TimeTarget,
} from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { StyleSheet } from 'react-native-unistyles';
import { Gradient } from '../../components/Gradient';
import { Icon } from '../../components/Icon';
import { useLearn } from '../../data/learn';
import { useTimeTargets } from '../../data/timeTargets';
import { font } from '../../theme/fonts';
import { useHistory } from '../history/useHistory';
import { LearnIcon, LN, MF_ART, MF_GRAD } from '../learn/art';
import { openCard } from '../learn/parts';
import type { StoredSip } from '../../data/sipStore';

const T = (m: number) => fmtClock(((m % 1440) + 1440) % 1440).replace(':00', '');
/** mockup hvL: rounded to 10 ml; under 1 litre in ml, else litres */
const L = (v: number) => {
  const ml = Math.round(v / 10) * 10;
  return ml >= 1000 ? `${+(ml / 1000).toFixed(2)} L` : `${ml} ml`;
};
const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);

export function HomeCards({
  today,
  goalMl,
  loggedMl,
  pct,
  behind,
  now,
}: {
  today: StoredSip[];
  goalMl: number;
  loggedMl: number;
  pct: number;
  behind: boolean;
  now: Date;
}) {
  return (
    <View style={styles.wrap}>
      <TargetsCard today={today} now={now} />
      <StreakCard goalMl={goalMl} loggedMl={loggedMl} pct={pct} now={now} />
      <LearnCard behind={behind} />
    </View>
  );
}

function TargetsCard({ today, now }: { today: StoredSip[]; now: Date }) {
  const { list, pausedToday } = useTimeTargets();
  const tts = pausedToday ? [] : ttForDay(list, weekdayIndex(now));
  if (!tts.length) return null;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const sips = today.map((s) => ({ ml: s.ml, at: new Date(s.at) }));
  const end = (t: TimeTarget) => (t.startMin < t.endMin ? t.endMin : 1440);
  const s0 = Math.min(...tts.map((t) => t.startMin));
  const e0 = Math.max(...tts.map(end));
  const X = (m: number) => Math.max(0, Math.min(100, ((m - s0) / Math.max(1, e0 - s0)) * 100));
  const color = (t: TimeTarget) =>
    TT_COLORS[
      Math.max(
        0,
        list.findIndex((x) => x.id === t.id),
      ) % TT_COLORS.length
    ]!;
  const rows = tts.map((t) => {
    const dn = ttDone(t, sips);
    const act = ttContains(t, nowMin);
    const past = !act && nowMin >= end(t);
    const sub = act
      ? `${dur((t.endMin - nowMin + 1440) % 1440)} left`
      : past
        ? dn >= t.ml
          ? 'Done'
          : 'Ended'
        : `Starts ${T(t.startMin)}`;
    return { t, dn, act, c: color(t), sub, f: Math.min(1, dn / t.ml) };
  });
  const R = 15;
  const C = 2 * Math.PI * R;

  return (
    <View style={styles.card}>
      <View style={styles.hd}>
        <View>
          <Text style={styles.hdSmall}>TIME TARGETS</Text>
          <Text style={styles.hdBig}>
            {`${L(rows.reduce((a, r) => a + Math.min(r.dn, r.t.ml), 0))} of ${L(rows.reduce((a, r) => a + r.t.ml, 0))}`}
          </Text>
        </View>
        <Pressable
          style={styles.hdBtn}
          onPress={() => router.push('/targets')}
          accessibilityRole="button"
          accessibilityLabel="Edit time targets"
        >
          <Text style={styles.hdBtnText}>Edit</Text>
          <Icon name="edit" size={11} color="#0A86B3" />
        </Pressable>
      </View>
      <View style={styles.trk}>
        {rows.map((r) => (
          <View
            key={r.t.id}
            style={[
              styles.sg,
              {
                left: `${X(r.t.startMin)}%`,
                width: `${X(end(r.t)) - X(r.t.startMin)}%`,
                backgroundColor: mixWhite(r.c, 16),
              },
            ]}
          >
            <View style={[styles.sgFill, { width: `${r.f * 100}%`, backgroundColor: r.c }]} />
          </View>
        ))}
        {nowMin >= s0 && nowMin <= e0 ? (
          <View style={[styles.nw, { left: `${X(nowMin)}%` }]}>
            <View style={styles.nwTag}>
              <Text style={styles.nwText}>Now</Text>
            </View>
          </View>
        ) : null}
      </View>
      <View style={styles.ax}>
        <Text style={styles.axText}>{T(s0)}</Text>
        <Text style={styles.axText}>{T(Math.round((s0 + e0) / 120) * 60)}</Text>
        <Text style={styles.axText}>{T(e0)}</Text>
      </View>
      {rows.map((r) => (
        <Pressable key={r.t.id} style={styles.rw} onPress={() => router.push('/targets')} accessibilityRole="button">
          <View style={styles.rg}>
            <Svg width={42} height={42} viewBox="0 0 36 36" style={styles.rot}>
              <Circle cx={18} cy={18} r={R} fill="none" stroke={r.c} strokeOpacity={0.15} strokeWidth={4} />
              <Circle
                cx={18}
                cy={18}
                r={R}
                fill="none"
                stroke={r.c}
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray={`${C}`}
                strokeDashoffset={C * (1 - r.f)}
              />
            </Svg>
            <Text style={styles.rgText}>{Math.round(r.f * 100)}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={styles.rwName}>{r.t.name}</Text>
            <Text style={styles.rwSub}>{`${T(r.t.startMin)}–${T(r.t.endMin)} · ${L(r.dn)} of ${L(r.t.ml)}`}</Text>
          </View>
          <View style={[styles.ch, r.f >= 1 ? styles.chDone : r.act ? { backgroundColor: mixWhite(r.c, 14) } : null]}>
            {r.f >= 1 ? <Icon name="check" size={11} color="#0F7A3D" stroke={3} /> : null}
            <Text style={[styles.chText, r.f >= 1 ? styles.chDoneText : r.act ? { color: r.c } : null]}>
              {r.f >= 1 ? 'Done' : r.sub}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function StreakCard({ goalMl, loggedMl, pct, now }: { goalMl: number; loggedMl: number; pct: number; now: Date }) {
  const hist = useHistory();
  const today = localDay(now);
  const totals = hist.firstDay ? hist.totals(hist.firstDay, today) : {};
  const st = streaks(totals, hist.goalFor, today, hist.firstDay);
  const wd = weekdayIndex(now);
  const toBest = Math.max(0, st.best - st.current + 1);
  const R = 14;
  const C = 2 * Math.PI * R;

  return (
    <Pressable
      style={styles.sk}
      onPress={() => router.push('/challenges')}
      accessibilityRole="button"
      accessibilityLabel={`${st.current} day streak, best ${st.best}`}
    >
      <Gradient
        angle="diagonal"
        stops={[
          [0, '#FFF6EC'],
          [1, '#FFE6D6'],
        ]}
      />
      <Svg style={styles.fill} pointerEvents="none">
        <Defs>
          <RadialGradient id="skglow" cx="100%" cy="0%" rx="80%" ry="90%">
            <Stop offset="0" stopColor="#FFD696" stopOpacity={0.55} />
            <Stop offset="0.6" stopColor="#FFD696" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#skglow)" />
      </Svg>
      <View style={styles.tp}>
        <View style={styles.fl}>
          <Text style={styles.flText}>🔥</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.skNum}>{st.current}</Text>
          <Text style={styles.skSmall}>day streak</Text>
        </View>
        <View style={styles.bs}>
          <Text style={styles.bsLabel}>BEST</Text>
          <Text style={styles.bsNum}>{st.best}</Text>
        </View>
      </View>
      <View style={styles.wk}>
        {WEEK.map((n, i) => {
          const day = addDays(today, i - wd);
          const kind =
            i > wd
              ? 'f'
              : i === wd
                ? loggedMl >= goalMl
                  ? 'y'
                  : 't'
                : (totals[day] ?? 0) >= hist.goalFor(day)
                  ? 'y'
                  : 'n';
          return (
            <View key={i} style={styles.wkDay}>
              {kind === 't' ? (
                <View style={styles.wkI}>
                  <Svg width={32} height={32} viewBox="0 0 32 32" style={[styles.abs, styles.rot]}>
                    <Circle cx={16} cy={16} r={R} fill="#fff" stroke="rgba(234,88,12,0.25)" strokeWidth={4} />
                    <Circle
                      cx={16}
                      cy={16}
                      r={R}
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth={4}
                      strokeDasharray={`${C}`}
                      strokeDashoffset={C * (1 - pct / 100)}
                    />
                  </Svg>
                  <View style={styles.wkInner}>
                    <Text style={styles.wkEmojiSm}>💧</Text>
                  </View>
                </View>
              ) : (
                <View style={[styles.wkI, kind === 'y' ? styles.wkY : kind === 'n' ? styles.wkN : styles.wkF]}>
                  {kind === 'y' ? <Text style={styles.wkEmoji}>🔥</Text> : null}
                </View>
              )}
              <Text style={styles.wkText}>{kind === 't' ? 'Today' : n}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.pg}>
        <View style={styles.pgB}>
          <View style={[styles.pgI, { width: `${Math.min(100, (st.current / Math.max(1, st.best)) * 100)}%` }]}>
            <Gradient
              angle="horizontal"
              stops={[
                [0, '#FDBA74'],
                [1, '#EA580C'],
              ]}
            />
          </View>
        </View>
        <Text style={styles.pgText}>
          {toBest ? `${toBest} more day${toBest > 1 ? 's' : ''} to beat your best` : 'New best! Keep it going'}
        </Text>
      </View>
    </Pressable>
  );
}

function LearnCard({ behind }: { behind: boolean }) {
  const { read } = useLearn();
  const c = todaysCard(read, behind);
  const k = c.type === 'mf' ? Number(c.id.replace(/\D/g, '')) : -1;
  const art = k >= 0 ? MF_ART[k] : null;
  const g = k >= 0 ? MF_GRAD[k] : null;
  return (
    <Pressable
      style={styles.lc}
      onPress={() => openCard(c)}
      accessibilityRole="button"
      accessibilityLabel={`${LN[c.type].name}: ${c.title}`}
    >
      <Gradient
        angle="diagonal"
        stops={
          g
            ? [
                [0, g[0]],
                [0.55, g[1]],
                [1, g[2]],
              ]
            : LN[c.type].grad
        }
      />
      <View style={[styles.bb, styles.b1]} />
      <View style={[styles.bb, styles.b2]} />
      <View style={styles.em}>
        {art ? <Text style={styles.emText}>{art[0]}</Text> : <LearnIcon type={c.type} size={48} />}
      </View>
      <View style={styles.tg}>
        <LearnIcon type={c.type} size={13} />
        <Text style={styles.tgText}>{`${LN[c.type].name} · 30 sec`}</Text>
      </View>
      <Text style={styles.lcTitle}>{c.type === 'mf' ? `“${c.title}”` : c.title}</Text>
      <View style={styles.cta}>
        <Text style={styles.ctaText}>{c.type === 'mf' ? 'Myth or fact? Find out' : "Read today's card"}</Text>
        <Icon name="chevron" size={14} color="#0B2540" />
      </View>
    </Pressable>
  );
}

/** CSS color-mix(in srgb, hex pct%, #fff) */
function mixWhite(hex: string, pct: number): string {
  const n = parseInt(hex.slice(1), 16);
  const m = (c: number) => Math.round(c * (pct / 100) + 255 * (1 - pct / 100));
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

const styles = StyleSheet.create((theme) => ({
  wrap: { paddingHorizontal: 22, gap: 14, marginTop: 14 },
  flex: { flex: 1, minWidth: 0 },
  abs: { position: 'absolute', left: 0, top: 0 },
  rot: { transform: [{ rotate: '-90deg' }] },
  card: { padding: 16, borderRadius: 24, backgroundColor: '#fff', boxShadow: '0px 16px 30px -24px rgba(11,37,64,0.6)' },
  hd: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  hdSmall: { fontSize: 11, letterSpacing: 0.9, color: theme.colors.ink3, ...font(800) },
  hdBig: { fontSize: 17, marginTop: 2, color: theme.colors.ink, ...font(800) },
  hdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 99,
    backgroundColor: '#EEF6FA',
  },
  hdBtnText: { fontSize: 12, color: '#0A86B3', ...font(800) },
  trk: { height: 14, marginTop: 30, marginBottom: 6, borderRadius: 99, backgroundColor: '#F1F5F8' },
  sg: { position: 'absolute', top: 0, bottom: 0, borderRadius: 99, overflow: 'hidden' },
  sgFill: { height: '100%', borderRadius: 99 },
  nw: {
    position: 'absolute',
    top: -6,
    bottom: -6,
    width: 2,
    marginLeft: -1,
    borderRadius: 2,
    backgroundColor: theme.colors.ink,
    alignItems: 'center',
  },
  nwTag: { position: 'absolute', bottom: '100%', marginBottom: 2, width: 40, alignItems: 'center' },
  nwText: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: theme.colors.ink,
    color: '#fff',
    fontSize: 9.5,
    ...font(800),
  },
  ax: { flexDirection: 'row', justifyContent: 'space-between' },
  axText: { fontSize: 10.5, color: theme.colors.ink3, ...font(700) },
  rw: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEF3F6',
  },
  rg: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  rgText: { position: 'absolute', fontSize: 11, color: theme.colors.ink, ...font(800) },
  rwName: { fontSize: 15, color: theme.colors.ink, ...font(800) },
  rwSub: { fontSize: 12, marginTop: 1, color: theme.colors.ink3, ...font(600) },
  ch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 99,
    backgroundColor: '#F1F5F8',
  },
  chText: { fontSize: 11.5, color: theme.colors.ink2, ...font(800) },
  chDone: { backgroundColor: '#E3F6EA' },
  chDoneText: { color: '#0F7A3D' },
  sk: {
    padding: 16,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FCDCC4',
    boxShadow: '0px 16px 30px -24px rgba(234,88,12,0.6)',
  },
  fill: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  tp: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fl: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    boxShadow: '0px 8px 16px -10px rgba(234,88,12,0.6)',
  },
  flText: { fontSize: 28 },
  skNum: { fontSize: 30, lineHeight: 32, color: '#EA580C', ...font(800) },
  skSmall: { fontSize: 12.5, color: theme.colors.ink2, ...font(700) },
  bs: { alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 14, backgroundColor: '#fff' },
  bsLabel: { fontSize: 10.5, letterSpacing: 0.6, color: theme.colors.ink3, ...font(800) },
  bsNum: { fontSize: 18, color: theme.colors.ink, ...font(800) },
  wk: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  wkDay: { flex: 1, alignItems: 'center', gap: 6 },
  wkI: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(234,88,12,0.08)',
  },
  wkY: { backgroundColor: '#fff', borderWidth: 2.5, borderColor: '#F97316' },
  wkN: { backgroundColor: '#fff', borderWidth: 2, borderColor: 'rgba(11,37,64,0.18)' },
  wkF: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(234,88,12,0.6)',
  },
  wkInner: {
    width: 23,
    height: 23,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF6EC',
  },
  wkEmoji: { fontSize: 15 },
  wkEmojiSm: { fontSize: 12 },
  wkText: { fontSize: 10.5, color: theme.colors.ink2, ...font(800) },
  pg: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  pgB: { flex: 1, height: 6, borderRadius: 99, overflow: 'hidden', backgroundColor: 'rgba(234,88,12,0.14)' },
  pgI: { height: '100%', borderRadius: 99, overflow: 'hidden' },
  pgText: { fontSize: 11.5, color: theme.colors.ink2, ...font(700) },
  lc: {
    minHeight: 178,
    padding: 18,
    borderRadius: 26,
    overflow: 'hidden',
    boxShadow: '0px 18px 30px -20px rgba(11,37,64,0.8)',
  },
  bb: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
  b1: { right: -30, top: -30, width: 150, height: 150 },
  b2: { right: 70, bottom: -40, width: 90, height: 90 },
  em: { position: 'absolute', right: 18, top: 18 },
  emText: { fontSize: 54, lineHeight: 62 },
  tg: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 5,
    height: 24,
    paddingHorizontal: 9,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  tgText: { fontSize: 11, color: '#fff', ...font(800) },
  lcTitle: {
    maxWidth: '78%',
    marginTop: 'auto',
    paddingTop: 22,
    fontSize: 20,
    lineHeight: 26,
    color: '#fff',
    ...font(800),
  },
  cta: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 99,
    backgroundColor: '#fff',
  },
  ctaText: { fontSize: 13, color: theme.colors.ink, ...font(800) },
}));
