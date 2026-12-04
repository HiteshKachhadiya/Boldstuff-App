// Dev gallery panel for the milestone 0 check "offline sips upload correctly".
// Shows the phone's sips next to what the (stand-in) server has, with buttons to cause the cases.
import { localDay } from '@hc/shared';
import { useState, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Card, Pill, Switch } from '../../components';
import { addSip, getRevision, pendingCount, removeSip, sipsForDay, subscribe, totalForDay } from '../../data/sipStore';
import { requestSync, useSyncStatus } from '../../data/sync';
import { devServer, devServerStats } from '../../data/uploader';

export function SyncPanel() {
  useSyncExternalStore(subscribe, getRevision);
  const sync = useSyncStatus();
  const [fail, setFail] = useState(devServer.failUploads);
  const [lose, setLose] = useState(devServer.loseReplies);
  const [, refresh] = useState(0);
  const day = localDay();
  const phone = { sips: sipsForDay(day).length, ml: totalForDay(day) };
  const server = devServerStats(day);
  const match = phone.ml === server.ml && phone.sips === server.sips && pendingCount() === 0;

  return (
    <Card>
      <View style={styles.row}>
        <Pill label={sync.online ? 'Online' : 'Offline'} tone={sync.online ? 'good' : 'warn'} />
        <Pill label={sync.syncing ? 'Syncing…' : `${sync.pending} waiting`} tone={sync.pending ? 'warn' : 'neutral'} />
        <Pill label={match ? 'Phone = server' : 'Not equal yet'} tone={match ? 'good' : 'bad'} />
      </View>

      <View style={styles.table}>
        <Stat label="Phone today" value={`${phone.sips} ${phone.sips === 1 ? 'sip' : 'sips'} · ${phone.ml} ml`} />
        <Stat label="Server today" value={`${server.sips} ${server.sips === 1 ? 'sip' : 'sips'} · ${server.ml} ml`} />
        <Stat label="Retries the server ignored" value={String(server.retries)} />
        <Stat label="Last sync" value={sync.lastSyncAt ? new Date(sync.lastSyncAt).toLocaleTimeString() : 'never'} />
        {sync.lastError ? <Stat label="Last error" value={sync.lastError} /> : null}
      </View>

      <View style={styles.buttons}>
        <Button title="Add 100 ml sip" size="small" onPress={() => addSip(100, 'manual')} />
        <Button
          title="Remove last sip"
          size="small"
          variant="secondary"
          onPress={() => {
            const last = sipsForDay(day)[0];
            if (last) removeSip(last.id);
          }}
        />
        <Button
          title="Add a 3-day-old sip (server must refuse)"
          size="small"
          variant="secondary"
          onPress={() => addSip(150, 'manual', undefined, new Date(Date.now() - 3 * 86_400_000))}
        />
        <Button
          title="Sync now"
          size="small"
          variant="ghost"
          onPress={() => {
            requestSync();
            refresh((n) => n + 1);
          }}
        />
      </View>

      <View style={styles.switchRow}>
        <AppText variant="body" style={styles.flex}>
          Make uploads fail
        </AppText>
        <Switch
          value={fail}
          onChange={(v) => {
            devServer.failUploads = v;
            setFail(v);
            if (!v) requestSync();
          }}
          accessibilityLabel="Make uploads fail"
        />
      </View>
      <View style={styles.switchRow}>
        <AppText variant="body" style={styles.flex}>
          Lose server replies
        </AppText>
        <Switch
          value={lose}
          onChange={(v) => {
            devServer.loseReplies = v;
            setLose(v);
            if (!v) requestSync();
          }}
          accessibilityLabel="Lose server replies"
        />
      </View>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="small" color="ink3" style={styles.flex}>
        {label}
      </AppText>
      <AppText variant="small" weight={700} color="ink">
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  table: { marginTop: 12, gap: 6 },
  stat: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  buttons: { marginTop: 14, gap: 8 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
}));
