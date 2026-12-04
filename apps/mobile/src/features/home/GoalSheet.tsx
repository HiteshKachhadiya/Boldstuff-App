// Change the daily goal from Home (R-37), within the admin's limits, with a way back to the suggestion.
import { fmtMl } from '@hc/shared';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Icon, Note, Sheet } from '../../components';

export function GoalSheet({
  open,
  goalMl,
  suggestedMl,
  minMl,
  maxMl,
  healthNote,
  onClose,
  onSave,
}: {
  open: boolean;
  goalMl: number;
  suggestedMl: number;
  minMl: number;
  maxMl: number;
  healthNote: boolean;
  onClose: () => void;
  onSave: (ml: number) => void;
}) {
  const { theme } = useUnistyles();
  const [value, setValue] = useState(goalMl);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setValue(goalMl);
  }
  const step = (d: number) => setValue((v) => Math.max(minMl, Math.min(maxMl, v + d)));

  return (
    <Sheet open={open} onClose={onClose}>
      <AppText variant="label" align="center">
        Daily goal · an estimate
      </AppText>
      <View style={styles.row}>
        <Pressable style={styles.step} onPress={() => step(-50)} accessibilityLabel="50 ml less">
          <Icon name="minus" size={20} color={theme.colors.ink} />
        </Pressable>
        <AppText variant="hero" align="center" style={styles.num}>
          {fmtMl(value)}
          <AppText variant="h3" color="ink3">
            {' '}
            ml
          </AppText>
        </AppText>
        <Pressable style={styles.step} onPress={() => step(50)} accessibilityLabel="50 ml more">
          <Icon name="plus" size={20} color={theme.colors.ink} />
        </Pressable>
      </View>
      <AppText variant="small" color="ink3" align="center">
        {value === suggestedMl ? 'This is the suggested goal' : `Suggested for you: ${fmtMl(suggestedMl)} ml`}
      </AppText>
      {healthNote ? (
        <View style={styles.mt12}>
          <Note tone="warn" icon="info">
            You listed a health condition. Please confirm this amount with your doctor.
          </Note>
        </View>
      ) : null}
      <View style={styles.buttons}>
        <Button title="Save goal" onPress={() => onSave(value)} />
        {value !== suggestedMl ? (
          <Button title="Back to suggested" variant="ghost" onPress={() => setValue(suggestedMl)} />
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 10 },
  num: { minWidth: 150 },
  step: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface2,
  },
  mt12: { marginTop: 12 },
  buttons: { marginTop: 20, gap: 8 },
}));
