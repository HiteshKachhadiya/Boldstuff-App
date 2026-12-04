// Me (mockup "me", SET-01): one place for every setting, each row showing its current value.
// Opened from the avatar on Home.
import { fmtClock, fmtL, fmtMl, hasPremium, streaks } from '@hc/shared';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Gradient, Icon, Note, Screen, TopBar } from '../../components';
import { useConfig } from '../../data/config';
import { kvGet, kvSet } from '../../data/db';
import { useGoal, useProfile } from '../../data/profile';
import { useReminders } from '../../data/reminders';
import { useHistory } from '../history/useHistory';
import { Group, Row, Sec } from './parts';

const PRIVACY_URL = 'https://boldstuff.in/policies/privacy-policy';
const TERMS_URL = 'https://boldstuff.in/pages/terms-conditions';
const VERSION = '0.1.0';
const LANGS = [
  ['en', 'English'],
  ['hi', 'हिन्दी'],
  ['gu', 'ગુજરાતી'],
] as const;
type Lang = (typeof LANGS)[number][0];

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
  const rem = useReminders();
  const [lang, setLang] = useState<Lang>(() => kvGet<Lang>('lang') ?? 'en');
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
  const remOn = rem.prefs.enabled && rem.permitted !== false;
  const pickLang = (l: Lang) => {
    setLang(l);
    kvSet('lang', l);
  };

  return (
    <Screen>
      <TopBar title="Me" />
      <View style={styles.hero}>
        <Gradient
          angle="diagonal"
          stops={[
            [0, '#123E62'],
            [0.75, '#0B2540'],
          ]}
        />
        <Pressable
          style={styles.r1}
          onPress={go('/me/profile')}
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
        >
          <View style={styles.av}>
            <Gradient
              angle="diagonal"
              stops={[
                [0, '#22C4EE'],
                [1, '#0A7FAE'],
              ]}
            />
            <AppText style={styles.avText}>{initials(p.name)}</AppText>
          </View>
          <View style={styles.flex}>
            <AppText style={styles.nm}>{p.name || 'Add your name'}</AppText>
            <AppText style={styles.lv}>{premium ? `${planLabel} plan` : 'Free plan · no bottle yet'}</AppText>
          </View>
          <Icon name="chevron" size={18} color="rgba(255,255,255,0.5)" />
        </Pressable>
        <View style={styles.stats}>
          <Stat value={fmtL(goalMl)} label="Daily goal" onPress={go('/me/goal')} />
          {premium ? (
            <Stat
              value={st.current ? `${st.current} day${st.current === 1 ? '' : 's'}` : 'Today'}
              label={st.current ? 'Streak' : 'Streak starts'}
              onPress={go('/history')}
              line
            />
          ) : (
            <Stat value={fmtL(todayMl)} label="Today" onPress={go('/history')} line />
          )}
          <Stat value={planLabel} label="Your plan" onPress={go('/me/plan')} line />
        </View>
      </View>

      <View style={styles.lang}>
        <View style={styles.langIc}>
          <Icon name="globe" size={18} color="#0A86B3" />
        </View>
        <AppText style={styles.langB}>Language</AppText>
        <View style={styles.sg}>
          {LANGS.map(([k, l]) => (
            <Pressable
              key={k}
              onPress={() => pickLang(k)}
              style={[styles.sgBtn, lang === k && styles.sgOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: lang === k }}
            >
              <AppText style={[styles.sgText, lang === k && styles.sgTextOn]}>{l}</AppText>
            </Pressable>
          ))}
        </View>
      </View>
      {lang !== 'en' ? (
        <Note icon="info">Hindi and Gujarati text is on its way. Until then the app stays in English.</Note>
      ) : null}

      <Sec>Your daily plan</Sec>
      <Group>
        <Row
          icon="drop"
          title="My goal"
          sub={`${sipMl} ml a sip · an estimate`}
          value={`${fmtMl(goalMl)} ml`}
          onPress={go('/me/goal')}
        />
        <Row
          icon="moon"
          tint="violet"
          title="Day & sleep"
          sub={`Wake ${fmtClock(p.wakeMin)} · bed ${fmtClock(p.bedMin)}`}
          value={`${slots} sips`}
          onPress={go('/me/day')}
        />
        <Row icon="plus" title="Widgets" sub="Log a sip from your home screen" onPress={go('/widgets')} />
        <Row
          icon="bell"
          tint="amber"
          title="Reminders"
          sub={remOn ? `Every ${p.intervalMin} min · quiet at night` : 'Notifications are off'}
          value={remOn ? 'On' : 'Off'}
          onPress={go('/reminders/settings')}
        />
        <Row
          icon="clock"
          tint="sky"
          title="Time targets"
          sub="Set amounts for parts of your day"
          onPress={go('/targets')}
        />
        <Row
          icon="nfc"
          tint="green"
          title="Get a Boldstuff bottle"
          sub="Log every sip with one tap"
          onPress={go('/me/bottles')}
          last
        />
      </Group>

      <Sec>Account</Sec>
      <Group>
        <Row icon="star" tint="gold" title="Premium & plan" sub={planSub} value={planLabel} onPress={go('/me/plan')} />
        <Row icon="lock" tint="green" title="Privacy & data" sub="Delete your account" onPress={go('/me/privacy')} />
        <Row
          icon="shield"
          tint="green"
          title="Privacy policy"
          sub="How we use and protect your data"
          onPress={() => void Linking.openURL(PRIVACY_URL)}
        />
        <Row
          icon="info"
          tint="grey"
          title="Terms & conditions"
          sub="Rules for using the app"
          onPress={() => void Linking.openURL(TERMS_URL)}
          last
        />
      </Group>

      <Sec>Support</Sec>
      <Group>
        <Row icon="info" title="Help & support" sub="Tap not working? Ask us" onPress={go('/me/help')} last />
      </Group>

      <AppText style={styles.foot}>{`Hydration Care by Boldstuff · version ${VERSION}`}</AppText>
    </Screen>
  );
}

function Stat({ value, label, onPress, line }: { value: string; label: string; onPress: () => void; line?: boolean }) {
  return (
    <Pressable
      style={[styles.stat, line && styles.statLine]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
    >
      <AppText style={styles.statB}>{value}</AppText>
      <AppText style={styles.statS}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  hero: {
    borderRadius: 26,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 6,
    overflow: 'hidden',
    boxShadow: '0px 20px 36px -24px rgba(11,37,64,0.8)',
  },
  r1: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  av: { width: 56, height: 56, borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  avText: { color: '#FFFFFF', fontSize: 20, ...theme.font(800) },
  nm: { color: '#FFFFFF', fontSize: 20, lineHeight: 25, letterSpacing: -0.4, ...theme.font(800) },
  lv: { color: '#9DC3D8', fontSize: 13, marginTop: 2, ...theme.font(600) },
  stats: { flexDirection: 'row', marginTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  stat: { flex: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 10, paddingHorizontal: 4 },
  statLine: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.1)' },
  statB: { color: '#FFFFFF', fontSize: 17, lineHeight: 22, ...theme.font(800) },
  statS: { color: '#8FB0C4', fontSize: 11.5, ...theme.font(600) },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    marginBottom: 8,
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 10px 22px -18px rgba(11,37,64,0.5)',
  },
  langIc: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#E6F6FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langB: { color: theme.colors.ink, fontSize: 14.5, ...theme.font(800) },
  sg: { flexDirection: 'row', gap: 3, padding: 3, borderRadius: 12, backgroundColor: '#F2F6F9', marginLeft: 'auto' },
  sgBtn: { height: 32, paddingHorizontal: 9, borderRadius: 9, justifyContent: 'center' },
  sgOn: { backgroundColor: theme.colors.ink },
  sgText: { color: theme.colors.ink2, fontSize: 12.5, ...theme.font(800) },
  sgTextOn: { color: '#FFFFFF' },
  foot: { color: theme.colors.ink3, fontSize: 11.5, textAlign: 'center', marginTop: 18, ...theme.font(600) },
}));
