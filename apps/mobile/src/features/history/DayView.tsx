// History › Day (mockup hsDayView): total against that day's goal, water by hour against the plan,
// and every entry. Delete is allowed today and yesterday only, with Undo; older days are read-only.
import { addDays, canDeleteDay, dayStatus, fmtMl, hourBuckets } from '@hc/shared';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Card, Icon, Pill } from '../../components';
import type { StoredSip } from '../../data/sipStore';
import { dayLabel, Heading, Legend, NavRow, timeOf } from './parts';
import type { HistoryData } from './useHistory';

const FROM_HOUR = 7;
const TO_HOUR = 23;
const HOUR_LABELS = ['7 AM', '11 AM', '3 PM', '7 PM', '10 PM'];

export function DayView({
  data,
  day,
  setDay,
  onRemove,
}: {
  data: HistoryData;
  day: string;
  setDay: (d: string) => void;
  onRemove: (sip: StoredSip) => void;
}) {
  const { theme } = useUnistyles();
  const { today, firstDay } = data;
  const goal = data.goalFor(day);
  const entries = data.entriesFor(day);
  const total = entries.reduce((x, s) => x + s.ml, 0);
  const pct = Math.round((total / goal) * 100);
  const status = dayStatus(total, goal, day, today, firstDay);
  const live = day === today;
  const editable = canDeleteDay(day);

  // water by hour, against what the plan puts in each hour
  const hours = hourBuckets(entries, FROM_HOUR, TO_HOUR);
  const planned = data.plannedByHour(goal, FROM_HOUR, TO_HOUR);
  const nowHour = new Date().getHours();
  const max = Math.max(1, ...hours, ...planned.map((p) => p * 1.5));
  const earliest = firstDay && firstDay < today ? firstDay : addDays(today, -1);

  return (
    <View>
      <NavRow
        label={dayLabel(day, today, addDays(today, -1))}
        onEarlier={day > earliest ? () => setDay(addDays(day, -1)) : null}
        onLater={day < today ? () => setDay(addDays(day, 1)) : null}
        earlierLabel="Earlier day"
        laterLabel="Later day"
      />

      <Card style={styles.sum}>
        <AppText variant="label" weight={800}>
          {live ? 'So far today' : 'Total'}
        </AppText>
        <View style={styles.bigRow}>
          <AppText variant="hero" weight={800} style={styles.big}>
            {fmtMl(total)}
          </AppText>
          <AppText variant="body" color="ink3" weight={700}>
            of {fmtMl(goal)} ml
          </AppText>
        </View>
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${Math.min(100, pct)}%` }]} />
        </View>
        <View style={styles.chips}>
          {status === 'met' ? (
            <Pill
              tone="good"
              icon="check"
              label={`Goal met${total > goal + 100 ? ` · +${fmtMl(total - goal)} ml` : ''}`}
            />
          ) : status === 'none' && !entries.length ? (
            <Pill tone="neutral" label={firstDay && day < firstDay ? 'Before your first sip' : 'No sips'} />
          ) : (
            <Pill tone={live ? 'accent' : 'warn'} label={`${pct}%${live ? ' so far' : ' · goal missed'}`} />
          )}
        </View>
      </Card>

      <Heading>BY HOUR</Heading>
      <View style={styles.hours} accessibilityLabel="Water by hour, 7 AM to 10 PM">
        {hours.map((v, i) => {
          const p = planned[i]!;
          const past = !live || FROM_HOUR + i < nowHour;
          const low = p > 0 && past && v < p * 0.5;
          return (
            <View key={i} style={styles.hourCol}>
              {p > 0 ? <View style={[styles.planLine, { bottom: `${(p / max) * 100}%` }]} /> : null}
              <View
                style={[styles.hourBar, { height: `${Math.max(v ? 6 : 0, (v / max) * 100)}%` }, low && styles.hourLow]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.hourLabels}>
        {HOUR_LABELS.map((l) => (
          <AppText key={l} variant="small" color="ink3">
            {l}
          </AppText>
        ))}
      </View>
      <Legend
        items={[
          { color: theme.colors.accentDeep, label: 'Water' },
          { color: '#F5C77A', label: 'Below plan' },
          { color: theme.colors.ink3, label: 'Planned per hour', outline: true },
        ]}
      />

      <Heading>{`${entries.length} ${entries.length === 1 ? 'ENTRY' : 'ENTRIES'}${editable ? '' : ' · READ-ONLY'}`}</Heading>
      <Card style={styles.list}>
        {entries.length === 0 ? (
          <AppText variant="body" color="ink3" style={styles.emptyRow}>
            No sips logged.
          </AppText>
        ) : (
          [...entries].reverse().map((s, i) => (
            <View key={s.id} style={[styles.entry, i > 0 && styles.entryLine]}>
              <View style={styles.entryIcon}>
                <Icon name={s.source === 'tap' ? 'nfc' : 'drop'} size={16} color={theme.colors.accentDeep} />
              </View>
              <View style={styles.entryText}>
                <AppText variant="body" weight={800}>
                  {s.ml} ml
                </AppText>
                <AppText variant="small" color="ink3">
                  {timeOf(s.at)} · {s.source === 'tap' ? 'Bottle tap' : 'Added by hand'}
                  {s.status === 'pending' ? ' · not synced yet' : ''}
                </AppText>
              </View>
              {editable ? (
                <Pressable
                  onPress={() => onRemove(s)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${s.ml} ml at ${timeOf(s.at)}`}
                >
                  <Icon name="close" size={16} color={theme.colors.ink3} />
                </Pressable>
              ) : (
                <View accessibilityLabel="Read-only">
                  <Icon name="lock" size={15} color={theme.colors.ink3} />
                </View>
              )}
            </View>
          ))
        )}
      </Card>
      {!editable && entries.length ? (
        <AppText variant="small" color="ink3" style={styles.foot}>
          Only today and yesterday can be changed.
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  sum: { marginTop: 14, gap: 6 },
  bigRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  big: { fontSize: 40, lineHeight: 48 },
  bar: { height: 8, borderRadius: 4, backgroundColor: theme.colors.surface2, overflow: 'hidden', marginTop: 4 },
  barFill: { height: '100%', borderRadius: 4, backgroundColor: theme.colors.accent },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  hours: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 3, marginTop: 10 },
  hourCol: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  hourBar: { width: '100%', borderRadius: 3, backgroundColor: theme.colors.accentDeep },
  hourLow: { backgroundColor: '#F5C77A', minHeight: 3 },
  planLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(11,37,64,0.35)',
  },
  hourLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  list: { marginTop: 8, paddingVertical: 4 },
  emptyRow: { paddingVertical: 12 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  entryLine: { borderTopWidth: 1, borderTopColor: theme.colors.line },
  entryIcon: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.tile,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryText: { flex: 1 },
  foot: { marginTop: 8 },
}));
