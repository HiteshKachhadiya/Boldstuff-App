// Shared pieces for the setup screens (mockup qcard, qct, qchip, steps, qbar).
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Gradient } from '../../components';

export function Steps({ step, of }: { step: number; of: number }) {
  return (
    <View style={styles.steps} accessibilityLabel={`Step ${step} of ${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <View key={i} style={styles.step}>
          {i < step ? (
            <Gradient
              angle="horizontal"
              stops={[
                [0, '#0A9CC7'],
                [1, '#22D3F5'],
              ]}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}

export function QCard({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.qcard, style]}>{children}</View>;
}

export function QTitle({ children, hint }: { children: string; hint?: string }) {
  return (
    <View style={styles.qct}>
      <AppText style={styles.qctText}>{children.toUpperCase()}</AppText>
      {hint ? <AppText style={styles.qctHint}>{hint}</AppText> : null}
    </View>
  );
}

/** Two or three big choice buttons in a grid (mockup ggrid / lgrid). */
export function ChoiceGrid<T extends string>({
  options,
  value,
  onPick,
}: {
  options: [T, string][];
  value: T | null;
  onPick: (v: T) => void;
}) {
  return (
    <View style={styles.grid}>
      {options.map(([k, label]) => {
        const on = value === k;
        return (
          <Pressable
            key={k}
            onPress={() => onPick(k)}
            style={[styles.chip, on && styles.chipOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            {on ? (
              <Gradient
                stops={[
                  [0, '#1DBBE5'],
                  [1, '#0A8FBF'],
                ]}
              />
            ) : null}
            <AppText style={[styles.chipText, on && styles.chipTextOn]}>{label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Bottom bar: the goal on the left, Continue on the right (mockup qbar). */
export function GoalBar({
  goalMl,
  label = 'Your goal',
  onNext,
}: {
  goalMl: number;
  label?: string;
  onNext: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.qbar, { paddingBottom: 16 + insets.bottom }]}>
      <View>
        <AppText style={styles.gSmall}>{label.toUpperCase()}</AppText>
        <AppText style={styles.gB}>
          {goalMl.toLocaleString('en-IN')}
          <AppText style={styles.gMl}> ml</AppText>
        </AppText>
      </View>
      <View style={styles.flex}>
        <Button title="Continue" onPress={onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  steps: { flexDirection: 'row', gap: 6, maxWidth: 120 },
  step: { flex: 1, height: 4, borderRadius: 4, backgroundColor: 'rgba(11,37,64,0.08)', overflow: 'hidden' },
  qcard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    boxShadow: '0px 18px 30px -22px rgba(11,37,64,0.3)',
  },
  qct: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qctText: { color: theme.colors.ink3, fontSize: 12, letterSpacing: 1.2, ...theme.font(800) },
  qctHint: { color: theme.colors.ink3, fontSize: 11, ...theme.font(600) },
  grid: { flexDirection: 'row', gap: 8, marginTop: 10 },
  chip: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: '#F6FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipOn: { borderColor: 'transparent', boxShadow: '0px 10px 16px -10px rgba(10,143,191,0.9)' },
  chipText: { color: theme.colors.ink, fontSize: 14, ...theme.font(700) },
  chipTextOn: { color: '#FFFFFF' },
  qbar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 12,
    paddingHorizontal: 22,
    backgroundColor: 'rgba(246,251,253,0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(11,37,64,0.08)',
  },
  gSmall: { color: theme.colors.ink3, fontSize: 10.5, letterSpacing: 0.8, ...theme.font(800) },
  gB: { color: '#0A7FB0', fontSize: 24, lineHeight: 28, ...theme.font(800) },
  gMl: { color: theme.colors.ink3, fontSize: 12, ...theme.font(700) },
}));
