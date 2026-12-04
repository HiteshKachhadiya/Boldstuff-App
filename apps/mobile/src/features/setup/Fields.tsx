// Small inputs for the setup and settings screens: a −/+ stepper and a row of chips.
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Icon } from '../../components';

export function Stepper({
  label,
  value,
  unit,
  onMinus,
  onPlus,
  minusLabel,
  plusLabel,
}: {
  label: string;
  value: string;
  unit?: string;
  onMinus: () => void;
  onPlus: () => void;
  minusLabel: string;
  plusLabel: string;
}) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.stepRow}>
      <AppText variant="body" weight={700} style={styles.flex}>
        {label}
      </AppText>
      <Pressable style={styles.stepBtn} onPress={onMinus} accessibilityLabel={minusLabel} hitSlop={6}>
        <Icon name="minus" size={18} color={theme.colors.ink} stroke={2.6} />
      </Pressable>
      <AppText
        variant="h3"
        align="center"
        style={styles.stepValue}
        accessibilityLabel={`${label}: ${value} ${unit ?? ''}`}
      >
        {value}
        {unit ? (
          <AppText variant="small" color="ink3">
            {' '}
            {unit}
          </AppText>
        ) : null}
      </AppText>
      <Pressable style={styles.stepBtn} onPress={onPlus} accessibilityLabel={plusLabel} hitSlop={6}>
        <Icon name="plus" size={18} color={theme.colors.ink} stroke={2.6} />
      </Pressable>
    </View>
  );
}

export function Chips<T extends string | number>({
  options,
  isOn,
  onPress,
}: {
  options: { value: T; label: string; hint?: string }[];
  isOn: (v: T) => boolean;
  onPress: (v: T) => void;
}) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = isOn(o.value);
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => onPress(o.value)}
            style={[styles.chip, on ? styles.chipOn : null]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            <AppText variant="small" weight={800} style={on ? styles.chipTextOn : styles.chipText}>
              {o.label}
            </AppText>
            {o.hint ? (
              <AppText variant="small" weight={600} style={on ? styles.chipHintOn : styles.chipHint}>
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
  flex: { flex: 1 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface2,
  },
  stepValue: { minWidth: 96 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  chipOn: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
  chipText: { color: theme.colors.ink },
  chipTextOn: { color: theme.colors.accentDeep },
  chipHint: { color: theme.colors.ink3, fontSize: 11 },
  chipHintOn: { color: theme.colors.accentDeep, fontSize: 11 },
}));
