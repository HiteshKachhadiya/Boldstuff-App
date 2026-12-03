import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Glass } from './Glass';
import { Icon } from '../../components/Icon';
import { clampSip, SIP_PRESETS } from './model';
import { Sheet } from '../../components/Sheet';
import { font } from '../../theme/fonts';

export function SipSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (ml: number) => void;
}) {
  const [ml, setMl] = useState(250);
  // start at 250 ml each time the sheet opens (adjusting state during render, not in an effect)
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setMl(250);
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <Text style={styles.title}>Add water</Text>
      <Text style={styles.sub}>Pick how much you just drank.</Text>

      <View style={styles.glassRow}>
        <View style={styles.glassCol}>
          <Glass value={ml} onChange={setMl} />
          <Text style={styles.hint}>Drag the water</Text>
        </View>
        <View>
          <Text style={styles.num}>
            {ml}
            <Text style={styles.numUnit}> ml</Text>
          </Text>
          <Text style={styles.numSub}>{SIP_PRESETS.find(([v]) => v === ml)?.[1] ?? 'Custom amount'}</Text>
        </View>
      </View>

      <View style={styles.chips}>
        {SIP_PRESETS.map(([v, label]) => (
          <Chip key={v} ml={v} label={label} on={v === ml} onPress={() => setMl(v)} />
        ))}
      </View>

      <View style={styles.stepper}>
        <Pressable style={styles.stepBtn} onPress={() => setMl((v) => clampSip(v - 10))} accessibilityLabel="Less">
          <Icon name="minus" size={18} color="#0B2540" />
        </Pressable>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${((ml - 50) / 200) * 100}%` }]} />
        </View>
        <Pressable style={styles.stepBtn} onPress={() => setMl((v) => clampSip(v + 10))} accessibilityLabel="More">
          <Icon name="plus" size={18} color="#0B2540" />
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
        onPress={() => {
          onAdd(ml);
          onClose();
        }}
        accessibilityRole="button"
      >
        <Text style={styles.ctaText}>Add {ml} ml</Text>
      </Pressable>
    </Sheet>
  );
}

function Chip({ ml, label, on, onPress }: { ml: number; label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[chip.box, on ? chip.boxOn : chip.boxOff]}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
    >
      <Text style={chip.ml}>{ml}</Text>
      <Text style={chip.label}>{label}</Text>
    </Pressable>
  );
}

const chip = StyleSheet.create((theme) => ({
  box: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
  },
  // two plain styles, not Unistyles variants: variants were not applied inside the sheet's Modal
  boxOn: { backgroundColor: theme.colors.accentSoft, borderColor: theme.colors.accent },
  boxOff: { backgroundColor: theme.colors.surface, borderColor: theme.colors.line },
  ml: { fontSize: 15, ...font(800), color: theme.colors.ink },
  label: { fontSize: 10, ...font(700), color: theme.colors.ink3, marginTop: 1 },
}));

const styles = StyleSheet.create((theme) => ({
  title: { ...theme.type.h2, color: theme.colors.ink, textAlign: 'center' },
  sub: { ...theme.type.small, color: theme.colors.ink2, textAlign: 'center', marginTop: 4 },
  glassRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 14 },
  glassCol: { alignItems: 'center' },
  hint: { ...theme.type.small, fontSize: 11, color: theme.colors.ink3, marginTop: 6 },
  num: { fontSize: 50, ...font(800), letterSpacing: -2, color: theme.colors.ink, fontVariant: ['tabular-nums'] },
  numUnit: { fontSize: 18, ...font(700), color: theme.colors.ink3, letterSpacing: 0 },
  numSub: { ...theme.type.small, color: theme.colors.ink2, marginTop: 6, maxWidth: 140 },
  chips: { flexDirection: 'row', gap: 6, marginTop: 18 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  stepBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface2,
  },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.colors.surface2, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 3, backgroundColor: theme.colors.accent },
  cta: {
    marginTop: 18,
    height: 54,
    borderRadius: theme.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  ctaPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  ctaText: { fontSize: 16, ...font(800), color: '#fff' },
}));
