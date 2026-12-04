// Weekly summary (mockup "wsum"): the last finished week by default, or ?week=<Monday>.
import {
  addDays,
  fmtL,
  localDay,
  parseDay,
  weekStart,
  weekSummary,
  WEEKDAY_LETTERS,
  type WeekDayState,
} from '@hc/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Gradient, Icon, Note, Screen, type IconName } from '../../components';
import { useProfile } from '../../data/profile';
import { useHistory } from './useHistory';

export function WeekSummaryScreen() {
  const { theme } = useUnistyles();
  const data = useHistory();
  const profile = useProfile();
  const params = useLocalSearchParams<{ week?: string }>();
  const lastWeek = weekStart(addDays(data.today, -7));
  const monday = params.week && /^\d{4}-\d{2}-\d{2}$/.test(params.week) ? weekStart(params.week) : lastWeek;
  const sunday = addDays(monday, 6);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/history'));

  // nothing logged by the end of that week: the first summary is still to come
  if (!data.firstDay || data.firstDay > sunday) {
    const nextSunday = addDays(weekStart(data.today), 6);
    return (
      <Screen>
        <TopBar onBack={back} />
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Icon name="history" size={28} color={theme.colors.accentDeep} />
          </View>
          <AppText variant="h2" weight={800} style={styles.center}>
            Your first summary is on its way
          </AppText>
          <AppText variant="body" color="ink2" style={styles.center}>
            {`It comes on Sunday, ${parseDay(nextSunday).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, at 7 PM, once you've had a full week. Keep logging, every sip counts.`}
          </AppText>
          <Button title="See today so far" onPress={() => router.replace('/history')} />
        </View>
      </Screen>
    );
  }

  const sips = data.sipsBetween(addDays(monday, -7), sunday).map((s) => ({ ...s, day: localDay(new Date(s.at)) }));
  const w = weekSummary({
    monday,
    totals: data.totals(addDays(monday, -7), sunday),
    goalFor: data.goalFor,
    firstDay: data.firstDay,
    sips,
    plannedAfternoonMl: (d) => data.plannedByHour(data.goalFor(d), 14, 17).reduce((x, v) => x + v, 0),
    hasHealthCondition: profile.conditions.length > 0,
  });

  const range = `${parseDay(monday).getDate()} to ${parseDay(sunday).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;

  return (
    <Screen>
      <TopBar onBack={back} />

      <View style={styles.hero}>
        <Gradient
          angle="diagonal"
          stops={[
            [0, '#0E3557'],
            [0.75, '#0B2540'],
          ]}
        />
        <AppText variant="label" weight={800} style={styles.heroRange}>
          {`WEEK OF ${range.toUpperCase()}`}
        </AppText>
        <AppText variant="h1" weight={800} style={styles.heroText}>
          {w.verdict}
        </AppText>
        <View style={styles.heroBig}>
          <AppText weight={800} style={styles.heroNum}>
            {String(w.few ? w.logged : w.met)}
          </AppText>
          <AppText variant="body" weight={700} style={styles.heroSub}>
            {w.few ? `day${w.logged === 1 ? '' : 's'} logged` : 'of 7 days on goal'}
          </AppText>
        </View>
        <View style={styles.dots}>
          {w.days.map((d, i) => (
            <View key={d.day} style={styles.dotCol}>
              <View style={[styles.dot, DOT[d.state]]}>
                {d.state === 'met' ? <Icon name="check" size={14} color="#FFFFFF" /> : null}
              </View>
              <AppText variant="small" weight={800} style={styles.dotLetter}>
                {WEEKDAY_LETTERS[i]}
              </AppText>
            </View>
          ))}
        </View>
        {w.few ? null : (
          <View style={styles.compare}>
            <Icon name={w.change > 0 ? 'star' : 'drop'} size={15} color="#DDEFF6" />
            <AppText variant="small" weight={700} style={styles.compareText}>
              {w.comparison}
            </AppText>
          </View>
        )}
      </View>

      {w.few ? null : (
        <View style={styles.stats}>
          <Stat value={w.averageMl ? fmtL(w.averageMl) : '–'} label="Average a day" />
          <Stat value={w.mostWater ?? '–'} label="Most of your water" />
          <Stat value={`${w.bestRun} day${w.bestRun === 1 ? '' : 's'}`} label="Longest run" />
        </View>
      )}

      {w.pattern ? (
        <Block
          icon="history"
          kicker="ONE PATTERN"
          color="#B45309"
          bg="#FFF6E5"
          title={w.pattern.title}
          body={w.pattern.body}
        />
      ) : w.wentWell ? (
        <Block
          icon="check"
          kicker="WHAT WENT WELL"
          color="#0F7A3D"
          bg="#E7FAF3"
          title={w.wentWell.title}
          body={w.wentWell.body}
        />
      ) : null}

      <Block
        icon="info"
        kicker="A TIP FOR YOUR WEEK"
        color="#047857"
        bg="#E7FAF3"
        title={w.tip.title}
        body={w.tip.body}
        source={w.tip.source}
      />
      <Block icon="star" kicker="NEXT WEEK" color="#6D28D9" bg="#F3EEFF" title={w.next} />

      {w.healthNote ? (
        <Note icon="info">You told us about a health condition. Your doctor&apos;s fluid advice comes first.</Note>
      ) : null}

      <View style={styles.buttons}>
        <Button title="See full history" variant="secondary" onPress={() => router.replace('/history')} />
      </View>
    </Screen>
  );
}

function TopBar({ onBack }: { onBack: () => void }) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.top}>
      <Pressable
        onPress={onBack}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={styles.backBtn}
      >
        <View style={styles.flip}>
          <Icon name="chevron" size={18} color={theme.colors.ink} />
        </View>
      </Pressable>
      <AppText variant="h3" weight={800} accessibilityRole="header">
        Your week
      </AppText>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="body" weight={800}>
        {value}
      </AppText>
      <AppText variant="small" color="ink3">
        {label}
      </AppText>
    </View>
  );
}

function Block({
  icon,
  kicker,
  color,
  bg,
  title,
  body,
  source,
}: {
  icon: IconName;
  kicker: string;
  color: string;
  bg: string;
  title: string;
  body?: string;
  source?: string;
}) {
  return (
    <View style={[styles.block, { backgroundColor: bg }]}>
      <View style={styles.kicker}>
        <Icon name={icon} size={14} color={color} />
        <AppText variant="small" weight={800} style={{ color, letterSpacing: 0.6 }}>
          {kicker}
        </AppText>
      </View>
      <AppText variant="body" weight={800} style={styles.blockTitle}>
        {title}
      </AppText>
      {body ? (
        <AppText variant="small" color="ink2" style={styles.blockBody}>
          {body}
        </AppText>
      ) : null}
      {source ? (
        <AppText variant="small" color="ink3" weight={700} style={styles.blockBody}>
          {source}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flip: { transform: [{ rotate: '180deg' }] },
  hero: { borderRadius: theme.radius.sheet, padding: 18, overflow: 'hidden' },
  heroRange: { color: '#9DC3D8' },
  heroText: { color: '#FFFFFF', marginTop: 6 },
  heroBig: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 10 },
  heroNum: { color: '#FFFFFF', fontSize: 44, lineHeight: 52 },
  heroSub: { color: '#BFD9E8' },
  dots: { flexDirection: 'row', gap: 6, marginTop: 14 },
  dotCol: { flex: 1, alignItems: 'center', gap: 5 },
  dot: { height: 34, alignSelf: 'stretch', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dotLetter: { color: '#8FB0C4' },
  compare: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  compareText: { color: '#DDEFF6', flex: 1 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 12 },
  stat: {
    flex: 1,
    padding: 12,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    gap: 2,
  },
  block: { marginTop: 12, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: theme.colors.line },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  blockTitle: { marginTop: 6 },
  blockBody: { marginTop: 3 },
  buttons: { marginTop: 16 },
  empty: { alignItems: 'center', gap: 12, marginTop: 40 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
}));

const DOT: Record<WeekDayState, object> = {
  met: { backgroundColor: '#0A8FBF' },
  part: { backgroundColor: 'rgba(34,196,238,0.28)' },
  miss: { backgroundColor: 'rgba(255,255,255,0.08)' },
  none: { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.18)' },
};
