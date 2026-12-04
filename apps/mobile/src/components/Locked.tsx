// A Premium feature the user can't use right now: the content stays visible behind frosted
// glass (so they see what they'd get), with a one-tap way to Premium.
// Which features are Premium comes from admin (data/config.ts), never from the screen itself.
import { FEATURES, type FeatureKey } from '@hc/shared';
import { router, type Href } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useUnlocked } from '../data/config';
import { AppText } from './AppText';
import { Tile } from './Badges';
import { Button } from './Button';

const PLAN: Href = '/me/plan';

export function openPremium() {
  router.push(PLAN);
}

/** For actions (a button, a tap): runs `action` if unlocked, otherwise opens Premium. */
export function useGate(feature: FeatureKey) {
  const unlocked = useUnlocked(feature);
  const run = useCallback(
    (action: () => void) => {
      if (unlocked) action();
      else openPremium();
    },
    [unlocked],
  );
  return { unlocked, run };
}

export function Locked({ feature, children }: { feature: FeatureKey; children: ReactNode }) {
  const unlocked = useUnlocked(feature);
  if (unlocked) return <>{children}</>;

  return (
    <View style={styles.wrap}>
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {children}
      </View>
      <View style={styles.frost} pointerEvents="none" />
      <View style={styles.panel} accessibilityRole="summary">
        <Tile icon="lock" tone="prem" />
        <AppText variant="h3" align="center" style={styles.title}>
          {FEATURES[feature].label}
        </AppText>
        <AppText variant="small" color="ink2" align="center">
          This is part of Premium.
        </AppText>
        <View style={styles.button}>
          <Button title="See Premium" icon="star" size="small" onPress={openPremium} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  wrap: { minHeight: 240, borderRadius: theme.radius.lg, overflow: 'hidden' },
  frost: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.bg,
    opacity: 0.86,
  },
  panel: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 4,
  },
  title: { marginTop: 10 },
  // a fixed width: the Button fills its parent, and a parent sized by its content collapses on Android
  button: { marginTop: 12, width: 220 },
}));
