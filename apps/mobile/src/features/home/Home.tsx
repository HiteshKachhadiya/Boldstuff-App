// Home 1: light hero (hv1 in the final mockup), styled with Unistyles 3 + our own components.
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { BottleStage } from './BottleStage';
import { Gradient } from '../../components/Gradient';
import { Icon } from '../../components/Icon';
import { BOTTLE, fmtL, fmtMl, GOAL_ML, greeting, SIP_ML, USER } from './model';
import type { Hydration } from './useHydration';
import { font } from '../../theme/fonts';

export function Home({ h, onLog, onTap }: { h: Hydration; onLog: () => void; onTap: () => void }) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
        <Gradient stops={theme.gradients.hero} />

        <View style={styles.header}>
          <Pressable style={styles.avatar} accessibilityLabel="Open menu" onPress={() => router.push('/me')}>
            <Text style={styles.avatarText}>{USER.firstName[0]}</Text>
            <View style={styles.avatarMenu}>
              <Icon name="menu" size={9} color={theme.colors.ink} stroke={3} />
            </View>
          </Pressable>
          <View style={styles.greet}>
            <Text style={styles.greetSmall}>{greeting()}</Text>
            <Text style={styles.greetName}>{USER.firstName}</Text>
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
          <Text style={styles.bigNum}>
            {fmtMl(h.loggedMl)}
            <Text style={styles.bigGoal}> / {fmtMl(GOAL_ML)} ml</Text>
          </Text>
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
          <Text style={styles.logSmall}>{SIP_ML} ml</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.tapBtn, pressed && styles.pressed]}
          onPress={onTap}
          accessibilityLabel="Tap your bottle"
        >
          <Icon name="nfc" size={22} color={theme.colors.accentDeep} />
        </Pressable>
      </View>

      {/* Mockup shows Refill only when the bottle is nearly empty; for the bake-off it shows whenever the bottle is not full */}
      {h.bottleLeftMl < BOTTLE.capacityMl ? (
        <Pressable
          style={({ pressed }) => [styles.refill, pressed && styles.pressed]}
          onPress={h.refill}
          accessibilityRole="button"
        >
          <Icon name="undo" size={15} color="#0A8FBF" stroke={2.4} />
          <Text style={styles.refillText}>Refill</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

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
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
}));
