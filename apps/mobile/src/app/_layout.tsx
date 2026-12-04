import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { startConfig } from '../data/config';
import { startReminders } from '../data/reminders';
import { startSync } from '../data/sync';
import { FONT_FILES } from '../theme/fonts';

export default function RootLayout() {
  // the fonts ship inside the app, so this takes a few milliseconds; the splash stays until then
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  useEffect(() => startSync(), []); // upload any sips saved while offline
  useEffect(() => startConfig(), []); // latest admin settings and Free/Premium switches
  useEffect(() => startReminders(), []); // schedule the next two days of reminders
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
