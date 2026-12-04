// Delete account (mockup stDelete, DPDP Act 2023): what goes, 30 days to change your mind, then a
// code to the phone number. The code step and the 30-day deletion run on the server, which comes
// with phone sign-in (milestone 3); until then the second step says so and deletes nothing.
import { useState } from 'react';
import { View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Icon, Note, Sheet, type IconName } from '../../components';

export function DeleteAccountSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme } = useUnistyles();
  const [step, setStep] = useState<1 | 2>(1);
  const close = () => {
    setStep(1);
    onClose();
  };
  const lose: [IconName, string][] = [
    ['history', 'Your streak, history and badges'],
    ['star', 'Your points and any coupons'],
    ['nfc', 'Your bottles are released for a new owner'],
  ];

  return (
    <Sheet open={open} onClose={close}>
      {step === 1 ? (
        <>
          <AppText variant="h2" weight={800}>
            Delete your account?
          </AppText>
          <View style={styles.list}>
            {lose.map(([icon, text]) => (
              <View key={text} style={styles.row}>
                <View style={styles.icon}>
                  <Icon name={icon} size={15} color={theme.colors.bad} />
                </View>
                <AppText variant="body" color="ink2" style={styles.flex}>
                  {text}
                </AppText>
              </View>
            ))}
          </View>
          <Note icon="info">
            You have 30 days to change your mind. Sign in any time before then and nothing is lost.
          </Note>
          <AppText variant="small" color="ink3" style={styles.mt8}>
            If you pay for Premium every year, cancel it in Google Play or the App Store first, or it keeps renewing.
          </AppText>
          <View style={styles.buttons}>
            <Button title="Continue" variant="danger" onPress={() => setStep(2)} />
            <Button title="Keep my account" variant="ghost" onPress={close} />
          </View>
        </>
      ) : (
        <>
          <AppText variant="h2" weight={800}>
            Confirm it&apos;s you
          </AppText>
          <AppText variant="body" color="ink2" style={styles.mt8}>
            To delete your account we send a code to your phone number. This step comes with phone sign-in, so nothing
            has been deleted.
          </AppText>
          <View style={styles.buttons}>
            <Button title="Got it" variant="secondary" onPress={close} />
          </View>
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  list: { gap: 10, marginVertical: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: theme.colors.badSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mt8: { marginTop: 8 },
  buttons: { marginTop: 18, gap: 8 },
}));
