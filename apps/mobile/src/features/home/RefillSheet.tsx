// Refill (R-32): one question, how much was left before refilling (pre-picked from our estimate),
// then Full or Half. The answer will feed the refill check (R-33) in a later step.
import { useState } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Segmented, Sheet } from '../../components';
import { estimateLeft, type LeftBefore } from '../../data/bottle';

const LEFT: { value: LeftBefore; label: string }[] = [
  { value: 'empty', label: 'Empty' },
  { value: 'little', label: 'A little' },
  { value: 'half', label: 'Half' },
  { value: 'most', label: 'Most' },
];

export function RefillSheet({
  open,
  leftMl,
  onClose,
  onRefill,
}: {
  open: boolean;
  leftMl: number;
  onClose: () => void;
  onRefill: (fill: 'full' | 'half', before: LeftBefore) => void;
}) {
  const [before, setBefore] = useState<LeftBefore>(() => estimateLeft(leftMl));
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setBefore(estimateLeft(leftMl)); // pre-pick from our estimate each time
  }

  return (
    <Sheet open={open} onClose={onClose}>
      <AppText variant="h2" align="center">
        Refill your bottle
      </AppText>
      <AppText variant="lead" align="center" style={styles.mt6}>
        How much water was left before you refilled?
      </AppText>
      <View style={styles.mt16}>
        <Segmented options={LEFT} value={before} onChange={setBefore} />
      </View>
      <AppText variant="small" color="ink3" align="center" style={styles.mt8}>
        Picked from our estimate. Change it if it was different.
      </AppText>
      <View style={styles.buttons}>
        <Button title="Filled it up" icon="drop" onPress={() => onRefill('full', before)} />
        <Button title="Filled it half way" variant="secondary" onPress={() => onRefill('half', before)} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  mt6: { marginTop: 6 },
  mt8: { marginTop: 8 },
  mt16: { marginTop: 16 },
  buttons: { marginTop: 20, gap: 10 },
});
