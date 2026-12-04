// Home 1: light hero (hv1 in the final mockup), styled with Unistyles 3 + our own components.
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { BottleStage } from './BottleStage';
import { Gradient } from '../../components/Gradient';
import { Icon } from '../../components/Icon';
import { SAFETY_TEXT } from '@hc/shared';
import { Note } from '../../components/Card';
import { BOTTLE, fmtL, fmtMl, greeting, USER } from './model';
import type { StoredSip } from '../../data/sipStore';
import type { Hydration } from './useHydration';
import { font } from '../../theme/fonts';

export function Home({
  h,
  name,
  onLog,
  onTap,
  onGoal,
  onRefill,
  onRemove,
  waitSec,
  tapLocked = false,
}: {
  h: Hydration;
  name: string;
  onLog: () => void;
  onTap: () => void;
  onGoal: () => void;
  onRefill: () => void;
  onRemove: (sip: StoredSip) => void;
  /** seconds until the next sip can be logged (45-second rule), or 0 */
  waitSec: number;
  /** tap-to-log is Premium (set in admin): show a small lock and open Premium on press */
  tapLocked?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
        <Gradient stops={theme.gradients.hero} />

        <View style={styles.header}>
          <Pressable style={styles.avatar} accessibilityLabel="Open menu" onPress={() => router.push('/me')}>
            <Text style={styles.avatarText}>{(name || '?')[0]!.toUpperCase()}</Text>
            <View style={styles.avatarMenu}>
              <Icon name="menu" size={9} color={theme.colors.ink} stroke={3} />
            </View>
          </Pressable>
          <View style={styles.greet}>
            <Text style={styles.greetSmall}>{greeting()}</Text>
            <Text style={styles.greetName}>{name || 'there'}</Text>
          </View>
          <Pressable
            style={styles.points}
            accessibilityLabel={`${USER.points} points`}
            onPress={() => router.push('/wallet')}
          >
            <Icon name="star" size={13} color={theme.colors.points} />
            <Text style={styles.pointsText}>{fmtMl(USER.points)}</Text>
          </Pressable>
          <Pressable style={styles.bell} accessibilityLabel="Notifications" onPress={() => router.push('/reminders')}>
            <Icon name="bell" size={18} color={theme.colors.ink} />
          </Pressable>
        </View>

        <View style={styles.big}>
          <Pressable
            onPress={onGoal}
            accessibilityRole="button"
            accessibilityLabel={`${fmtMl(h.loggedMl)} of ${fmtMl(h.goalMl)} ml. Change daily goal`}
          >
            <Text style={styles.bigNum}>
              {fmtMl(h.loggedMl)}
              <Text style={styles.bigGoal}> / {fmtMl(h.goalMl)} ml</Text>
            </Text>
          </Pressable>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${h.pct}%` }]}>
              <Gradient stops={theme.gradients.bar} angle="diagonal" />
            </View>
          </View>
          <View style={styles.barFoot}>
            <Text style={styles.barText}>
              <Text style={styles.barStrong}>{h.pct}%</Text> of goal
            </Text>
            <Text style={styles.barText}>{h.sipsToGo ? `${h.sipsToGo} sips to go` : 'Goal reached 🎉'}</Text>
          </View>
        </View>

        <View style={styles.stage}>
          <BottleStage leftMl={h.bottleLeftMl} height={320} />
        </View>

        <View style={styles.paceRow}>
          <View style={styles.pace}>
            <Icon name="drop" size={14} color={theme.colors.accentDeep} />
            <Text style={styles.paceText}>
              <Text style={styles.paceStrong}>{fmtL(h.bottleLeftMl)}</Text> left in bottle
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.logBar}>
        <Pressable
          style={({ pressed }) => [styles.logBtn, pressed && styles.pressed]}
          onPress={onLog}
          accessibilityRole="button"
        >
          <Gradient stops={theme.gradients.log} angle="diagonal" />
          <View style={styles.logIcon}>
            <Icon name="drop" size={20} color="#fff" />
          </View>
          <Text style={styles.logText}>Log water</Text>
          <Text style={styles.logSmall}>{h.sipMl} ml</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.tapBtn, pressed && styles.pressed]}
          onPress={onTap}
          accessibilityLabel={tapLocked ? 'Tap your bottle (Premium)' : 'Tap your bottle'}
        >
          <Icon name="nfc" size={22} color={theme.colors.accentDeep} />
          {tapLocked ? (
            <View style={styles.tapLock}>
              <Icon name="lock" size={10} color={theme.colors.premInk} stroke={2.6} />
            </View>
          ) : null}
        </Pressable>
      </View>

      {waitSec > 0 ? (
        <View style={styles.waitRow} accessibilityLiveRegion="polite">
          <Text style={styles.waitText}>
            Two sips logged back to back. Next sip in <Text style={styles.waitStrong}>{waitSec} s</Text>
          </Text>
        </View>
      ) : null}

      <View style={styles.cards}>
        {h.safety.level !== 'ok' ? (
          <Note tone={h.safety.level === 'gentle' ? 'neutral' : 'warn'} icon="info">
            {`${SAFETY_TEXT[h.safety.level].title}. ${SAFETY_TEXT[h.safety.level].body}`}
          </Note>
        ) : null}
        {h.bottle === 'empty' ? (
          <View style={styles.bottleCard}>
            <Text style={styles.cardTitle}>Is your bottle empty?</Text>
            <Text style={styles.cardBody}>Sips keep counting either way.</Text>
            <View style={styles.cardButtons}>
              <Pressable style={[styles.cardBtn, styles.cardBtnOn]} onPress={onRefill} accessibilityRole="button">
                <Text style={[styles.cardBtnText, styles.cardBtnTextOn]}>I refilled it</Text>
              </Pressable>
              <Pressable style={styles.cardBtn} onPress={h.stillHasWater} accessibilityRole="button">
                <Text style={styles.cardBtnText}>Still has water</Text>
              </Pressable>
            </View>
          </View>
        ) : h.bottle === 'low' ? (
          <Note icon="drop">About one sip left. Refill when you are near water, then tap Refill so we keep count.</Note>
        ) : null}
      </View>

      {h.bottleLeftMl < BOTTLE.capacityMl && h.bottle !== 'empty' ? (
        <Pressable
          style={({ pressed }) => [styles.refill, pressed && styles.pressed]}
          onPress={onRefill}
          accessibilityRole="button"
        >
          <Icon name="undo" size={15} color="#0A8FBF" stroke={2.4} />
          <Text style={styles.refillText}>Refill</Text>
        </Pressable>
      ) : null}

      <View style={styles.today}>
        <Text style={styles.todayLabel}>TODAY</Text>
        {h.today.length === 0 ? (
          <Text style={styles.empty}>No sips yet today. Log your first one above.</Text>
        ) : (
          <View style={styles.list}>
            {h.today.map((s, i) => (
              <View key={s.id} style={[styles.item, i > 0 && styles.itemLine]}>
                <View style={styles.itemIcon}>
                  <Icon name={s.source === 'tap' ? 'nfc' : 'drop'} size={16} color={theme.colors.accentDeep} />
                </View>
                <View style={styles.itemText}>
                  <Text style={styles.itemMl}>{s.ml} ml</Text>
                  <Text style={styles.itemSub}>
                    {timeOf(s.at)} · {s.source === 'tap' ? 'Bottle tap' : 'Added by hand'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => onRemove(s)}
                  hitSlop={10}
                  style={styles.itemRemove}
                  accessibilityLabel={`Remove ${s.ml} ml at ${timeOf(s.at)}`}
                >
                  <Icon name="close" size={16} color={theme.colors.ink3} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

const styles = StyleSheet.create((theme) => ({
  screen: { flex: 1, backgroundColor: theme.colors.bg },
  hero: {
    paddingHorizontal: 22,
    paddingBottom: 46,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.deep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 16, ...font(800) },
  avatarMenu: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greet: { flex: 1, minWidth: 0 },
  greetSmall: { ...theme.type.small, color: theme.colors.ink, opacity: 0.75 },
  greetName: { fontSize: 21, lineHeight: 26, ...font(800), color: theme.colors.ink },
  points: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(255,255,255,.92)',
  },
  pointsText: { fontSize: 12.5, ...font(800), color: theme.colors.points },
  bell: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    boxShadow: '0 6px 14px -10px rgba(11,37,64,0.5)',
  },
  big: { alignItems: 'center', marginTop: 14 },
  bigNum: { ...theme.type.hero, color: theme.colors.deep },
  bigGoal: { fontSize: 16, ...font(800), letterSpacing: 0, color: theme.colors.ink3 },
  bar: {
    width: 250,
    height: 8,
    marginTop: 10,
    borderRadius: 4,
    backgroundColor: 'rgba(10,61,122,.1)',
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 4, overflow: 'hidden' },
  barFoot: { width: 250, flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  barText: { ...theme.type.small, color: theme.colors.ink2 },
  barStrong: { ...font(800), color: theme.colors.deep },
  stage: { marginTop: 10 },
  paceRow: { alignItems: 'center', marginTop: 8 },
  pace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 30,
    paddingHorizontal: 13,
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(255,255,255,.92)',
  },
  paceText: { fontSize: 12.5, ...font(700), color: theme.colors.ink },
  paceStrong: { ...font(800), color: theme.colors.deep },
  logBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    marginTop: -31,
    padding: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    boxShadow: '0 18px 34px -14px rgba(11,37,64,0.55)',
  },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 50,
    paddingLeft: 8,
    paddingRight: 22,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  logIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,.22)',
  },
  logText: { fontSize: 16, ...font(800), color: '#fff' },
  logSmall: { fontSize: 12.5, ...font(700), color: 'rgba(255,255,255,.85)' },
  tapBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accentSoft,
  },
  tapLock: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFE08A',
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  refill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    height: 40,
    paddingHorizontal: 18,
    marginTop: 14,
    borderRadius: 13,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: 'rgba(10,156,199,.45)',
    boxShadow: '0 8px 18px -14px rgba(10,143,191,0.9)',
  },
  refillText: { fontSize: 14, ...font(800), color: '#0A8FBF' },
  waitRow: { alignItems: 'center', marginTop: 12, paddingHorizontal: 22 },
  waitText: { ...theme.type.small, color: theme.colors.ink2, textAlign: 'center' },
  waitStrong: { ...font(800), color: theme.colors.deep },
  cards: { paddingHorizontal: 22, marginTop: 14, gap: 10 },
  bottleCard: {
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  cardTitle: { ...theme.type.h3, color: theme.colors.ink },
  cardBody: { ...theme.type.small, color: theme.colors.ink2, marginTop: 2 },
  cardButtons: { flexDirection: 'row', gap: 8, marginTop: 12 },
  cardBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface2,
  },
  cardBtnOn: { backgroundColor: theme.colors.accentDeep },
  cardBtnText: { fontSize: 14, ...font(800), color: theme.colors.ink },
  cardBtnTextOn: { color: '#fff' },
  today: { paddingHorizontal: 22, marginTop: 22 },
  todayLabel: { ...theme.type.label, color: theme.colors.ink3, marginBottom: 8, marginLeft: 4 },
  empty: { ...theme.type.small, color: theme.colors.ink3, marginLeft: 4 },
  list: {
    borderRadius: theme.radius.group,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    overflow: 'hidden',
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  itemLine: { borderTopWidth: 1, borderTopColor: theme.colors.line },
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accentSoft,
  },
  itemText: { flex: 1 },
  itemMl: { fontSize: 15, ...font(800), color: theme.colors.ink },
  itemSub: { ...theme.type.small, color: theme.colors.ink3 },
  itemRemove: { padding: 6 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
}));
