// Card, grouped list (ListGroup + ListItem), Note and section label, as in the mockup
// (.card, .list/.li, .st-grp, .note, .st-sec).
import { Children, isValidElement, type ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { toneColors, type Tone } from './Tone';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionLabel({ children }: { children: string }) {
  return (
    <AppText variant="label" weight={800} style={styles.section}>
      {children}
    </AppText>
  );
}

/** White rounded group; puts a hairline between its ListItems */
export function ListGroup({ children }: { children: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.group}>
      {items.map((child, i) => (
        <View key={child.key ?? i}>
          {i > 0 ? <View style={styles.divider} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

export function ListItem({
  title,
  subtitle,
  left,
  right,
  onPress,
  chevron = !!onPress,
}: {
  title: string;
  subtitle?: string;
  /** usually a <Tile /> */
  left?: ReactNode;
  /** e.g. a <Switch />, <Pill /> or value text */
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  const { theme } = useUnistyles();
  const body = (
    <>
      {left}
      <View style={styles.text}>
        <AppText variant="body" weight={700} color="ink">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="small" color="ink3" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
      {chevron ? <Icon name="chevron" size={18} color={theme.colors.ink3} /> : null}
    </>
  );
  if (!onPress) return <View style={styles.item}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.item, pressed ? styles.itemPressed : null]}
    >
      {body}
    </Pressable>
  );
}

export function Note({
  children,
  tone = 'neutral',
  icon = 'info',
}: {
  children: string;
  tone?: Tone;
  icon?: IconName;
}) {
  const { theme } = useUnistyles();
  const { bg, fg } =
    tone === 'neutral' ? { bg: theme.colors.surface2, fg: theme.colors.ink2 } : toneColors(theme, tone);
  return (
    <View style={[styles.note, { backgroundColor: bg }]}>
      <Icon name={icon} size={18} color={fg} />
      <AppText
        variant="small"
        weight={500}
        style={[styles.noteText, { color: tone === 'neutral' ? theme.colors.ink2 : fg }]}
      >
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    borderRadius: theme.radius.lg,
    padding: 16,
    boxShadow: theme.shadow.raised,
  },
  section: { marginTop: 22, marginBottom: 8, marginHorizontal: 4 },
  group: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.group,
    boxShadow: theme.shadow.card,
    overflow: 'hidden',
  },
  divider: { height: 1, backgroundColor: theme.colors.line, marginLeft: 16 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    minHeight: 56,
  },
  itemPressed: { backgroundColor: theme.colors.surface2 },
  text: { flex: 1 },
  subtitle: { marginTop: 1 },
  note: { flexDirection: 'row', gap: 10, paddingVertical: 12, paddingHorizontal: 14, borderRadius: theme.radius.md },
  noteText: { flex: 1, fontSize: 13.5, lineHeight: 19.5 },
}));
