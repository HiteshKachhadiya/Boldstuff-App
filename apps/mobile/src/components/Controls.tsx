// Form controls from the mockup: Input (.input, blue ring on focus), Switch (.sw) and
// Segmented choice (.st-seg, dark when chosen).
import { useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText } from './AppText';
import { font } from '../theme/fonts';

export function Input({
  label,
  prefix,
  error,
  ...rest
}: TextInputProps & { label?: string; prefix?: string; error?: string }) {
  const { theme } = useUnistyles();
  const [focused, setFocused] = useState(false);
  return (
    <View>
      {label ? (
        <AppText variant="label" style={styles.inputLabel}>
          {label}
        </AppText>
      ) : null}
      <View style={[styles.input, focused ? styles.inputFocus : null, error ? styles.inputError : null]}>
        {prefix ? (
          <AppText variant="body" weight={700} color="ink2" style={styles.prefix}>
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          placeholderTextColor={theme.colors.ink3}
          selectionColor={theme.colors.accent}
          {...rest}
          style={styles.inputText}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
        />
      </View>
      {error ? (
        <AppText variant="small" weight={600} color="bad" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export function Switch({
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
}: {
  value: boolean;
  onChange: (next: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
}) {
  const { theme } = useUnistyles();
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: withTiming(value ? 18 : 0, { duration: 200 }) }] }));
  return (
    <Pressable
      onPress={() => onChange(!value)}
      disabled={disabled}
      hitSlop={10}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={[
        styles.track,
        { backgroundColor: value ? theme.colors.accent : 'rgba(11,37,64,0.18)' },
        disabled ? styles.disabled : null,
      ]}
    >
      <Animated.View style={[styles.knob, knob]} />
    </Pressable>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <View style={styles.seg} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[styles.segItem, on ? styles.segOn : null]}
          >
            <AppText variant="small" weight={800} align="center" style={on ? styles.segTextOn : styles.segText}>
              {o.label}
            </AppText>
            {o.hint ? (
              <AppText
                variant="small"
                weight={700}
                align="center"
                style={[styles.segHint, on ? styles.segHintOn : null]}
              >
                {o.hint}
              </AppText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  inputLabel: { marginBottom: 6, marginLeft: 2 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 54,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    paddingHorizontal: 16,
  },
  inputFocus: { borderColor: theme.colors.accent, boxShadow: `0px 0px 0px 4px ${theme.colors.accentSoft}` },
  inputError: { borderColor: theme.colors.bad },
  prefix: { fontSize: 17 },
  inputText: { flex: 1, height: '100%', fontSize: 17, color: theme.colors.ink, padding: 0, ...font(600) },
  error: { marginTop: 6, marginLeft: 2 },
  track: { width: 42, height: 24, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 3 },
  knob: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 1px 3px rgba(0,0,0,0.25)',
  },
  disabled: { opacity: 0.5 },
  seg: { flexDirection: 'row', gap: 6 },
  segItem: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 13,
    backgroundColor: '#F2F6F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segOn: { backgroundColor: theme.colors.ink },
  segText: { color: theme.colors.ink2 },
  segTextOn: { color: '#FFFFFF' },
  segHint: { fontSize: 10.5, lineHeight: 14, color: theme.colors.ink3 },
  segHintOn: { color: '#9DB8CA' },
}));
