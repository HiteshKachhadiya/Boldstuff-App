// Dev panel for the milestone 1 check: "changing a setting or a Free/Premium switch in admin
// changes the app on next open, without an update". The switches here stand in for the admin
// panel (they change the stand-in server); the app only sees them after it downloads again.
import { FEATURES, hasPremium, type FeatureKey } from '@hc/shared';
import { useState } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Card, Pill, Switch } from '../../components';
import { devAdmin, refreshConfig, setEntitlement, useConfig, useUnlocked } from '../../data/config';
import { supabase } from '../../data/supabase';

const SHOWN: FeatureKey[] = ['tapToLog', 'points', 'family', 'friendsLeaderboard'];
const time = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString() : 'never');

export function ConfigPanel() {
  const c = useConfig();
  const [server, setServer] = useState(devAdmin.read);
  const reread = () => setServer(devAdmin.read());
  const premium = hasPremium(c.entitlement);
  const freeMonthsApp = c.settings['premium.freeMonthsPerBottle'];
  const freeMonthsServer = server.settings['premium.freeMonthsPerBottle'];

  return (
    <Card>
      <View style={styles.row}>
        <Pill label={`From: ${c.from}`} tone={c.from === 'server' ? 'good' : 'warn'} />
        <Pill label={premium ? 'Premium' : 'Free user'} tone={premium ? 'prem' : 'neutral'} />
        {c.lastError ? <Pill label={c.lastError} tone="bad" /> : null}
      </View>
      <View style={styles.table}>
        <Stat label="Downloaded" value={time(c.fetchedAt)} />
        <Stat label="Admin last changed" value={time(c.updatedAt || null)} />
        <Stat
          label={supabase ? 'Free months' : 'Free months (app / admin)'}
          value={supabase ? String(freeMonthsApp) : `${String(freeMonthsApp)} / ${String(freeMonthsServer)}`}
        />
      </View>

      <Row label="This user has Premium">
        <Switch
          value={premium}
          onChange={(v) =>
            setEntitlement({
              lifetime: false,
              premiumUntil: v ? new Date(Date.now() + 180 * 86_400_000).toISOString() : null,
            })
          }
          accessibilityLabel="This user has Premium"
        />
      </Row>

      <AppText variant="label" style={styles.head}>
        {supabase ? 'Premium only? (change in the admin panel)' : 'Admin: Premium only?'}
      </AppText>
      {SHOWN.map((k) => (
        <FeatureRow
          key={k}
          feature={k}
          adminPremium={supabase ? c.features[k] : server.features[k]}
          readOnly={!!supabase}
          appPremium={c.features[k]}
          onChange={(v) => {
            devAdmin.setFeature(k, v);
            reread();
          }}
        />
      ))}

      <View style={styles.buttons}>
        {supabase ? null : (
          <Button
            title={`Admin: free months ${String(freeMonthsServer)} → ${Number(freeMonthsServer) === 6 ? 8 : 6}`}
            size="small"
            variant="secondary"
            onPress={() => {
              devAdmin.setSetting('premium.freeMonthsPerBottle', Number(freeMonthsServer) === 6 ? 8 : 6);
              reread();
            }}
          />
        )}
        <Button title="Download now (like reopening the app)" size="small" onPress={() => void refreshConfig()} />
      </View>
    </Card>
  );
}

function FeatureRow({
  feature,
  adminPremium,
  appPremium,
  onChange,
  readOnly,
}: {
  feature: FeatureKey;
  adminPremium: boolean;
  appPremium: boolean;
  onChange: (v: boolean) => void;
  readOnly?: boolean;
}) {
  const unlocked = useUnlocked(feature);
  return (
    <Row
      label={FEATURES[feature].label}
      hint={`App: ${appPremium ? 'Premium' : 'Free'} · ${unlocked ? 'unlocked' : 'locked'}`}
    >
      <Switch
        value={adminPremium}
        onChange={readOnly ? () => {} : onChange}
        disabled={readOnly}
        accessibilityLabel={`${FEATURES[feature].label}: Premium only`}
      />
    </Row>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.flex}>
        <AppText variant="body">{label}</AppText>
        {hint ? (
          <AppText variant="small" color="ink3">
            {hint}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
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
  head: { marginTop: 16 },
  buttons: { marginTop: 14, gap: 8 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
}));
