// Shared pieces for the Me screens (mockup st-*): the back bar, a section label, a white group of
// rows, and a row with a tinted icon, title, subtitle and value.
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Icon, TopBar, type IconName } from '../../components';

export function BackBar({ title, right }: { title: string; right?: ReactNode }) {
  return <TopBar title={title} right={right} fallback="/me" />;
}

export function Sec({ children }: { children: string }) {
  return <AppText style={styles.sec}>{children.toUpperCase()}</AppText>;
}

export function Group({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.grp, style]}>{children}</View>;
}

/** Tile colours from the mockup, per row. */
export const TINT = {
  blue: ['#E6F8FC', '#0A8FBF'],
  sky: ['#E6F6FC', '#0A86B3'],
  violet: ['#EEEAFE', '#6D28D9'],
  amber: ['#FFF1DC', '#C77700'],
  green: ['#E3F6EA', '#12A150'],
  gold: ['#FFF3D1', '#B58410'],
  grey: ['#EEF2F5', '#4A6177'],
  red: ['#FDECEC', '#D93B3B'],
} as const;

export function Row({
  icon,
  tint = 'blue',
  title,
  sub,
  value,
  onPress,
  red,
  last,
}: {
  icon: IconName;
  tint?: keyof typeof TINT;
  title: string;
  sub?: string;
  value?: string | number;
  onPress: () => void;
  red?: boolean;
  last?: boolean;
}) {
  const [b, c] = TINT[tint];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && styles.rowLine, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={[title, sub, value].filter((x) => x !== undefined && x !== '').join(', ')}
    >
      <View style={[styles.ti, { backgroundColor: b }]}>
        <Icon name={icon} size={18} color={c} />
      </View>
      <View style={styles.flex}>
        <AppText style={[styles.t, red && styles.red]}>{title}</AppText>
        {sub ? (
          <AppText style={styles.s} numberOfLines={2}>
            {sub}
          </AppText>
        ) : null}
      </View>
      <View style={styles.v}>
        {value !== undefined && value !== '' ? <AppText style={styles.vText}>{String(value)}</AppText> : null}
        <Icon name="chevron" size={14} color="#8DA0B2" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  sec: {
    color: theme.colors.ink3,
    fontSize: 11.5,
    letterSpacing: 0.9,
    marginTop: 22,
    marginBottom: 8,
    marginHorizontal: 4,
    ...theme.font(800),
  },
  grp: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    overflow: 'hidden',
    boxShadow: '0px 10px 24px -18px rgba(11,37,64,0.45)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  pressed: { backgroundColor: theme.colors.surface2 },
  ti: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  t: { color: theme.colors.ink, fontSize: 14.5, lineHeight: 19, ...theme.font(700) },
  red: { color: '#D93B3B' },
  s: { color: theme.colors.ink3, fontSize: 12, lineHeight: 16, marginTop: 1, ...theme.font(600) },
  v: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  vText: { color: theme.colors.ink3, fontSize: 12.5, ...theme.font(700) },
}));
