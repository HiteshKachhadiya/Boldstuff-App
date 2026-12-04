// Top bar for inner screens (mockup topBar): a plain back arrow, the title centred, and an optional
// action on the right (Share, Settings). Same on every screen.
import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { AppText } from './AppText';
import { Icon } from './Icon';

export function TopBar({
  title = '',
  right,
  fallback = '/',
  onBack,
  color,
  back: showBack = true,
}: {
  title?: string;
  right?: ReactNode;
  /** where Back goes when there is no screen to go back to */
  fallback?: Href;
  onBack?: () => void;
  color?: string;
  /** tab screens have no back arrow */
  back?: boolean;
}) {
  const { theme } = useUnistyles();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace(fallback)));
  return (
    <View style={styles.bar}>
      {showBack ? (
        <Pressable onPress={back} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" style={styles.btn}>
          <View style={styles.flip}>
            <Icon name="chevron" size={22} color={color ?? theme.colors.ink} />
          </View>
        </Pressable>
      ) : (
        <View style={styles.btn} />
      )}
      <AppText
        variant="h3"
        weight={700}
        align="center"
        numberOfLines={1}
        accessibilityRole="header"
        style={[styles.title, color ? { color } : null]}
      >
        {title}
      </AppText>
      <View style={styles.btn}>
        <View style={styles.right}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: -8, marginBottom: 8 },
  btn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  right: { position: 'absolute', right: 0, flexDirection: 'row', alignItems: 'center' },
  flip: { transform: [{ rotate: '180deg' }] },
  title: { flex: 1, fontSize: 16 },
});
