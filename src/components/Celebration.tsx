import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { t } from '@/lib/i18n';

import { Teddy } from './Teddy';
import { T } from './ui';

export const MILESTONES = [3, 7, 14, 30, 100, 365];
const COLORS = ['#F6C453', '#7ED3B0', '#98B6EC', '#F4A7B9', '#7A4A2B', '#F3B54A'];

/** Milestone celebration: soft pastel confetti falls while Teddy holds a banner. Tap anywhere to close. */
export function Celebration({ count, onClose }: { count: number; onClose: () => void }) {
  const reduce = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [pieces] = useState(() =>
    Array.from({ length: reduce ? 0 : 42 }, (_, i) => ({
      x: Math.random() * width,
      delay: Math.random() * 700,
      duration: 2200 + Math.random() * 1200,
      drift: (Math.random() - 0.5) * 80,
      spin: (Math.random() - 0.5) * 720,
      size: 7 + Math.random() * 7,
      round: i % 3 === 0,
      color: COLORS[i % COLORS.length],
    })),
  );

  useEffect(() => {
    const id = setTimeout(onClose, 4500);
    return () => clearTimeout(id);
  }, [onClose]);

  return (
    <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(300)} style={[StyleSheet.absoluteFill, styles.backdrop]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('celebrate.tap')}>
        {pieces.map((p, i) => (
          <Piece key={i} {...p} fall={height + 40} />
        ))}
        <View style={styles.center}>
          <Animated.View entering={ZoomIn.springify().damping(10)} style={{ alignItems: 'center' }}>
            <View style={styles.banner}>
              <T style={{ fontSize: 22, fontWeight: '800', color: '#3B2A22' }}>{t('celebrate.title', { count })}</T>
            </View>
            <Teddy pose="best" size={190} />
          </Animated.View>
          <Animated.View entering={FadeIn.delay(400).duration(400)} style={{ alignItems: 'center', gap: 8, marginTop: 12 }}>
            <T style={{ color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' }} accessibilityLiveRegion="assertive">
              {t('celebrate.sub')}
            </T>
            <T style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14 }}>{t('celebrate.tap')}</T>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function Piece(p: { x: number; delay: number; duration: number; drift: number; spin: number; size: number; round: boolean; color: string; fall: number }) {
  const y = useSharedValue(-30);
  useEffect(() => {
    y.set(withDelay(p.delay, withTiming(p.fall, { duration: p.duration, easing: Easing.in(Easing.quad) })));
  }, [y, p.delay, p.fall, p.duration]);
  const style = useAnimatedStyle(() => {
    const prog = (y.value + 30) / (p.fall + 30);
    return {
      transform: [{ translateY: y.value }, { translateX: p.drift * prog }, { rotate: `${p.spin * prog}deg` }],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', left: p.x, top: 0, width: p.size, height: p.round ? p.size : p.size * 0.5, borderRadius: p.round ? p.size : 2, backgroundColor: p.color },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 60 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  banner: { backgroundColor: '#FFF3D1', paddingHorizontal: 18, paddingVertical: 8, borderRadius: 16, marginBottom: -6, zIndex: 2, transform: [{ rotate: '-3deg' }] },
});
