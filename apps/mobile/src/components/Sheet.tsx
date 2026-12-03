// Our own bottom sheet: scrim + slide-up card, drag the handle down to close, Android back closes.
// Rendered in a transparent Modal so it covers the tab bar too.
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { scheduleOnRN } from 'react-native-worklets';

const OFF = 700;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const y = useSharedValue(OFF);
  // keep the Modal mounted until the close animation has finished
  const [mounted, setMounted] = useState(open);
  // mount as soon as it opens (adjusting state during render, not in an effect)
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      y.set(withTiming(0, { duration: 320, easing: EASE }));
    } else {
      y.set(
        withTiming(OFF, { duration: 220, easing: EASE }, (done) => {
          if (done) scheduleOnRN(setMounted, false);
        }),
      );
    }
  }, [open, y]);

  const drag = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      y.set(Math.max(0, e.translationY));
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > 110 || e.velocityY > 900) scheduleOnRN(onClose);
      else y.set(withTiming(0, { duration: 200, easing: EASE }));
    },
  });

  const card = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, y.get() / 400) }));

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[styles.scrim, scrim]}>
          <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View style={[styles.card, { paddingBottom: insets.bottom + 18 }, card]} accessibilityViewIsModal>
          <GestureDetector gesture={drag}>
            <View style={styles.grabZone}>
              <View style={styles.grab} />
            </View>
          </GestureDetector>
          {children}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1 },
  fill: { flex: 1 },
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(11,37,64,.42)' },
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.sheet,
    borderTopRightRadius: theme.radius.sheet,
    paddingHorizontal: 20,
    boxShadow: '0 -10px 30px rgba(11,37,64,0.18)',
  },
  grabZone: { alignItems: 'center', paddingTop: 10, paddingBottom: 12 },
  grab: { width: 40, height: 5, borderRadius: 3, backgroundColor: theme.colors.line },
}));
