import { useEffect } from 'react';
import { Image } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

/**
 * Teddy, from the licensed bear artwork (one standing pose + a face crop).
 * Keeps the old `pose` API so pose-specific art can be dropped in later; small sizes use the face so it stays readable.
 */
export type Pose = 'wave' | 'mug' | 'heart' | 'book' | 'best' | 'good' | 'bad';
export const BASE_POSES: Pose[] = ['wave', 'mug', 'heart', 'book'];

const FULL = require('@/assets/images/teddy/teddy-full.png'); // 700×1236
const FACE = require('@/assets/images/teddy/teddy-face.png'); // 560×500

type Props = { pose?: Pose; size?: number; idle?: boolean; waving?: boolean };

export function Teddy({ size = 120, idle = true, waving = false }: Props) {
  const reduce = useReducedMotion();
  const bob = useSharedValue(0);
  const wiggle = useSharedValue(0);

  // Slow "breathing" bob: 3 px and 100–102% over a 3 s loop.
  useEffect(() => {
    if (!idle || reduce) return;
    bob.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(bob);
  }, [idle, reduce, bob]);

  // Hello wiggle (stands in for the arm wave until animated art exists).
  useEffect(() => {
    if (!waving || reduce) return;
    const d = { duration: 160, easing: Easing.inOut(Easing.quad) };
    wiggle.set(withSequence(withTiming(1, d), withTiming(-1, d), withTiming(1, d), withTiming(0, d)));
  }, [waving, reduce, wiggle]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * bob.value }, { scale: 1 + 0.02 * bob.value }, { rotate: `${wiggle.value * 4}deg` }],
  }));

  const face = size < 80;
  const w = size;
  const h = size * 1.05; // same footprint as the old drawn Teddy, so layouts don't move
  return (
    <Animated.View style={[{ width: w, height: h, alignItems: 'center', justifyContent: 'flex-end' }, style]} accessibilityRole="image" accessibilityLabel="Teddy">
      <Image source={face ? FACE : FULL} style={{ width: w, height: h }} resizeMode="contain" />
    </Animated.View>
  );
}
