// Badges (mockup "badges"): latest badge large at the top, count by level, "Next up", then In
// progress (with progress bars) and Earned (with dates). Tap any badge for details.
import { BADGE_LEVEL, type BadgeState } from '@hc/shared';
import { useState } from 'react';
import { Modal, Pressable, Share, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Screen, TopBar } from '../../components';
import { useChallenges } from '../../data/challenges';
import { font } from '../../theme/fonts';
import { BadgeArt } from './art';
import { fmtDay } from './ChallengesScreen';

const PIP: Record<string, string> = { b: '#E8A87C', s: '#E2E8EE', g: '#F5C94A' };
const LVD: Record<string, string> = { b: '#C87941', s: '#9AA7B4', g: '#E0A923' };
const LVT: Record<string, [string, string]> = {
  b: ['#FFEBDC', '#8A4A1F'],
  s: ['#EEF2F6', '#5B6B79'],
  g: ['#FFF4C7', '#8A5E00'],
};
const TILE_BG: Record<string, string> = { b: '#FFF6EE', s: '#F6F8FA', g: '#FFFAE3' };

export function BadgesScreen() {
  const { badges } = useChallenges();
  const [view, setView] = useState<'prog' | 'got'>('prog');
  const [show, setShow] = useState<BadgeState | null>(null);
  const got = badges.filter((b) => b.got).sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
  const locked = badges.filter((b) => !b.got);
  const last = got[got.length - 1];
  const next = locked.filter((b) => !b.needs).sort((x, y) => y.p / y.t - x.p / x.t)[0];
  const first = badges.find((b) => b.id === 'first')!;
  const n = (lv: string) => got.filter((b) => b.lv === lv).length;

  return (
    <View style={styles.flex}>
      <Screen>
        <TopBar title="Badges" fallback="/challenges" />
        <View style={styles.bh}>
          <Gradient
            stops={[
              [0, '#0B2540'],
              [0.55, '#0E4466'],
              [1, '#0A86B3'],
            ]}
            angle="diagonal"
          />
          <View style={styles.glow} />
          <View style={styles.top}>
            <Pressable style={styles.md} onPress={() => setShow(last ?? first)} accessibilityRole="button">
              <View style={styles.halo} />
              <BadgeArt icon={(last ?? first).icon} lv={(last ?? first).lv} width={86} locked={!last} />
              {!last ? (
                <View style={styles.lock}>
                  <Icon name="lock" size={14} color="#0B2540" />
                </View>
              ) : null}
            </Pressable>
            <View style={styles.flex}>
              <AppText style={styles.whL}>{last ? 'LATEST BADGE' : 'YOUR FIRST BADGE'}</AppText>
              <AppText style={styles.bhN}>{last ? last.name : 'One sip away'}</AppText>
              <AppText style={styles.bhS}>
                {last ? `${BADGE_LEVEL[last.lv]} · earned ${fmtDay(last.date!)}` : 'Log a sip to earn First Sip'}
              </AppText>
            </View>
          </View>
          <View style={styles.prog}>
            <View style={styles.progRow}>
              <AppText style={styles.progB}>{`${got.length} of ${badges.length} earned`}</AppText>
              <AppText style={styles.progS}>{`${n('g')} gold · ${n('s')} silver · ${n('b')} bronze`}</AppText>
            </View>
            <View style={styles.pips}>
              {[...got, ...locked].map((b) => (
                <View key={b.id} style={[styles.pip, b.got ? { backgroundColor: PIP[b.lv] } : null]} />
              ))}
            </View>
          </View>
          {next ? (
            <Pressable style={styles.next} onPress={() => setShow(next)} accessibilityRole="button">
              <AppText style={styles.nextL}>NEXT UP</AppText>
              <AppText style={styles.nextB}>{next.name}</AppText>
              <AppText style={styles.nextE}>{`${next.t - next.p} more ${next.u}`}</AppText>
              <Icon name="chevron" size={13} color="#fff" />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.tabs}>
          {(
            [
              ['prog', 'In progress', locked.length],
              ['got', 'Earned', got.length],
            ] as const
          ).map(([k, l, c]) => {
            const on = view === k;
            return (
              <Pressable
                key={k}
                onPress={() => setView(k)}
                style={[styles.tab, on ? styles.tabOn : null]}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
              >
                <AppText style={[styles.tabT, on ? styles.white : null]}>{l}</AppText>
                <View style={[styles.tabN, on ? styles.tabNOn : null]}>
                  <AppText style={[styles.tabNT, on ? styles.white : null]}>{String(c)}</AppText>
                </View>
              </Pressable>
            );
          })}
        </View>

        {view === 'got' ? (
          got.length ? (
            <View style={styles.grid}>
              {[...got].reverse().map((b) => (
                <Pressable
                  key={b.id}
                  style={[styles.bt, { backgroundColor: TILE_BG[b.lv] }]}
                  onPress={() => setShow(b)}
                >
                  <BadgeArt icon={b.icon} lv={b.lv} width={58} />
                  <AppText style={styles.btB}>{b.name}</AppText>
                  <View style={styles.btS}>
                    <View style={[styles.lvd, { backgroundColor: LVD[b.lv] }]} />
                    <AppText style={styles.btST}>{`${BADGE_LEVEL[b.lv]} · ${fmtDay(b.date!)}`}</AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.nu}>
              <View style={styles.nuIll}>
                <Icon name="star" size={28} color="#0A8FBF" />
              </View>
              <AppText style={styles.nuB}>No badges yet</AppText>
              <AppText style={styles.nuP}>Badges you earn show here, with the day you earned them.</AppText>
              <View style={styles.mt12}>
                <Button title="See what to earn" size="small" onPress={() => setView('prog')} />
              </View>
            </View>
          )
        ) : (
          <View style={styles.list}>
            {locked.map((b) => (
              <Pressable key={b.id} style={styles.br} onPress={() => setShow(b)} accessibilityRole="button">
                <BadgeArt icon={b.icon} lv={b.lv} width={48} locked />
                <View style={styles.flex}>
                  <View style={styles.brT}>
                    <AppText style={styles.brTT}>{b.name}</AppText>
                    <View style={[styles.lvt, { backgroundColor: LVT[b.lv]![0] }]}>
                      <AppText style={[styles.lvtT, { color: LVT[b.lv]![1] }]}>{BADGE_LEVEL[b.lv]}</AppText>
                    </View>
                  </View>
                  <AppText style={styles.brS}>{b.how}</AppText>
                  <View style={styles.brB}>
                    <View style={[styles.brBI, { width: `${(b.p / b.t) * 100}%` }]}>
                      <Gradient
                        stops={[
                          [0, '#3FC4EA'],
                          [1, '#0A8FBF'],
                        ]}
                        angle="horizontal"
                      />
                    </View>
                  </View>
                  <View style={styles.brF}>
                    <AppText style={styles.brFT}>{`${b.p} of ${b.t} ${b.u}`}</AppText>
                    {b.needs ? <AppText style={styles.brFS}>{b.needs}</AppText> : null}
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </Screen>
      <BadgePop badge={show} onClose={() => setShow(null)} />
    </View>
  );
}

function BadgePop({ badge, onClose }: { badge: BadgeState | null; onClose: () => void }) {
  return (
    <Modal visible={!!badge} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable style={styles.pop} onPress={onClose}>
        {badge ? (
          <Pressable style={styles.popCard} onPress={() => undefined}>
            <BadgeArt icon={badge.icon} lv={badge.lv} width={104} locked={!badge.got} />
            <AppText variant="label" style={styles.mt8}>{`${BADGE_LEVEL[badge.lv].toUpperCase()} BADGE`}</AppText>
            <AppText style={styles.popH}>{badge.name}</AppText>
            <AppText style={styles.popP}>
              {badge.got ? `${badge.how} Earned ${fmtDay(badge.date!)}.` : `To unlock: ${badge.how}`}
            </AppText>
            {!badge.got ? <AppText style={styles.popProg}>{`${badge.p} of ${badge.t} ${badge.u}`}</AppText> : null}
            {badge.got ? (
              <View style={[styles.mt16, styles.stretch]}>
                <Button
                  title="Share"
                  icon="share"
                  onPress={() =>
                    Share.share({
                      message: `I earned the ${badge.name} badge on Hydration Care. (Hydration Care by Boldstuff)`,
                    }).catch(() => undefined)
                  }
                />
              </View>
            ) : null}
            <View style={[styles.mt8, styles.stretch]}>
              <Button title="Close" variant="ghost" onPress={onClose} />
            </View>
          </Pressable>
        ) : null}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  white: { color: '#fff' },
  stretch: { alignSelf: 'stretch' },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  bh: { marginTop: 4, borderRadius: 28, padding: 16, overflow: 'hidden' },
  glow: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(34,195,238,0.22)',
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  md: { width: 92, height: 104, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    top: 30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(127,227,247,0.22)',
  },
  lock: {
    position: 'absolute',
    right: 2,
    bottom: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whL: { fontSize: 11.5, ...font(800), letterSpacing: 1.1, color: '#BDF3FF' },
  bhN: { fontSize: 22, ...font(800), letterSpacing: -0.4, color: '#fff', marginTop: 2 },
  bhS: { fontSize: 12.5, color: 'rgba(255,255,255,0.8)', marginTop: 3, lineHeight: 17 },
  prog: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  progRow: { flexDirection: 'row', alignItems: 'center' },
  progB: { flex: 1, fontSize: 14, ...font(800), color: '#fff' },
  progS: { fontSize: 11.5, color: 'rgba(255,255,255,0.7)' },
  pips: { flexDirection: 'row', gap: 4, marginTop: 8 },
  pip: { flex: 1, height: 8, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.18)' },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(127,227,247,0.16)',
  },
  nextL: { fontSize: 10.5, ...font(800), letterSpacing: 0.8, color: '#BDF3FF' },
  nextB: { fontSize: 13, ...font(800), color: '#fff' },
  nextE: { marginLeft: 'auto', fontSize: 13, ...font(700), color: '#7FE3F7' },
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  bt: {
    width: '31.5%',
    alignItems: 'center',
    gap: 3,
    paddingTop: 12,
    paddingBottom: 10,
    paddingHorizontal: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  btB: { fontSize: 12.5, ...font(800), color: theme.colors.ink, textAlign: 'center', marginTop: 2, lineHeight: 15 },
  btS: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  btST: { fontSize: 10.5, ...font(700), color: theme.colors.ink3 },
  lvd: { width: 7, height: 7, borderRadius: 4 },
  list: { gap: 10, marginTop: 10 },
  br: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.06)',
  },
  brT: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brTT: { fontSize: 14.5, ...font(800), color: theme.colors.ink },
  lvt: { borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 },
  lvtT: { fontSize: 10, ...font(800) },
  brS: { fontSize: 12, color: theme.colors.ink3, marginTop: 2 },
  brB: { height: 7, borderRadius: 99, backgroundColor: 'rgba(11,37,64,0.07)', marginTop: 8, overflow: 'hidden' },
  brBI: { height: '100%', borderRadius: 99, overflow: 'hidden' },
  brF: { flexDirection: 'row', marginTop: 5 },
  brFT: { flex: 1, fontSize: 11.5, ...font(700), color: theme.colors.ink2 },
  brFS: { fontSize: 11.5, ...font(600), color: theme.colors.ink3 },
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
  pop: { flex: 1, backgroundColor: 'rgba(11,37,64,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  popCard: {
    width: '100%',
    borderRadius: 28,
    backgroundColor: '#fff',
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 18,
    alignItems: 'center',
  },
  popH: { fontSize: 22, ...font(800), marginTop: 8, color: theme.colors.ink, textAlign: 'center' },
  popP: { fontSize: 14, color: theme.colors.ink2, marginTop: 6, lineHeight: 20, textAlign: 'center' },
  popProg: {
    marginTop: 10,
    fontSize: 12.5,
    ...font(800),
    color: '#5B21B6',
    backgroundColor: '#EDE9FE',
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 4,
    overflow: 'hidden',
  },
}));
