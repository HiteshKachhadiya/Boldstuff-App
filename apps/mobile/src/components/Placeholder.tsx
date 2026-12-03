// Empty screen used until each feature is built.
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

export function Placeholder({ title, note }: { title: string; note?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>{note ?? 'Coming soon'}</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: { flex: 1, backgroundColor: theme.colors.bg, paddingHorizontal: 22 },
  title: { ...theme.type.title, color: theme.colors.ink },
  note: { ...theme.type.body, color: theme.colors.ink3, marginTop: 6 },
}));
