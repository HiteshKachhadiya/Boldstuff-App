// Standard screen: app background, safe area at the top, 22 px sides (mockup .scr), scrolls.
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText } from './AppText';

export function Screen({
  title,
  subtitle,
  children,
  scroll = true,
}: {
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const header = title ? (
    <View style={styles.header}>
      <AppText variant="h1" accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="lead" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  ) : null;

  if (!scroll) {
    return (
      <View style={[styles.screen, styles.pad, { paddingTop: insets.top + 16 }]}>
        {header}
        {children}
      </View>
    );
  }
  return (
    // Android draws edge to edge (RN 0.88), so the window no longer shrinks for the keyboard:
    // the screen makes room itself, and the focused input scrolls into view.
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[styles.pad, { paddingTop: insets.top + 16, paddingBottom: 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        {header}
        {children}
      </ScrollView>
      {/* keeps scrolled content from showing behind the status bar */}
      <View style={[styles.statusBar, { height: insets.top }]} pointerEvents="none" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: { flex: 1, backgroundColor: theme.colors.bg },
  pad: { paddingHorizontal: theme.screenX },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: theme.colors.bg, opacity: 0.94 },
  header: { marginBottom: 18 },
  subtitle: { marginTop: 6 },
}));
