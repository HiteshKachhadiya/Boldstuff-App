// Reminders inbox (mockup "rinbox"): reminders already shown, newest first, and the next one due.
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Card, ListGroup, ListItem, Screen, Tile } from '../../components';
import { nextReminder, sentReminders, useReminders } from '../../data/reminders';
import { BackBar } from '../me/parts';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

export function InboxScreen() {
  const { prefs } = useReminders(); // re-render when reminders are planned again
  const sent = sentReminders();
  const next = nextReminder();

  return (
    <Screen>
      <BackBar title="Reminders" />
      <View style={styles.row}>
        <AppText variant="small" color="ink2" style={styles.flex}>
          {prefs.enabled
            ? next
              ? `Next reminder: ${when(next.at)}`
              : 'No reminder due right now.'
            : 'Reminders are off.'}
        </AppText>
        <Pressable onPress={() => router.push('/reminders/settings')} accessibilityRole="button" hitSlop={8}>
          <AppText variant="small" weight={800} color="accentDeep">
            Settings
          </AppText>
        </Pressable>
      </View>

      {sent.length ? (
        <ListGroup>
          {sent.slice(0, 30).map((r) => (
            <ListItem
              key={r.id}
              left={<Tile icon={r.kind === 'weekly' ? 'history' : 'drop'} />}
              title={r.title}
              subtitle={`${r.body} · ${when(r.at)}`}
            />
          ))}
        </ListGroup>
      ) : (
        <Card style={styles.empty}>
          <Tile icon="bell" />
          <AppText variant="h3" weight={800} align="center">
            No reminders yet
          </AppText>
          <AppText variant="small" color="ink2" align="center">
            Reminders you get show here.
          </AppText>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 28 },
});
