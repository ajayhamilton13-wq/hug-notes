import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

import { t } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

import { T } from './ui';

import { Teddy } from './Teddy';

/** Splash wave: Teddy scales in from 80%, waves twice, app name fades in, then the overlay fades out (~1.8 s). */
export function Splash({ onDone }: { onDone: () => void }) {
  const th = useTheme();
  useEffect(() => {
    const id = setTimeout(onDone, 1800);
    return () => clearTimeout(id);
  }, [onDone]);
  return (
    <Animated.View exiting={FadeOut.duration(300)} style={[StyleSheet.absoluteFill, styles.wrap, { backgroundColor: th.bg }]}>
      <Animated.View entering={ZoomIn.duration(400).withInitialValues({ transform: [{ scale: 0.8 }] })}>
        <Teddy pose="wave" size={170} waving />
      </Animated.View>
      <Animated.View entering={FadeIn.delay(450).duration(400)}>
        <T style={{ fontSize: 30, fontWeight: '700', color: th.text, marginTop: 16 }}>{t('appName')}</T>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ wrap: { alignItems: 'center', justifyContent: 'center', zIndex: 100 } });
