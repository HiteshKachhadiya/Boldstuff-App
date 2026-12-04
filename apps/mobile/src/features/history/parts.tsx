// Small pieces shared by the Day, Week and Month views.
import { parseDay } from '@hc/shared';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Icon } from '../../components';

/** ‹ label › with the arrows switched off at the ends. */
export function NavRow({
  label,
  onEarlier,
  onLater,
  earlierLabel,
  laterLabel,
}: {
  label: string;
  onEarlier: (() => void) | null;
  onLater: (() => void) | null;
  earlierLabel: string;
  laterLabel: string;
}) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.nav}>
      <Arrow onPress={onEarlier} label={earlierLabel} flip color={theme.colors.ink} />
      <AppText variant="h3" weight={800} style={styles.navLabel} accessibilityRole="header">
        {label}
      </AppText>
      <Arrow onPress={onLater} label={laterLabel} color={theme.colors.ink} />
    </View>
  );
}

function Arrow({
  onPress,
  label,
  flip,
  color,
}: {
  onPress: (() => void) | null;
  label: string;
  flip?: boolean;
  color: string;
}) {
  return (
    <Pressable
      onPress={onPress ?? undefined}
      disabled={!onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      style={[styles.arrow, !onPress && styles.off]}
    >
      <View style={flip ? styles.flip : undefined}>
        <Icon name="chevron" size={18} color={color} />
      </View>
    </Pressable>
  );
}

/** Stats in a row of equal boxes (mockup .hs-stats). */
export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <View style={styles.stats}>
      {items.map((s) => (
        <View key={s.label} style={styles.stat}>
          <AppText variant="h3" weight={800}>
            {s.value}
          </AppText>
          <AppText variant="small" color="ink3">
            {s.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** Colour keys under a chart. */
export function Legend({ items }: { items: { color: string; label: string; outline?: boolean }[] }) {
  return (
    <View style={styles.legend}>
      {items.map((i) => (
        <View key={i.label} style={styles.legendItem}>
          <View
            style={[
              styles.swatch,
              i.outline ? { borderWidth: 1.5, borderColor: i.color } : { backgroundColor: i.color },
            ]}
          />
          <AppText variant="small" color="ink2">
            {i.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

export function Heading({ children }: { children: string }) {
  return (
    <AppText variant="label" weight={800} style={styles.heading}>
      {children}
    </AppText>
  );
}

// ---- dates in words

const sameDay = (a: string, b: string) => a === b;

/** "Today", "Yesterday" or "Wed, 2 Dec". */
export function dayLabel(day: string, today: string, yesterday: string): string {
  if (sameDay(day, today)) return 'Today';
  if (sameDay(day, yesterday)) return 'Yesterday';
  return parseDay(day).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export const shortDate = (day: string) => parseDay(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

const styles = StyleSheet.create((theme) => ({
  nav: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  navLabel: { flex: 1, textAlign: 'center' },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.35 },
  flip: { transform: [{ rotate: '180deg' }] },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.line,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 2,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  heading: { marginTop: 22, marginBottom: 2 },
}));
