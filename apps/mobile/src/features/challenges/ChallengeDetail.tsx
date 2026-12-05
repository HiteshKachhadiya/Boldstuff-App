// Challenge detail (mockup "chald"): coloured header, progress and reward, a month calendar of the
// challenge window (met, missed, today, to come), how it counts, and Join / Leave / Share.
import { WEEKDAY_LETTERS, parseDay, type ChallengeId, type ChallengeState } from '@hc/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Screen, TopBar } from '../../components';
import { joinChallenge, leaveChallenge, remindWhenOpen, useChallenges } from '../../data/challenges';
import { font } from '../../theme/fonts';
import { ChIcon, LOOK_GRAD } from './art';
import { fmtDay, shareChallenge } from './ChallengesScreen';

export function ChallengeDetail() {
  const { id } = useLocalSearchParams<{ id: ChallengeId }>();
  const { list } = useChallenges();
  const c = list.find((x) => x.id === id);
  if (!c) {
    return (
      <Screen>
        <TopBar fallback="/challenges" />
        <AppText variant="lead">This challenge is not available.</AppText>
      </Screen>
    );
  }
  const [a, b] = LOOK_GRAD[c.look];
  const lbl =
    c.st === 'done'
      ? `Completed ${c.doneOn ? fmtDay(c.doneOn) : ''}`
      : c.st === 'active'
        ? 'Your progress'
        : (c.soon ?? c.needs ?? 'Not joined yet');

  return (
    <Screen>
      <TopBar fallback="/challenges" />
      <View style={styles.hero}>
        <Gradient
          stops={[
            [0, a],
            [1, b],
          ]}
          angle="diagonal"
        />
        <View style={styles.bi}>
          <ChIcon name={c.icon} size={30} color="#fff" />
        </View>
        <AppText style={styles.heroH}>{c.name}</AppText>
        <AppText style={styles.heroP}>{c.rule}</AppText>
      </View>

      <View style={styles.row}>
        <View style={styles.flex}>
          <AppText variant="label">{lbl.toUpperCase()}</AppText>
          <AppText variant="h2" style={styles.mt4}>{`${c.prog} of ${c.tgt} ${c.unit}`}</AppText>
        </View>
        <View style={styles.pts}>
          <AppText style={styles.ptsT}>{`+${c.pts} pts`}</AppText>
        </View>
      </View>

      <Calendar c={c} />

      <View style={styles.card}>
        <AppText style={styles.cardH}>How it counts</AppText>
        {[
          'Only days you meet your goal count. Drinking more than your goal never adds anything.',
          "Sips logged by tapping too fast don't count, and refill corrections are included.",
          'Points are added when the challenge is complete, up to 150 points a day.',
        ].map((r) => (
          <View key={r} style={styles.li}>
            <View style={styles.dot} />
            <AppText style={styles.liT}>{r}</AppText>
          </View>
        ))}
      </View>

      {c.st === 'avail' && !c.soon && !c.needs ? (
        <View style={styles.mt16}>
          <Button
            title="Join challenge"
            onPress={() => {
              joinChallenge(c.id);
              router.back();
            }}
          />
        </View>
      ) : null}
      {c.st === 'avail' && c.soon ? (
        <View style={styles.mt16}>
          <Button title="Remind me when it opens" variant="secondary" onPress={() => remindWhenOpen(c.id)} />
        </View>
      ) : null}
      {c.st === 'active' && !c.auto ? (
        <View style={styles.mt12}>
          <Button
            title="Leave challenge"
            variant="ghost"
            onPress={() => {
              leaveChallenge(c.id);
              router.back();
            }}
          />
        </View>
      ) : null}
      {c.st === 'done' ? (
        <View style={styles.mt16}>
          <Button title="Share this" icon="share" onPress={() => shareChallenge(c)} />
        </View>
      ) : null}
    </Screen>
  );
}

const monthKey = (day: string) => {
  const d = parseDay(day);
  return d.getFullYear() * 12 + d.getMonth();
};

function Calendar({ c }: { c: ChallengeState }) {
  const days = c.cal;
  const anchor = days.find((x) => x.s === 'td') ?? days[days.length - 1];
  const [cm, setCm] = useState(() => (anchor ? monthKey(anchor.day) : 0));
  if (c.soon) {
    return (
      <View style={styles.soon}>
        <Icon name="clock" size={18} color="#3A5368" />
        <AppText style={styles.soonT}>{`${c.soon}. Your calendar appears here once it starts.`}</AppText>
      </View>
    );
  }
  if (!days.length) return null;
  const k0 = monthKey(days[0]!.day);
  const k1 = monthKey(days[days.length - 1]!.day);
  const m = Math.max(k0, Math.min(k1, cm));
  const y = Math.floor(m / 12);
  const mo = m % 12;
  const first = new Date(y, mo, 1);
  const nd = new Date(y, mo + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const map = Object.fromEntries(days.map((x) => [x.day, x.s]));
  const key = (d: number) => `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const ok = days.filter((x) => x.s === 'ok').length;
  const no = days.filter((x) => x.s === 'no').length;
  const need = Math.max(0, c.tgt - c.prog);
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: nd }, (_, i) => i + 1)];

  return (
    <View style={styles.cal}>
      <View style={styles.st}>
        <View style={[styles.stI, { backgroundColor: '#E6F7FC' }]}>
          <AppText style={[styles.stB, { color: '#0A8FBF' }]}>{String(ok)}</AppText>
          <AppText style={styles.stS}>Goal met</AppText>
        </View>
        <View style={[styles.stI, { backgroundColor: '#FDF0F0' }]}>
          <AppText style={[styles.stB, { color: '#C2353A' }]}>{String(no)}</AppText>
          <AppText style={styles.stS}>Missed</AppText>
        </View>
        <View style={[styles.stI, { backgroundColor: 'rgba(11,37,64,0.05)' }]}>
          {c.st === 'done' ? (
            <Icon name="check" size={18} color="#0B2540" stroke={3} />
          ) : (
            <AppText style={styles.stB}>{String(need)}</AppText>
          )}
          <AppText style={styles.stS}>{c.st === 'done' ? 'Completed' : 'Still needed'}</AppText>
        </View>
      </View>
      <View style={styles.hd}>
        <Pressable
          disabled={m <= k0}
          onPress={() => setCm(m - 1)}
          style={[styles.nav, m <= k0 ? styles.navOff : null]}
          accessibilityLabel="Previous month"
        >
          <View style={styles.flip}>
            <Icon name="chevron" size={15} color="#3A5368" />
          </View>
        </Pressable>
        <AppText style={styles.hdT}>{first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</AppText>
        <Pressable
          disabled={m >= k1}
          onPress={() => setCm(m + 1)}
          style={[styles.nav, m >= k1 ? styles.navOff : null]}
          accessibilityLabel="Next month"
        >
          <Icon name="chevron" size={15} color="#3A5368" />
        </Pressable>
      </View>
      <View style={styles.g}>
        {WEEKDAY_LETTERS.map((w, i) => (
          <AppText key={i} style={styles.wd}>
            {w}
          </AppText>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <View key={`e${i}`} style={styles.cell} />;
          const s = map[key(d)];
          return (
            <View
              key={d}
              style={[
                styles.cell,
                s === 'in' ? styles.cIn : null,
                s === 'no' ? styles.cNo : null,
                s === 'td' ? styles.cTd : null,
                s === 'ok' ? styles.cOk : null,
              ]}
            >
              {s === 'ok' ? (
                <Gradient
                  stops={[
                    [0, '#22C4EE'],
                    [1, '#0A8FBF'],
                  ]}
                  angle="diagonal"
                />
              ) : null}
              <AppText
                style={[
                  styles.cT,
                  s === 'in' ? styles.cTIn : null,
                  s === 'no' ? styles.cTNo : null,
                  s === 'td' ? styles.cTTd : null,
                  s === 'ok' ? styles.cTOk : null,
                ]}
              >
                {String(d)}
              </AppText>
              {s === 'ok' ? (
                <View style={styles.okDot}>
                  <Icon name="check" size={8} color="#0A8FBF" stroke={4} />
                </View>
              ) : null}
              {s === 'no' ? <View style={styles.noDot} /> : null}
              {s === 'td' ? (
                <View style={styles.tdTag}>
                  <AppText style={styles.tdTagT}>Today</AppText>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      <View style={styles.lg}>
        <View style={styles.lgI}>
          <View style={[styles.lgD, { backgroundColor: '#0A9CC7' }]} />
          <AppText style={styles.lgT}>Goal met</AppText>
        </View>
        <View style={styles.lgI}>
          <View style={[styles.lgD, styles.lgMiss]} />
          <AppText style={styles.lgT}>Missed</AppText>
        </View>
        {c.st !== 'done' ? (
          <View style={styles.lgI}>
            <View style={[styles.lgD, { backgroundColor: 'rgba(26,171,216,0.15)' }]} />
            <AppText style={styles.lgT}>To come</AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  mt4: { marginTop: 4 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  hero: { marginTop: 6, borderRadius: 26, paddingVertical: 20, paddingHorizontal: 18, overflow: 'hidden' },
  bi: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroH: { fontSize: 24, ...font(800), letterSpacing: -0.5, color: '#fff', marginTop: 12 },
  heroP: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 12 },
  pts: { height: 30, paddingHorizontal: 12, borderRadius: 99, backgroundColor: '#EDE9FE', justifyContent: 'center' },
  ptsT: { fontSize: 14, ...font(800), color: '#5B21B6' },
  cal: {
    marginTop: 12,
    paddingTop: 14,
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.05)',
  },
  st: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  stI: { flex: 1, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 14 },
  stB: { fontSize: 19, ...font(800), color: theme.colors.ink },
  stS: { fontSize: 11, ...font(700), color: theme.colors.ink3 },
  hd: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
  hdT: { fontSize: 15, ...font(800), color: theme.colors.ink },
  nav: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(11,37,64,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navOff: { opacity: 0.3 },
  flip: { transform: [{ rotate: '180deg' }] },
  g: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 5 },
  wd: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 10.5,
    ...font(800),
    color: theme.colors.ink3,
    paddingBottom: 2,
  },
  cell: {
    width: `${100 / 7 - 1.2}%`,
    marginHorizontal: '0.6%',
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  cIn: { backgroundColor: 'rgba(26,171,216,0.07)' },
  cNo: { backgroundColor: '#F4F6F8' },
  cTd: { backgroundColor: '#fff', borderWidth: 2, borderColor: theme.colors.ink },
  cOk: { overflow: 'hidden' },
  cT: { fontSize: 13.5, ...font(800), color: 'rgba(11,37,64,0.25)' },
  cTIn: { color: theme.colors.ink2 },
  cTNo: { color: theme.colors.ink3 },
  cTTd: { color: theme.colors.ink },
  cTOk: { color: '#fff' },
  okDot: {
    position: 'absolute',
    right: 4,
    top: 4,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDot: { position: 'absolute', bottom: 5, width: 5, height: 5, borderRadius: 3, backgroundColor: '#E5484D' },
  tdTag: { position: 'absolute', bottom: -5, backgroundColor: theme.colors.ink, borderRadius: 5, paddingHorizontal: 4 },
  tdTagT: { fontSize: 8, ...font(800), color: '#fff' },
  lg: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 12 },
  lgI: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  lgD: { width: 10, height: 10, borderRadius: 4 },
  lgMiss: { backgroundColor: '#F4F6F8', borderWidth: 1, borderColor: '#E5484D' },
  lgT: { fontSize: 11, ...font(700), color: theme.colors.ink3 },
  soon: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginTop: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(11,37,64,0.04)',
  },
  soonT: { flex: 1, fontSize: 13, ...font(700), color: theme.colors.ink2 },
  card: {
    marginTop: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  cardH: { fontSize: 15, ...font(800), color: theme.colors.ink },
  li: { flexDirection: 'row', gap: 10, marginTop: 6 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: theme.colors.ink2, marginTop: 7 },
  liT: { flex: 1, fontSize: 13, lineHeight: 18, color: theme.colors.ink2 },
}));
