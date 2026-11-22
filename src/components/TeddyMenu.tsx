import { router, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

import { BASE_POSES, Teddy } from './Teddy';
import { tapHaptic } from './ui';

const ITEMS = [
  { key: 'menu.home', href: '/home' },
  { key: 'menu.myDays', href: '/calendar' },
  { key: 'menu.settings', href: '/settings' },
] as const;

const ROTATE_MS = 3 * 60 * 1000;

/** Teddy floating top-right: tap to open the menu. Pose rotates every 3 minutes. */
export function TeddyMenu() {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [poseIdx, setPoseIdx] = useState(0);
  const squish = useSharedValue(1);
  const squishStyle = useAnimatedStyle(() => ({ transform: [{ scale: squish.value }] }));

  useEffect(() => {
    const id = setInterval(() => setPoseIdx((i) => (i + 1) % BASE_POSES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, []);

  const onPress = () => {
    tapHaptic();
    squish.set(withSequence(withTiming(0.9, { duration: 100 }), withTiming(1.05, { duration: 130 }), withTiming(1, { duration: 120 })));
    setOpen(true);
  };

  const go = (href: string) => {
    setOpen(false);
    if (href !== path) router.navigate(href as never);
  };

  return (
    <>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('menu.open')}
        style={[styles.fab, { top: insets.top + 6 }]}
        hitSlop={8}>
        <Animated.View key={poseIdx} entering={FadeIn.duration(600)} style={squishStyle}>
          <Teddy pose={BASE_POSES[poseIdx]} size={56} />
        </Animated.View>
      </Pressable>
      <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel={t('common.close')}>
          <Animated.View
            entering={FadeInDown.duration(250)}
            exiting={FadeOut.duration(150)}
            style={[styles.panel, { top: insets.top + 70, backgroundColor: th.card, borderColor: th.border }]}>
            {ITEMS.map((item, i) => (
              <Animated.View key={item.key} entering={FadeInDown.delay(80 + i * 50).duration(200)}>
                <Pressable
                  onPress={() => go(item.href)}
                  accessibilityRole="menuitem"
                  style={({ pressed }) => [styles.item, { backgroundColor: pressed || path === item.href ? th.accentSoft : 'transparent' }]}>
                  <Text style={{ color: th.text, fontSize: 17 }}>{t(item.key)}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: { position: 'absolute', right: 12, zIndex: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.15)' },
  panel: {
    position: 'absolute',
    right: 16,
    minWidth: 200,
    borderRadius: 18,
    borderWidth: 1,
    padding: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  item: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 },
});
