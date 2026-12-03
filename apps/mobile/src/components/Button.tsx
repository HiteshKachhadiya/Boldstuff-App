// Buttons from the mockup: primary (blue gradient), secondary (white), ghost (text only), danger (red).
// Full width, 56 high (ghost 44, small 44); presses shrink slightly like the mockup's :active.
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Gradient } from './Gradient';
import { Icon, type IconName } from './Icon';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'large',
  icon,
  right,
  loading = false,
  disabled = false,
  accessibilityLabel,
}: {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: 'large' | 'small';
  icon?: IconName;
  /** extra content after the title, e.g. "210 ml" */
  right?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const { theme } = useUnistyles();
  const inactive = disabled || loading;
  const fg =
    variant === 'primary' || variant === 'danger'
      ? theme.colors.accentInk
      : variant === 'ghost'
        ? theme.colors.accent
        : theme.colors.ink;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        size === 'small' || variant === 'ghost' ? styles.small : null,
        variant === 'primary' ? styles.primary : null,
        variant === 'secondary' ? styles.secondary : null,
        variant === 'danger' ? styles.danger : null,
        inactive ? styles.inactive : null,
        pressed && !inactive ? styles.pressed : null,
      ]}
    >
      {variant === 'primary' ? <Gradient stops={theme.gradients.primary} /> : null}
      {variant === 'primary' ? <View style={styles.primaryHighlight} pointerEvents="none" /> : null}
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={20} color={fg} /> : null}
          <AppText variant="body" weight={700} style={[styles.title, { color: fg }]}>
            {title}
          </AppText>
          {right}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  base: {
    width: '100%',
    height: 56,
    borderRadius: theme.radius.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  small: { height: 44 },
  primary: { boxShadow: theme.shadow.primary },
  // mockup: inset 0 1px 0 rgba(255,255,255,.4)
  primaryHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  secondary: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(11,37,64,0.09)',
    boxShadow: '0px 1px 2px rgba(11,37,64,0.05)',
  },
  danger: { backgroundColor: theme.colors.bad },
  inactive: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.97 }] },
  title: { fontSize: 16 },
}));
