// Me (mockup "me", SET-01): one place for every setting, each row showing its current value.
// Opened from the avatar on Home.
import { fmtClock, fmtL, fmtMl, hasPremium, streaks } from '@hc/shared';
import { router, type Href } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Icon, ListGroup, ListItem, Screen, SectionLabel, Tile } from '../../components';
import { useConfig } from '../../data/config';
import { useGoal, useProfile } from '../../data/profile';
import { useHistory } from '../history/useHistory';

const PRIVACY_URL = 'https://boldstuff.in/policies/privacy-policy';
const TERMS_URL = 'https://boldstuff.in/pages/terms-conditions';
const VERSION = '0.1.0';

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0]![0]! + (parts[1]?.[0] ?? '')).toUpperCase();
}

export function MeScreen() {
  const p = useProfile();
  const { goalMl, sipMl, slots } = useGoal();
  const { entitlement } = useConfig();
  const data = useHistory();
  const premium = hasPremium(entitlement);
  const all = data.firstDay ? data.totals(data.firstDay, data.today) : {};
  const st = streaks(all, data.goalFor, data.today, data.firstDay);
  const todayMl = all[data.today] ?? 0;
  const go = (href: Href) => () => router.push(href);
  const planLabel = entitlement.lifetime ? 'Lifetime' : premium ? 'Premium' : 'Free';
  const planSub = entitlement.lifetime
    ? 'Pay once · never renews'
    : premium && entitlement.premiumUntil
      ? `Premium until ${new Date(entitlement.premiumUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
      : 'Basics free forever · upgrade any time';

  return (
    <Screen title="Me">
      <View style={styles.hero}>
        <Pressable
          style={styles.who}
          onPress={go('/me/profile')}
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
        >
          <View style={styles.avatar}>
            <AppText weight={800} style={styles.avatarText}>
              {initials(p.name)}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="h3" weight={800}>
              {p.name || 'Add your name'}
            </AppText>
            <AppText variant="small" color="ink3">
              {`${planLabel} plan`}
            </AppText>
          </View>
          <Icon name="chevron" size={18} color="#8DA0B2" />
        </Pressable>
        <View style={styles.stats}>
          <HeroStat value={fmtL(goalMl)} label="Daily goal" onPress={go('/me/goal')} />
          <HeroStat value={fmtL(todayMl)} label="Today" onPress={go('/history')} />
          <HeroStat
            value={st.current ? `${st.current} day${st.current === 1 ? '' : 's'}` : '–'}
            label="Streak"
            onPress={go('/history')}
          />
        </View>
      </View>

      <SectionLabel>Your daily plan</SectionLabel>
      <ListGroup>
        <ListItem
          left={<Tile icon="drop" />}
          title="My goal"
          subtitle={`${sipMl} ml a sip · an estimate`}
          right={<Value text={`${fmtMl(goalMl)} ml`} />}
          onPress={go('/me/goal')}
        />
        <ListItem
          left={<Tile icon="history" tone="points" />}
          title="Day & sleep"
          subtitle={`Wake ${fmtClock(p.wakeMin)} · bed ${fmtClock(p.bedMin)}`}
          right={<Value text={`${slots} sips`} />}
          onPress={go('/me/day')}
        />
        <ListItem
          left={<Tile icon="bell" tone="warn" />}
          title="Reminders"
          subtitle="Coming with reminders"
          onPress={go('/reminders/settings')}
        />
        <ListItem
          left={<Tile icon="nfc" tone="good" />}
          title="My bottles"
          subtitle="Coming with bottle linking"
          onPress={go('/me/bottles')}
        />
      </ListGroup>

      <SectionLabel>Account</SectionLabel>
      <ListGroup>
        <ListItem
          left={<Tile icon="star" tone="prem" />}
          title="Premium & plan"
          subtitle={planSub}
          right={<Value text={planLabel} />}
          onPress={go('/me/plan')}
        />
        <ListItem
          left={<Tile icon="lock" tone="good" />}
          title="Privacy & data"
          subtitle="Delete your account"
          onPress={go('/me/privacy')}
        />
        <ListItem
          left={<Tile icon="info" tone="neutral" />}
          title="Privacy policy"
          subtitle="How we use and protect your data"
          onPress={() => void Linking.openURL(PRIVACY_URL)}
        />
        <ListItem
          left={<Tile icon="info" tone="neutral" />}
          title="Terms & conditions"
          subtitle="Rules for using the app"
          onPress={() => void Linking.openURL(TERMS_URL)}
        />
      </ListGroup>

      <SectionLabel>Support</SectionLabel>
      <ListGroup>
        <ListItem
          left={<Tile icon="info" />}
          title="Help & support"
          subtitle="Tap not working? Ask us"
          onPress={go('/me/help')}
        />
      </ListGroup>

      <AppText variant="small" color="ink3" align="center" style={styles.foot}>
        {`Hydration Care by Boldstuff · version ${VERSION}`}
      </AppText>
    </Screen>
  );
}

function HeroStat({ value, label, onPress }: { value: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      style={styles.stat}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <AppText variant="body" weight={800}>
        {value}
      </AppText>
      <AppText variant="small" color="ink3">
        {label}
      </AppText>
    </Pressable>
  );
}

function Value({ text }: { text: string }) {
  return (
    <AppText variant="small" weight={800} color="ink2">
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  hero: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.line,
    padding: 16,
  },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.deep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 18 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 14 },
  stat: {
    flex: 1,
    backgroundColor: theme.colors.surface2,
    borderRadius: theme.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  foot: { marginTop: 24 },
}));
