// Profile (mockup "sprof"): edit name, age, weight, sex, activity, health and city. Nothing changes
// until Save, and the goal at the bottom shows the old value and the change, so nothing changes by
// surprise. Leaving without saving keeps the old values.
import { dailyGoal, fmtMl, type Profile } from '@hc/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Screen } from '../../components';
import { useConfig } from '../../data/config';
import { setProfile, useProfile } from '../../data/profile';
import { AboutFields } from '../setup/AboutScreen';
import { BackBar } from './parts';

const KEYS: (keyof Profile)[] = ['name', 'age', 'gender', 'weightKg', 'activity', 'conditions', 'city'];

export function ProfileScreen() {
  const { theme } = useUnistyles();
  const insets = useSafeAreaInsets();
  const saved = useProfile();
  const { settings } = useConfig();
  const [draft, setDraft] = useState<Profile>(saved);
  const set = (patch: Partial<Profile>) => setDraft((d) => ({ ...d, ...patch }));

  const changed = KEYS.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved[k]));
  const oldGoal = dailyGoal(saved, settings);
  const newGoal = dailyGoal(draft, settings);
  const diff = newGoal - oldGoal;

  const save = () => {
    const patch: Partial<Profile> = {};
    for (const k of KEYS) (patch as Record<string, unknown>)[k] = draft[k];
    patch.name = draft.name.trim();
    patch.city = draft.city.trim();
    setProfile(patch);
    router.back();
  };

  return (
    <View style={styles.flex}>
      <Screen>
        <BackBar title="Profile" />
        <AboutFields p={draft} set={set} />
        <View style={{ height: 110 + insets.bottom }} />
      </Screen>

      <View style={[styles.bar, { paddingBottom: 12 + insets.bottom }]}>
        <View style={styles.flex}>
          <AppText variant="small" color="ink3">
            Daily goal
          </AppText>
          <View style={styles.goalRow}>
            <AppText variant="h3" weight={800}>
              {fmtMl(newGoal)} ml
            </AppText>
            {diff ? (
              <>
                <AppText variant="small" color="ink3" style={styles.old}>
                  {fmtMl(oldGoal)}
                </AppText>
                <AppText
                  variant="small"
                  weight={800}
                  style={{ color: diff > 0 ? theme.colors.accent : theme.colors.warn }}
                >
                  {`${diff > 0 ? '+' : '−'}${fmtMl(Math.abs(diff))}`}
                </AppText>
              </>
            ) : null}
          </View>
        </View>
        <View style={styles.btn}>
          <Button title="Save" size="small" disabled={!changed} onPress={save} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: theme.screenX,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  goalRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  old: { textDecorationLine: 'line-through' },
  btn: { width: 120 },
}));
