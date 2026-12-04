// A short message at the bottom of the screen, with an optional Undo (every log message has one).
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ToastMessage = { id: number; title: string; body?: string; icon?: IconName; onUndo?: () => void };

export function Toast({
  toast,
  onHide,
  bottom = 0,
}: {
  toast: ToastMessage | null;
  onHide: () => void;
  bottom?: number;
}) {
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onHide, toast.onUndo ? 5000 : 3500);
    return () => clearTimeout(t);
  }, [toast, onHide]);
  if (!toast) return null;

  return (
    <Animated.View
      key={toast.id}
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.wrap, { bottom: bottom + insets.bottom + 12 }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.icon}>
        <Icon name={toast.icon ?? 'check'} size={16} color="#fff" stroke={2.6} />
      </View>
      <View style={styles.text}>
        <AppText variant="body" weight={700} style={styles.title}>
          {toast.title}
        </AppText>
        {toast.body ? (
          <AppText variant="small" style={styles.body}>
            {toast.body}
          </AppText>
        ) : null}
      </View>
      {toast.onUndo ? (
        <Pressable
          onPress={() => {
            toast.onUndo?.();
            onHide();
          }}
          style={styles.undo}
          accessibilityRole="button"
          accessibilityLabel="Undo"
        >
          <AppText variant="body" weight={800} style={styles.undoText}>
            Undo
          </AppText>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create((theme) => ({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 8,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.ink,
    boxShadow: theme.shadow.raised,
  },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  text: { flex: 1 },
  title: { color: '#fff' },
  body: { color: 'rgba(255,255,255,.75)' },
  undo: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  undoText: { color: theme.colors.accentBright },
}));
