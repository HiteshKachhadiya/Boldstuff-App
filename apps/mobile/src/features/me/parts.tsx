// Back arrow and title for the settings screens.
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText, Icon } from '../../components';

export function BackBar({ title }: { title: string }) {
  const { theme } = useUnistyles();
  return (
    <View style={styles.top}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/me'))}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Back"
        style={styles.back}
      >
        <View style={styles.flip}>
          <Icon name="chevron" size={18} color={theme.colors.ink} />
        </View>
      </Pressable>
      <AppText variant="h2" weight={800} accessibilityRole="header">
        {title}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flip: { transform: [{ rotate: '180deg' }] },
}));
