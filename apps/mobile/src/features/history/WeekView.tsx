// History › Week (mockup hsWeekView): a bar per day against the goal line, days met, average,
// best day and one plain insight. Bars stop at 125% of the goal, so drinking far more never looks better.
import {
  addDays,
  fmtL,
  localDay,
  parseDay,
  weekDays,
  weekInsight,
  weekStart,
  weekStats,
  WEEKDAY_LETTERS,
} from '@hc/shared';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Icon, Note } from '../../components';
import { Legend, NavRow, shortDate, Stats } from './parts';
import type { HistoryData } from './useHistory';

const TOP = 1.25; // the chart's top is 125% of the goal
const CHART_H = 140;

export function WeekView({
  data,
  week,
  setWeek,
  openDay,
}: {
  data: HistoryData;
  /** Monday of the week shown */
  week: string;
  setWeek: (monday: string) => void;
  openDay: (day: string) => void;
}) {
  const { theme } = useUnistyles();
  const { today, firstDay } = data;
  const thisWeek = weekStart(today);
  const days = weekDays(week);
  const totals = data.totals(days[0]!, days[6]!);
  const stats = weekStats(days, totals, data.goalFor, today, firstDay);
  const goalNow = data.goalFor(today);
  const earliest = weekStart(firstDay ?? today);

  // the mockup's example insight: afternoons (2 PM to 5 PM) on finished weekdays
  const sips = data.sipsBetween(days[0]!, days[6]!);
  const weekdays = days
    .slice(0, 5)
    .filter((d) => d < today && firstDay && d >= firstDay)
    .map((d) => ({
      day: d,
      afternoonMl: sips
        .filter((s) => {
          const t = new Date(s.at);
          const m = t.getHours() * 60 + t.getMinutes();
          return localDay(t) === d && m >= 840 && m < 1020;
        })
        .reduce((x, s) => x + s.ml, 0),
      plannedAfternoonMl: data.plannedByHour(data.goalFor(d), 14, 17).reduce((x, v) => x + v, 0),
    }));
  const insight = weekInsight(weekdays, data.daysWithData);

  const label =
    week === thisWeek
      ? 'This week'
      : week === addDays(thisWeek, -7)
        ? 'Last week'
        : `${shortDate(days[0]!)} to ${shortDate(days[6]!)}`;
  const finished = week < thisWeek;

  return (
    <View>
      <NavRow
        label={label}
        onEarlier={week > earliest ? () => setWeek(addDays(week, -7)) : null}
        onLater={week < thisWeek ? () => setWeek(addDays(week, 7)) : null}
        earlierLabel="Earlier week"
        laterLabel="Later week"
      />

      {/* three rows: amounts, bars (with the goal line), day letters */}
      <View style={styles.row}>
        {days.map((d) => {
          const t = totals[d] ?? 0;
          return (
            <AppText key={d} variant="small" weight={700} color="ink2" style={styles.cellText}>
              {d > today || !t ? ' ' : fmtL(t).replace(' L', '')}
            </AppText>
          );
        })}
      </View>
      <View style={styles.bars}>
        <View style={[styles.goalLine, { bottom: `${(1 / TOP) * 100}%` }]}>
          <AppText variant="small" weight={800} color="ink3" style={styles.goalText}>
            Goal
          </AppText>
        </View>
        {days.map((d) => {
          const t = totals[d] ?? 0;
          const goal = data.goalFor(d);
          const future = d > today;
          const met = t >= goal;
          return (
            <Pressable
              key={d}
              style={styles.col}
              disabled={future}
              onPress={() => openDay(d)}
              accessibilityRole="button"
              accessibilityLabel={`${shortDate(d)}: ${future ? 'not yet' : fmtL(t)}${met ? ', goal met' : ''}`}
            >
              <View
                style={[
                  styles.colBar,
                  { height: `${Math.min(1, t / (goal * TOP)) * 100}%` },
                  met ? styles.colMet : styles.colBelow,
                  d === today && styles.colToday,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.row}>
        {days.map((d, i) => (
          <AppText
            key={d}
            variant="small"
            weight={d === today ? 800 : 600}
            color={d === today ? 'ink' : 'ink3'}
            style={styles.cellText}
          >
            {WEEKDAY_LETTERS[i]}
          </AppText>
        ))}
      </View>
      <Legend
        items={[
          { color: theme.colors.accent, label: 'Goal met' },
          { color: '#BFE9F6', label: 'Below goal' },
        ]}
      />

      <Stats
        items={[
          { value: stats.averageMl ? fmtL(stats.averageMl) : '–', label: 'Average a day' },
          { value: `${stats.met} of ${stats.counted}`, label: 'Days goal met' },
          {
            value: stats.bestDay ? parseDay(stats.bestDay).toLocaleDateString('en-IN', { weekday: 'short' }) : '–',
            label: stats.bestDay ? `Best day · ${fmtL(totals[stats.bestDay] ?? 0)}` : 'Best day',
          },
          { value: fmtL(goalNow), label: 'Daily goal now' },
        ]}
      />

      {insight ? (
        <Note icon="info">{insight}</Note>
      ) : (
        <Note icon="lock">{`Insights unlock after 3 days. ${Math.min(3, data.daysWithData)} of 3 days logged.`}</Note>
      )}

      {finished ? (
        <Pressable
          style={styles.link}
          onPress={() => router.push({ pathname: '/history/week', params: { week } })}
          accessibilityRole="button"
        >
          <Icon name="star" size={15} color={theme.colors.accentDeep} />
          <AppText variant="body" weight={800} color="accentDeep">
            See your week summary
          </AppText>
        </Pressable>
      ) : (
        <AppText variant="small" color="ink3" style={styles.soon}>
          This week&apos;s summary comes on Sunday, 7 PM.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', gap: 6, marginTop: 6 },
  cellText: { flex: 1, textAlign: 'center' },
  bars: { flexDirection: 'row', height: CHART_H, gap: 6, marginTop: 4 },
  goalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(11,37,64,0.35)',
  },
  goalText: { position: 'absolute', right: 0, top: -18 },
  col: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  colBar: { width: '72%', borderRadius: 6, minHeight: 0 },
  colMet: { backgroundColor: theme.colors.accent },
  colBelow: { backgroundColor: '#BFE9F6' },
  colToday: { borderWidth: 2, borderColor: theme.colors.accentDeep },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    padding: 14,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.accentSoft,
  },
  soon: { marginTop: 14 },
}));
