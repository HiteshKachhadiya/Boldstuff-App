// Challenges tab (mockup "chal"): points and badges tiles, then Join / Active / Done. Every active
// challenge uses the same card; the one closest to finishing is marked "Almost there".
import { activeFirst, levelFor, parseDay, type ChallengeState } from '@hc/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Screen, TopBar, Toast, useGate, type ToastMessage } from '../../components';
import { joinChallenge, remindWhenOpen, useChallenges } from '../../data/challenges';
import { font } from '../../theme/fonts';
import { BadgeArt, ChIcon, LOOK_GRAD, LOOK_TINT } from './art';

type Tab = 'avail' | 'active' | 'done';
export const fmtDay = (day: string) =>
  parseDay(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).replace('.', '');
const unitWord = (n: number, unit: string) => (n === 1 ? unit.replace(/days$/, 'day') : unit);
let toastId = 0;

export function shareChallenge(c: ChallengeState) {
  Share.share({
    message: `I finished "${c.name}" on Hydration Care: ${c.rule} (Hydration Care by Boldstuff)`,
  }).catch(() => undefined);
}

export function ChallengesScreen() {
  const { theme } = useUnistyles();
  const { list, badges } = useChallenges();
  const points = useGate('points');
  const [tab, setTab] = useState<Tab>('active');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const active = activeFirst(list);
  const shown = tab === 'active' ? active : list.filter((c) => c.st === tab);
  const count = (t: Tab) => list.filter((c) => c.st === t).length;
  const earned = badges.filter((b) => b.got);
  const medal = earned[earned.length - 1] ?? badges[0]!;
  const lv = levelFor(0); // points arrive with the points wallet (milestone 7)
  const open = (c: ChallengeState) => router.push({ pathname: '/challenges/[id]', params: { id: c.id } });

  const join = (c: ChallengeState) => {
    if (c.soon) {
      remindWhenOpen(c.id);
      return setToast({
        id: ++toastId,
        title: c.soon,
        body: 'Seasonal challenge. We will remind you when it opens.',
        icon: 'clock',
      });
    }
    if (c.needs)
      return setToast({ id: ++toastId, title: c.needs, body: 'Add a second bottle to join this one.', icon: 'info' });
    joinChallenge(c.id);
    setTab('active');
    setToast({ id: ++toastId, title: 'Challenge joined', body: c.name, icon: 'check' });
  };

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar title="Challenges" back={false} />
        <View style={styles.cs}>
          <Pressable style={styles.csBtn} onPress={() => router.push('/wallet')} accessibilityRole="button">
            <View style={styles.coin}>
              <Gradient
                stops={[
                  [0, '#A78BFA'],
                  [1, '#5B21B6'],
                ]}
                angle="diagonal"
              />
              <ChIcon name="star" size={20} color="#fff" />
            </View>
            <View style={styles.flex}>
              <AppText style={styles.csB}>{points.unlocked ? '0 pts' : 'Points'}</AppText>
              <AppText style={styles.csS}>{points.unlocked ? `Level ${lv.n} · ${lv.name}` : 'With Premium'}</AppText>
            </View>
          </Pressable>
          <Pressable style={styles.csBtn} onPress={() => router.push('/challenges/badges')} accessibilityRole="button">
            <BadgeArt icon={medal.icon} lv={medal.lv} width={36} locked={!medal.got} />
            <View style={styles.flex}>
              <AppText style={styles.csB}>{`${earned.length} of ${badges.length}`}</AppText>
              <AppText style={styles.csS}>Badges earned</AppText>
            </View>
          </Pressable>
        </View>

        <View style={styles.tabs}>
          {(
            [
              ['avail', 'Join'],
              ['active', 'Active'],
              ['done', 'Done'],
            ] as [Tab, string][]
          ).map(([k, l]) => {
            const on = tab === k;
            return (
              <Pressable
                key={k}
                onPress={() => setTab(k)}
                style={[styles.tab, on ? styles.tabOn : null]}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
              >
                <AppText style={[styles.tabT, on ? styles.tabTOn : null]}>{l}</AppText>
                <View style={[styles.tabN, on ? styles.tabNOn : null]}>
                  <AppText style={[styles.tabNT, on ? styles.tabTOn : null]}>{String(count(k))}</AppText>
                </View>
              </Pressable>
            );
          })}
        </View>

        {tab === 'active' ? (
          shown.length ? (
            shown.map((c, i) => (
              <ActiveCard key={c.id} c={c} top={i === 0 && c.tgt - c.prog <= 2} onPress={() => open(c)} />
            ))
          ) : (
            <AppText style={styles.empty}>Nothing running. Pick one from Join.</AppText>
          )
        ) : tab === 'avail' ? (
          shown.length ? (
            <View style={styles.grid}>
              {shown.map((c) => (
                <AvailCard key={c.id} c={c} onPress={() => open(c)} onJoin={() => join(c)} />
              ))}
            </View>
          ) : (
            <AppText style={styles.empty}>Nothing here yet.</AppText>
          )
        ) : shown.length ? (
          shown.map((c) => <DoneRow key={c.id} c={c} onPress={() => open(c)} />)
        ) : (
          <View style={styles.nu}>
            <View style={styles.nuIll}>
              <Icon name="check" size={28} color="#0A8FBF" />
            </View>
            <AppText style={styles.nuB}>No finished challenges yet</AppText>
            <AppText style={styles.nuP}>Welcome Week could be your first. It finishes after 5 days with a sip.</AppText>
          </View>
        )}

        <View style={styles.foot}>
          <Icon name="drop" size={13} color={theme.colors.accent} />
          <AppText style={styles.footT}>Challenges reward steady days, never drinking more than your goal.</AppText>
        </View>
      </Screen>
      <Toast toast={toast} onHide={() => setToast(null)} />
    </View>
  );
}

function ActiveCard({ c, top, onPress }: { c: ChallengeState; top: boolean; onPress: () => void }) {
  const left = c.tgt - c.prog;
  const seg = c.tgt <= 10;
  return (
    <Pressable style={[styles.ca, top ? styles.caTop : null]} onPress={onPress} accessibilityRole="button">
      <View style={styles.caH}>
        <View style={styles.caIc}>
          <ChIcon name={c.icon} size={22} color="#0A86B3" />
        </View>
        <View style={styles.flex}>
          <View style={styles.caT}>
            <AppText style={styles.caTT}>{c.name}</AppText>
            {top ? (
              <View style={styles.caTag}>
                <AppText style={styles.caTagT}>ALMOST THERE</AppText>
              </View>
            ) : null}
          </View>
          <AppText style={styles.caR}>{c.rule}</AppText>
        </View>
        <View style={styles.caPt}>
          <AppText style={styles.caPtB}>{`+${c.pts}`}</AppText>
          <AppText style={styles.caPtS}>pts</AppText>
        </View>
      </View>
      <View style={styles.caLeft}>
        <AppText style={styles.caLeftT}>
          <AppText style={styles.caLeftB}>{`${left} more ${unitWord(left, c.unit)}`}</AppText>
          {' to finish'}
        </AppText>
        <AppText style={styles.caEnds}>{c.ends}</AppText>
      </View>
      {seg ? (
        <View style={styles.seg}>
          {Array.from({ length: c.tgt }, (_, i) => (
            <View key={i} style={[styles.segI, i < c.prog ? styles.segOk : null]}>
              {i < c.prog ? (
                <>
                  <Gradient
                    stops={[
                      [0, '#1DBBE5'],
                      [1, '#0A8FBF'],
                    ]}
                    angle="vertical"
                  />
                  <Icon name="check" size={11} color="#fff" stroke={3.4} />
                </>
              ) : null}
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.bar}>
          <View style={[styles.barI, { width: `${(c.prog / c.tgt) * 100}%` }]}>
            <Gradient
              stops={[
                [0, '#3FC4EA'],
                [1, '#0A8FBF'],
              ]}
              angle="horizontal"
            />
          </View>
        </View>
      )}
      <AppText style={styles.caF}>{`${c.prog} of ${c.tgt} ${c.unit} done`}</AppText>
    </Pressable>
  );
}

function AvailCard({ c, onPress, onJoin }: { c: ChallengeState; onPress: () => void; onJoin: () => void }) {
  const [a, b] = LOOK_GRAD[c.look];
  const off = !!(c.soon || c.needs);
  return (
    <Pressable style={styles.av} onPress={onPress} accessibilityRole="button" accessibilityLabel={c.name}>
      <View style={styles.avb}>
        <Gradient
          stops={[
            [0, a],
            [1, b],
          ]}
          angle="diagonal"
        />
        <ChIcon name={c.icon} size={38} color="#fff" />
        <View style={styles.avEm}>
          <AppText style={styles.avEmT}>{c.soon ?? `+${c.pts} pts`}</AppText>
        </View>
      </View>
      <View style={styles.avt}>
        <AppText style={styles.avB}>{c.name}</AppText>
        <AppText style={styles.avS}>{c.rule}</AppText>
        <Pressable onPress={onJoin} style={[styles.avBtn, off ? styles.avBtnOff : null]} accessibilityRole="button">
          <AppText style={[styles.avBtnT, off ? styles.avBtnTOff : null]}>
            {c.soon ? 'Remind me' : (c.needs ?? 'Join')}
          </AppText>
        </Pressable>
      </View>
    </Pressable>
  );
}

function DoneRow({ c, onPress }: { c: ChallengeState; onPress: () => void }) {
  const [bg, col] = LOOK_TINT[c.look];
  return (
    <Pressable style={styles.dn} onPress={onPress} accessibilityRole="button">
      <View style={[styles.dnIc, { backgroundColor: bg }]}>
        <ChIcon name={c.icon} size={24} color={col} />
      </View>
      <View style={styles.flex}>
        <AppText style={styles.dnT}>{c.name}</AppText>
        <AppText style={styles.dnS}>{c.doneOn ? `Completed ${fmtDay(c.doneOn)}` : 'Completed'}</AppText>
      </View>
      <Pressable onPress={() => shareChallenge(c)} style={styles.sh} accessibilityLabel={`Share ${c.name}`}>
        <Icon name="share" size={15} color="#0A86B3" />
      </Pressable>
      <View style={styles.got}>
        <Icon name="check" size={12} color="#0F7A3D" stroke={3} />
        <AppText style={styles.gotT}>{`+${c.pts}`}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  cs: { flexDirection: 'row', gap: 10, marginTop: 4 },
  csBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  coin: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  csB: { fontSize: 16, ...font(800), color: theme.colors.ink },
  csS: { fontSize: 11.5, ...font(700), color: theme.colors.ink3, marginTop: 1 },
  tabs: { flexDirection: 'row', gap: 8, marginTop: 18 },
  tab: {
    flex: 1,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(11,37,64,0.05)',
  },
  tabOn: { backgroundColor: theme.colors.ink },
  tabT: { fontSize: 14, ...font(700), color: theme.colors.ink2 },
  tabTOn: { color: '#fff' },
  tabN: {
    minWidth: 20,
    height: 20,
    borderRadius: 99,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,37,64,0.08)',
  },
  tabNOn: { backgroundColor: 'rgba(255,255,255,0.2)' },
  tabNT: { fontSize: 11.5, ...font(800), color: theme.colors.ink2 },
  empty: {
    marginTop: 10,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(11,37,64,0.12)',
    textAlign: 'center',
    fontSize: 13.5,
    ...font(600),
    color: theme.colors.ink3,
  },
  ca: {
    marginTop: 12,
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  caTop: { borderColor: '#0A9CC7' },
  caH: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  caIc: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#E6F6FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  caT: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  caTT: { fontSize: 15.5, ...font(800), color: theme.colors.ink },
  caTag: { backgroundColor: '#BDF3FF', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  caTagT: { fontSize: 10.5, ...font(800), letterSpacing: 0.4, color: '#075E7E' },
  caR: { fontSize: 12.5, color: theme.colors.ink3, marginTop: 2, lineHeight: 17 },
  caPt: {
    minWidth: 52,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: '#F3EEFF',
  },
  caPtB: { fontSize: 16, ...font(800), color: '#5B21B6', lineHeight: 18 },
  caPtS: { fontSize: 10, ...font(800), color: '#5B21B6', marginTop: 2 },
  caLeft: { flexDirection: 'row', alignItems: 'baseline', marginTop: 12 },
  caLeftT: { flex: 1, fontSize: 13.5, color: theme.colors.ink2 },
  caLeftB: { fontSize: 13.5, ...font(800), color: '#0A86B3' },
  caEnds: { fontSize: 12, ...font(700), color: theme.colors.ink3 },
  seg: { flexDirection: 'row', gap: 5, marginTop: 8 },
  segI: {
    flex: 1,
    height: 22,
    borderRadius: 7,
    overflow: 'hidden',
    backgroundColor: 'rgba(11,37,64,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segOk: { backgroundColor: '#0A8FBF' },
  bar: { height: 10, borderRadius: 99, backgroundColor: 'rgba(11,37,64,0.07)', marginTop: 8, overflow: 'hidden' },
  barI: { height: '100%', borderRadius: 99, overflow: 'hidden' },
  caF: { fontSize: 11.5, ...font(600), color: theme.colors.ink3, marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  av: {
    width: '48.5%',
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  avb: { height: 86, alignItems: 'center', justifyContent: 'center' },
  avEm: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  avEmT: { fontSize: 11, ...font(800), color: '#fff' },
  avt: { padding: 12, paddingTop: 10, flex: 1 },
  avB: { fontSize: 14, ...font(800), color: theme.colors.ink, lineHeight: 17 },
  avS: { flex: 1, fontSize: 11.5, color: theme.colors.ink3, marginTop: 3, lineHeight: 15.5 },
  avBtn: {
    marginTop: 10,
    height: 32,
    borderRadius: 99,
    backgroundColor: theme.colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avBtnOff: { backgroundColor: 'rgba(11,37,64,0.08)' },
  avBtnT: { fontSize: 13, ...font(800), color: '#fff' },
  avBtnTOff: { color: theme.colors.ink2 },
  dn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  dnIc: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dnT: { fontSize: 15, ...font(800), color: theme.colors.ink },
  dnS: { fontSize: 12.5, color: theme.colors.ink3, marginTop: 2 },
  sh: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF6FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  got: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 99,
    backgroundColor: '#E3F6EA',
  },
  gotT: { fontSize: 12, ...font(800), color: '#0F7A3D' },
  nu: {
    marginTop: 12,
    paddingTop: 26,
    paddingBottom: 22,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: '#F7FCFE',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(10,156,199,0.25)',
    alignItems: 'center',
  },
  nuIll: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: '#E0F4FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nuB: { marginTop: 12, fontSize: 16.5, ...font(800), color: theme.colors.ink },
  nuP: { marginTop: 4, fontSize: 13, lineHeight: 19, ...font(600), color: theme.colors.ink3, textAlign: 'center' },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 18 },
  footT: { fontSize: 12, ...font(600), color: theme.colors.ink3, flexShrink: 1 },
}));
