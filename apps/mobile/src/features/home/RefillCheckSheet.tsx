// Refill check (R-33): after a refill, if the bottle and the taps don't agree, offer to correct
// today's total and the sip size. Each is the user's choice; "Keep as it is" changes nothing.
import { fmtMl, type RefillCheck } from '@hc/shared';
import { useState } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AppText, Button, Note, Sheet, Switch } from '../../components';

export function RefillCheckSheet({
  check,
  sipMl,
  onClose,
  onApply,
}: {
  check: RefillCheck | null;
  sipMl: number;
  onClose: () => void;
  onApply: (fixTotal: boolean, fixSip: boolean) => void;
}) {
  const [fixTotal, setFixTotal] = useState(true);
  const [fixSip, setFixSip] = useState(true);
  const [last, setLast] = useState(check);
  if (check !== last) {
    setLast(check);
    if (check) {
      setFixTotal(check.offerTotal);
      setFixSip(check.offerSip);
    }
  }
  const c = check ?? last;
  if (!c) return null;
  const more = c.gapMl > 0;

  return (
    <Sheet open={!!check} onClose={onClose}>
      <AppText variant="h2" align="center">
        Quick check
      </AppText>
      <AppText variant="body" color="ink2" align="center" style={styles.mt6}>
        {`Since your last refill, about ${fmtMl(c.drunkMl)} ml left the bottle. Your ${c.taps} taps logged ${fmtMl(c.tappedMl)} ml.`}
      </AppText>

      <View style={styles.options}>
        {c.offerTotal ? (
          <Option
            title={more ? `Add ${fmtMl(c.gapMl)} ml to today` : `Take ${fmtMl(-c.gapMl)} ml off today`}
            sub={more ? 'Water you drank from the bottle without tapping' : 'Taps that logged more than you drank'}
            value={fixTotal}
            onChange={setFixTotal}
          />
        ) : null}
        {c.offerSip ? (
          <Option
            title={`Use ${c.realSipMl} ml sips`}
            sub={`Each tap logs ${sipMl} ml now. Your sips look closer to ${c.realSipMl} ml.`}
            value={fixSip}
            onChange={setFixSip}
          />
        ) : null}
      </View>

      <Note icon="info">This is an estimate from your refill answer. Nothing changes unless you say so.</Note>

      <View style={styles.buttons}>
        <Button
          title="Update"
          disabled={!(fixTotal && c.offerTotal) && !(fixSip && c.offerSip)}
          onPress={() => onApply(fixTotal && c.offerTotal, fixSip && c.offerSip)}
        />
        <Button title="Keep as it is" variant="ghost" onPress={onClose} />
      </View>
    </Sheet>
  );
}

function Option({
  title,
  sub,
  value,
  onChange,
}: {
  title: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.option}>
      <View style={styles.flex}>
        <AppText variant="body" weight={800}>
          {title}
        </AppText>
        <AppText variant="small" color="ink3">
          {sub}
        </AppText>
      </View>
      <Switch value={value} onChange={onChange} accessibilityLabel={title} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  mt6: { marginTop: 6 },
  options: { gap: 10, marginVertical: 16 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface2,
  },
  buttons: { marginTop: 16, gap: 8 },
}));
