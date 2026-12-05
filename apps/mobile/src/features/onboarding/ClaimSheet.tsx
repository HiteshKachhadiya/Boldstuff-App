import type React from 'react';
// "Make it yours" sheet (mockup claimSheet): mobile number, then the 6-digit code. One code signs
// in and claims the bottle. Without a bottle (adding water by hand) it is a plain sign-in.
// The code is bypassed for now: see data/auth.ts.
import { useEffect, useRef, useState } from 'react';
import { Image, Keyboard, Pressable, TextInput, View } from 'react-native';
import { font } from '../../theme/fonts';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Button, Icon, Pill, Sheet } from '../../components';
import { formatPhone, sendCode, TEST_CODE, TEST_SIGN_IN, useAuth, validPhone, verifyCode } from '../../data/auth';
import { BOTTLES, modelName, type BottleModel } from './bottles';

export function ClaimSheet({
  open,
  bottle,
  onClose,
  onSignedIn,
}: {
  open: boolean;
  /** the bottle being claimed; null when signing in without one */
  bottle: BottleModel | null;
  onClose: () => void;
  onSignedIn: (phone: string) => void;
}) {
  const { theme } = useUnistyles();
  const auth = useAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState(auth.phone);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [kb, setKb] = useState(0);
  const codeRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  // keep the input above the keyboard
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => setKb(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKb(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const send = async () => {
    setError('');
    if (!validPhone(phone)) return setError('Enter a 10-digit mobile number');
    setBusy(true);
    const r = await sendCode(phone);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setCode('');
    setStep('otp');
  };

  const verify = async () => {
    setError('');
    setBusy(true);
    const r = await verifyCode(phone, code);
    setBusy(false);
    if (!r.ok) {
      setCode('');
      return setError(r.error);
    }
    Keyboard.dismiss();
    onSignedIn(phone);
  };

  const otp = step === 'otp';
  const b = bottle ? BOTTLES[bottle] : null;
  const bh = otp ? 96 : 150;

  return (
    <Sheet open={open} onClose={onClose}>
      <View style={{ paddingBottom: kb }}>
        {b && bottle ? (
          <View style={[styles.hd, otp ? styles.hdSm : null]}>
            <Image source={b.image} style={{ height: bh, width: bh * b.aspect }} resizeMode="contain" />
            <View style={styles.flex}>
              <View style={styles.pill}>
                <Pill label="Genuine Boldstuff" tone="good" icon="shield" />
              </View>
              <AppText style={[styles.hdName, otp ? styles.hdNameSm : null]}>{modelName(bottle)}</AppText>
              <AppText style={styles.hdSub}>{otp ? 'Almost yours' : 'Tag read · ready to claim'}</AppText>
            </View>
          </View>
        ) : null}

        {otp ? (
          <>
            <AppText variant="h2">Enter the code</AppText>
            <AppText style={styles.sm}>
              {'Sent to '}
              <AppText style={[styles.sm, styles.b]}>{`+91 ${formatPhone(phone)}`}</AppText>
              {' · '}
              <AppText
                style={[styles.sm, styles.link]}
                onPress={() => {
                  setError('');
                  setStep('phone');
                }}
              >
                Change
              </AppText>
            </AppText>
            <Pressable style={styles.otp} onPress={() => codeRef.current?.focus()} accessibilityLabel="Code">
              {Array.from({ length: 6 }, (_, i) => {
                const filled = i < code.length;
                const cur = i === code.length;
                return (
                  <View key={i} style={[styles.box, filled ? styles.boxOn : null, cur ? styles.boxCur : null]}>
                    <AppText style={styles.digit}>{code[i] ?? ''}</AppText>
                  </View>
                );
              })}
            </Pressable>
            <TextInput
              ref={codeRef}
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={6}
              autoFocus
              style={styles.hidden}
            />
            <AppText style={[styles.xs, error ? styles.err : null]}>
              {error || (TEST_SIGN_IN ? `Test sign-in: no SMS is sent. Use ${TEST_CODE}.` : 'Reading code from SMS…')}
            </AppText>
            <View style={styles.mt16}>
              <Button
                title={bottle ? 'Verify & claim' : 'Verify'}
                onPress={verify}
                loading={busy}
                disabled={code.length !== 6}
              />
            </View>
          </>
        ) : (
          <>
            <AppText variant="h2">
              {bottle ? 'Make it ' : 'Your mobile '}
              <AppText variant="h2" style={styles.grad}>
                {bottle ? 'yours' : 'number'}
              </AppText>
            </AppText>
            <AppText style={styles.sm}>
              {bottle
                ? 'One code to your phone signs you in and claims this bottle.'
                : "We'll text you a 6-digit code. No password needed."}
            </AppText>
            <View style={[styles.input, error ? styles.inputErr : null]}>
              <AppText style={styles.prefix}>+91</AppText>
              <TextInput
                value={formatPhone(phone)}
                onChangeText={(v) => {
                  setError('');
                  setPhone(v.replace(/\D/g, '').slice(0, 10));
                }}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                placeholder="98250 11210"
                placeholderTextColor={theme.colors.ink3}
                selectionColor={theme.colors.accent}
                maxLength={11}
                style={styles.inputText}
                accessibilityLabel="Mobile number"
                onSubmitEditing={send}
              />
            </View>
            {error ? <AppText style={[styles.xs, styles.err]}>{error}</AppText> : null}
            <View style={styles.mt16}>
              <Button title="Send code" onPress={send} loading={busy} />
            </View>
            <AppText style={styles.xs}>No password. Bottle tap alone never signs anyone in.</AppText>
          </>
        )}
        {TEST_SIGN_IN && !otp ? (
          <View style={styles.test}>
            <Icon name="info" size={14} color={theme.colors.ink3} />
            <AppText style={styles.testText}>Test sign-in: SMS codes come with Message Central.</AppText>
          </View>
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: { flex: 1 },
  pill: { alignSelf: 'flex-start' },
  hd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: -4,
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.line,
  },
  hdSm: { marginBottom: 12, paddingBottom: 12 },
  hdName: { fontSize: 18, ...font(800), color: theme.colors.ink, marginTop: 8, lineHeight: 22 },
  hdNameSm: { fontSize: 15, marginTop: 6 },
  hdSub: { fontSize: 12.5, ...font(600), color: theme.colors.ink3, marginTop: 2 },
  sm: { fontSize: 14, color: theme.colors.ink2, marginTop: 4, lineHeight: 20 },
  b: { ...font(800), color: theme.colors.ink },
  link: { color: theme.colors.accentDeep, ...font(700), textDecorationLine: 'underline' },
  grad: { color: '#12A8D6' },
  input: {
    marginTop: 16,
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  inputErr: { borderColor: theme.colors.bad },
  prefix: { fontSize: 18, ...font(700), color: theme.colors.ink2 },
  inputText: { flex: 1, fontSize: 18, ...font(700), letterSpacing: 0.4, color: theme.colors.ink, padding: 0 },
  otp: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 16 },
  box: {
    width: 46,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
  boxCur: { borderColor: theme.colors.accent },
  digit: { fontSize: 24, ...font(800), color: theme.colors.ink },
  hidden: { position: 'absolute', opacity: 0, height: 1, width: 1 },
  xs: { fontSize: 12, color: theme.colors.ink3, textAlign: 'center', marginTop: 8 },
  err: { color: theme.colors.bad, ...font(700) },
  mt16: { marginTop: 16 },
  test: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 10 },
  testText: { fontSize: 11.5, color: theme.colors.ink3 },
}));
