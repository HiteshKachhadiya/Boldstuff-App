// History › Month (mockup hsMonthView): calendar with goal met / close / missed, current and best
// streak, average and total, and when you drink. "Where your water came from" (per bottle) replaces
// "When you drink" once bottles are linked (milestone 3).
import { dayStatus, fmtL, monthCells, parseDay, streaks, timeOfDay, WEEKDAY_LETTERS } from '@hc/shared';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText } from '../../components';
import { Heading, Legend, NavRow, Stats } from './parts';
import type { HistoryData } from './useHistory';

const TIME_COLORS = { morning: '#F5B83D', afternoon: '#0A9CC7', evening: '#6D28D9' } as const;
const TIME_LABELS = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' } as const;

export function MonthView({
  data,
  month,
  setMonth,
  openDay,
}: {
  data: HistoryData;
  /** first day of the month shown, "YYYY-MM-01" */
  month: string;
  setMonth: (first: string) => void;
  openDay: (day: string) => void;
}) {
  const { theme } = useUnistyles();
  const { today, firstDay } = data;
  const m = parseDay(month);
  const cells = monthCells(m.getFullYear(), m.getMonth());
  const days = cells.filter((c): c is string => !!c);
  const totals = data.totals(days[0]!, days[days.length - 1]!);
  const all = firstDay ? data.totals(firstDay, today) : {};
  const st = streaks(all, data.goalFor, today, firstDay);

  const finished = days.filter((d) => {
    const s = dayStatus(totals[d] ?? 0, data.goalFor(d), d, today, firstDay);
    return s === 'met' || s === 'close' || s === 'missed';
  });
  const total = days.reduce((x, d) => x + (totals[d] ?? 0), 0);
  const avg = finished.length ? Math.round(finished.reduce((x, d) => x + (totals[d] ?? 0), 0) / finished.length) : 0;
  const tod = timeOfDay(data.sipsBetween(days[0]!, days[days.length - 1]!));
  const todTotal = tod.morning + tod.afternoon + tod.evening;

  const shift = (n: number) => {
    const d = new Date(m.getFullYear(), m.getMonth() + n, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  };
  const thisMonth = `${today.slice(0, 7)}-01`;
  const firstMonth = `${(firstDay ?? today).slice(0, 7)}-01`;

  return (
    <View>
      <NavRow
        label={m.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        onEarlier={month > firstMonth ? () => setMonth(shift(-1)) : null}
        onLater={month < thisMonth ? () => setMonth(shift(1)) : null}
        earlierLabel="Earlier month"
        laterLabel="Later month"
      />

      <Stats
        items={[
          { value: `${st.current} ${st.current === 1 ? 'day' : 'days'}`, label: 'Current streak' },
          { value: `${st.best} ${st.best === 1 ? 'day' : 'days'}`, label: 'Best streak' },
        ]}
      />

      <View style={styles.cal}>
        {WEEKDAY_LETTERS.map((l, i) => (
          <View key={`w${i}`} style={styles.cell}>
            <AppText variant="small" weight={800} color="ink3">
              {l}
            </AppText>
          </View>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={`b${i}`} style={styles.cell} />;
          const s = dayStatus(totals[d] ?? 0, data.goalFor(d), d, today, firstDay);
          const tappable = d <= today;
          return (
            <View key={d} style={styles.cell}>
              <Pressable
                disabled={!tappable}
                onPress={() => openDay(d)}
                accessibilityRole="button"
                accessibilityLabel={`${parseDay(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}: ${LABEL[s]}`}
                style={[
                  styles.day,
                  s === 'met' && styles.met,
                  s === 'close' && styles.close,
                  s === 'missed' && styles.missed,
                  d === today && styles.today,
                  d > today && styles.future,
                ]}
              >
                <AppText variant="small" weight={800} style={s === 'met' ? styles.metText : undefined}>
                  {String(parseDay(d).getDate())}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
      <Legend
        items={[
          { color: theme.colors.accent, label: 'Goal met' },
          { color: '#BFE9F6', label: 'Close (75%+)' },
          { color: 'rgba(11,37,64,0.2)', label: 'Missed', outline: true },
        ]}
      />

      <Stats
        items={[
          { value: avg ? fmtL(avg) : '–', label: 'Average a day' },
          { value: fmtL(total), label: 'Total this month' },
        ]}
      />

      <Heading>WHEN YOU DRINK</Heading>
      {todTotal ? (
        <>
          <View style={styles.stack}>
            {(Object.keys(tod) as (keyof typeof tod)[]).map((k) =>
              tod[k] ? <View key={k} style={{ flex: tod[k], backgroundColor: TIME_COLORS[k] }} /> : null,
            )}
          </View>
          <View style={styles.stackLegend}>
            {(Object.keys(tod) as (keyof typeof tod)[]).map((k) => (
              <View key={k} style={styles.stackItem}>
                <View style={[styles.dot, { backgroundColor: TIME_COLORS[k] }]} />
                <AppText variant="small" color="ink2">
                  {TIME_LABELS[k]}
                </AppText>
                <AppText variant="small" weight={800}>
                  {Math.round((tod[k] / todTotal) * 100)}%
                </AppText>
              </View>
            ))}
          </View>
        </>
      ) : (
        <AppText variant="small" color="ink3" style={styles.none}>
          No sips this month yet.
        </AppText>
      )}
    </View>
  );
}

const LABEL = {
  met: 'goal met',
  close: 'close to goal',
  missed: 'goal missed',
  today: 'today',
  none: 'no data',
} as const;

const styles = StyleSheet.create((theme) => ({
  cal: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 },
  cell: { width: '14.28%', aspectRatio: 1, padding: 3, alignItems: 'center', justifyContent: 'center' },
  day: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  met: { backgroundColor: theme.colors.accent },
  metText: { color: '#FFFFFF' },
  close: { backgroundColor: '#BFE9F6' },
  missed: { borderWidth: 1.5, borderColor: 'rgba(11,37,64,0.15)' },
  today: { borderWidth: 2, borderColor: theme.colors.deep },
  future: { opacity: 0.35 },
  stack: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', marginTop: 10 },
  stackLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 },
  stackItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 3 },
  none: { marginTop: 8 },
}));
