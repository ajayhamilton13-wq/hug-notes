import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Teddy } from '@/components/Teddy';
import { Body, Button, Chip, Row, Screen, T, tapHaptic } from '@/components/ui';
import { t } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

type Phase = 'idle' | 'in' | 'hold' | 'out' | 'done';
const STEP_MS: Record<'in' | 'hold' | 'out', number> = { in: 4000, hold: 2000, out: 4000 };
/** Wall-clock time; only ever called from timers and press handlers. */
const nowMs = () => Date.now();
const NEXT: Record<'in' | 'hold' | 'out', 'in' | 'hold' | 'out'> = { in: 'hold', hold: 'out', out: 'in' };

/** Guided breathing: in 4 s (circle grows to 150%), hold 2 s, out 4 s. Teddy breathes along. */
export default function Breathe() {
  const th = useTheme();
  const reduce = useReducedMotion();
  const [minutes, setMinutes] = useState(1);
  const [phase, setPhase] = useState<Phase>('idle');
  const [left, setLeft] = useState(0);
  const scale = useSharedValue(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const endAt = useRef(0);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    if (tick.current) clearInterval(tick.current);
    timer.current = null;
    tick.current = null;
  };
  useEffect(() => clear, []);

  const run = (p: 'in' | 'hold' | 'out') => {
    // Only start a new breath if a full one still fits; otherwise finish on an out-breath.
    if (p === 'in' && nowMs() + 10_000 > endAt.current + 1500) {
      clear();
      cancelAnimation(scale);
      scale.set(withTiming(1, { duration: 600 }));
      setPhase('done');
      return;
    }
    setPhase(p);
    if (!reduce && p !== 'hold') {
      scale.set(withTiming(p === 'in' ? 1.5 : 1, { duration: STEP_MS[p], easing: Easing.inOut(Easing.sin) }));
    }
    timer.current = setTimeout(() => run(NEXT[p]), STEP_MS[p]);
  };

  const start = () => {
    tapHaptic();
    endAt.current = nowMs() + minutes * 60_000;
    setLeft(minutes * 60);
    tick.current = setInterval(() => setLeft(Math.max(0, Math.round((endAt.current - nowMs()) / 1000))), 1000);
    run('in');
  };

  const stop = () => {
    clear();
    cancelAnimation(scale);
    scale.set(withTiming(1, { duration: 400 }));
    setPhase('idle');
  };

  const circle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const teddy = useAnimatedStyle(() => ({ transform: [{ scale: 1 + (scale.value - 1) * 0.12 }] }));
  const running = phase === 'in' || phase === 'hold' || phase === 'out';
  const label = running ? t(`breath.${phase}`) : phase === 'done' ? t('breath.done') : t('breath.title');
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');

  return (
    <Screen style={{ alignItems: 'center', gap: 20 }}>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'flex-start' }}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={12}>
          <T style={{ fontSize: 28, color: th.muted }}>×</T>
        </Pressable>
      </View>

      <Animated.View key={label} entering={FadeIn.duration(400)} exiting={FadeOut.duration(250)}>
        <T style={{ fontSize: 30, fontWeight: '800', textAlign: 'center' }} accessibilityLiveRegion="polite">
          {label}
        </T>
      </Animated.View>
      <Body muted style={{ textAlign: 'center', minHeight: 23 }}>
        {phase === 'done' ? t('breath.doneSub') : running ? `${mm}:${ss}` : t('breath.sub')}
      </Body>

      <View style={styles.stage}>
        <Animated.View style={[styles.circle, { backgroundColor: th.good, opacity: 0.25 }, circle]} />
        <Animated.View style={[styles.circleInner, { backgroundColor: th.good, opacity: 0.35 }, circle]} />
        <Animated.View style={teddy}>
          <Teddy pose={phase === 'done' ? 'best' : 'heart'} size={140} idle={!running} />
        </Animated.View>
      </View>

      {!running && phase !== 'done' && (
        <Row style={{ justifyContent: 'center' }}>
          {[1, 2, 3].map((m) => (
            <Chip key={m} label={t('breath.min', { count: m })} selected={minutes === m} onPress={() => setMinutes(m)} />
          ))}
        </Row>
      )}

      <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 'auto' }}>
        {running ? (
          <Button kind="ghost" label={t('breath.stop')} onPress={stop} />
        ) : phase === 'done' ? (
          <>
            <Button label={t('breath.home')} onPress={() => router.replace('/home')} />
            <Button kind="soft" label={t('breath.again')} onPress={start} />
          </>
        ) : (
          <Button label={t('breath.start')} icon="🌬️" onPress={start} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { width: 300, height: 300, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  circleInner: { position: 'absolute', width: 160, height: 160, borderRadius: 80 },
});
