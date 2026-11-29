import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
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
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

/**
 * Teddy, drawn in SVG. The spec calls for a Lottie file; this vector version stands in
 * until the illustrated Lottie is ready, and keeps the same `pose` API so it can be swapped.
 */
export type Pose = 'wave' | 'mug' | 'heart' | 'book' | 'best' | 'good' | 'bad';
export const BASE_POSES: Pose[] = ['wave', 'mug', 'heart', 'book'];

const FUR = '#C68B59';
const FUR_DARK = '#A86F42';
const LIGHT = '#F3D9B1';
const INK = '#4A2F22';
const CHEEK = '#F29A9A';

type Props = { pose?: Pose; size?: number; idle?: boolean; waving?: boolean };

export function Teddy({ pose = 'wave', size = 120, idle = true, waving = false }: Props) {
  const reduce = useReducedMotion();
  const bob = useSharedValue(0);
  const wave = useSharedValue(0);
  const [blink, setBlink] = useState(false);

  // Slow "breathing" bob: 3 px and 100–102% over a 3 s loop.
  useEffect(() => {
    if (!idle || reduce) return;
    bob.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(bob);
  }, [idle, reduce, bob]);

  // Random blink every 4–8 s.
  useEffect(() => {
    let outer: ReturnType<typeof setTimeout>;
    let inner: ReturnType<typeof setTimeout>;
    const loop = () => {
      outer = setTimeout(() => {
        setBlink(true);
        inner = setTimeout(() => setBlink(false), 140);
        loop();
      }, 4000 + Math.random() * 4000);
    };
    loop();
    return () => {
      clearTimeout(outer);
      clearTimeout(inner);
    };
  }, []);

  // Wave the arm twice.
  useEffect(() => {
    if (pose !== 'wave' || !waving || reduce) return;
    const d = { duration: 150, easing: Easing.inOut(Easing.quad) };
    wave.set(withSequence(withTiming(1, d), withTiming(-1, d), withTiming(1, d), withTiming(-1, d), withTiming(0, d)));
  }, [pose, waving, reduce, wave]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * bob.value }, { scale: 1 + 0.02 * bob.value }],
  }));
  const armStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wave.value * 16}deg` }] }));

  const w = size;
  const h = size * 1.05;
  const mood = pose === 'best' ? 'best' : pose === 'bad' ? 'bad' : 'normal';

  return (
    <Animated.View style={[{ width: w, height: h }, bodyStyle]} accessibilityRole="image" accessibilityLabel="Teddy">
      <Svg viewBox="0 0 200 210" width={w} height={h}>
        {/* ears */}
        <Circle cx={58} cy={46} r={22} fill={FUR} />
        <Circle cx={142} cy={46} r={22} fill={FUR} />
        <Circle cx={58} cy={46} r={11} fill={LIGHT} />
        <Circle cx={142} cy={46} r={11} fill={LIGHT} />
        {/* body */}
        <Ellipse cx={100} cy={160} rx={46} ry={40} fill={FUR} />
        <Ellipse cx={100} cy={166} rx={27} ry={23} fill={LIGHT} />
        <Ellipse cx={74} cy={196} rx={16} ry={9} fill={FUR_DARK} />
        <Ellipse cx={126} cy={196} rx={16} ry={9} fill={FUR_DARK} />
        {/* head */}
        <Circle cx={100} cy={80} r={52} fill={FUR} />
        <Ellipse cx={100} cy={100} rx={23} ry={17} fill={LIGHT} />
        <Circle cx={68} cy={94} r={8} fill={CHEEK} opacity={0.45} />
        <Circle cx={132} cy={94} r={8} fill={CHEEK} opacity={0.45} />
        <Eyes blink={blink} mood={mood} />
        <Ellipse cx={100} cy={92} rx={8} ry={5.5} fill={INK} />
        <Mouth mood={mood} />
        <PoseLayer pose={pose} />
      </Svg>
      {pose === 'wave' && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: '68% 66%' }, armStyle]}>
          <Svg viewBox="0 0 200 210" width={w} height={h}>
            <Ellipse cx={152} cy={116} rx={12} ry={22} fill={FUR} transform="rotate(32 152 116)" />
            <Circle cx={160} cy={100} r={8} fill={LIGHT} />
          </Svg>
        </Animated.View>
      )}
    </Animated.View>
  );
}

function Eyes({ blink, mood }: { blink: boolean; mood: 'best' | 'bad' | 'normal' }) {
  if (mood === 'best' || blink) {
    const d = mood === 'best' && !blink ? 'M72 74 Q80 64 88 74 M112 74 Q120 64 128 74' : 'M73 72 L87 72 M113 72 L127 72';
    return <Path d={d} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
  }
  if (mood === 'bad') {
    return <Path d="M73 72 Q80 78 87 72 M113 72 Q120 78 127 72" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />;
  }
  return (
    <G>
      <Circle cx={80} cy={72} r={6} fill={INK} />
      <Circle cx={120} cy={72} r={6} fill={INK} />
      <Circle cx={82} cy={70} r={2} fill="#fff" />
      <Circle cx={122} cy={70} r={2} fill="#fff" />
    </G>
  );
}

function Mouth({ mood }: { mood: 'best' | 'bad' | 'normal' }) {
  if (mood === 'best') return <Path d="M88 101 Q100 120 112 101 Q100 106 88 101 Z" fill={INK} />;
  if (mood === 'bad') return <Path d="M93 108 Q100 104 107 108" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />;
  return <Path d="M91 102 Q100 110 109 102" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />;
}

const Arm = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <Ellipse cx={x} cy={y} rx={12} ry={21} fill={FUR} transform={`rotate(${r} ${x} ${y})`} />
);
const HoldingArms = () => (
  <G>
    <Arm x={72} y={152} r={-50} />
    <Arm x={128} y={152} r={50} />
  </G>
);

function PoseLayer({ pose }: { pose: Pose }) {
  switch (pose) {
    case 'wave':
      return <Arm x={58} y={152} r={22} />;
    case 'good':
      return (
        <G>
          <Arm x={58} y={152} r={22} />
          <Arm x={142} y={152} r={-22} />
        </G>
      );
    case 'best':
      return (
        <G>
          <Arm x={50} y={114} r={-32} />
          <Arm x={150} y={114} r={32} />
          <Circle cx={42} cy={96} r={8} fill={LIGHT} />
          <Circle cx={158} cy={96} r={8} fill={LIGHT} />
        </G>
      );
    case 'mug':
      return (
        <G>
          <Path d="M94 128 Q90 120 95 114 M104 128 Q100 120 105 114" stroke="#C9B8AA" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <Rect x={86} y={132} width={28} height={28} rx={5} fill="#E08A5F" />
          <Path d="M114 138 Q124 140 120 152 L114 152" stroke="#E08A5F" strokeWidth={4} fill="none" />
          <HoldingArms />
        </G>
      );
    case 'heart':
      return (
        <G>
          <Path d="M100 170 C78 154 80 136 91 136 C96 136 100 141 100 144 C100 141 104 136 109 136 C120 136 122 154 100 170 Z" fill="#F07A8A" />
          <HoldingArms />
        </G>
      );
    case 'book':
      return (
        <G>
          <Rect x={70} y={134} width={60} height={36} rx={3} fill="#7FA4E0" />
          <Line x1={100} y1={134} x2={100} y2={170} stroke="#5B82C2" strokeWidth={2} />
          <Rect x={74} y={138} width={22} height={28} fill="#F6F1EA" />
          <Rect x={104} y={138} width={22} height={28} fill="#F6F1EA" />
          <HoldingArms />
        </G>
      );
    case 'bad':
      return (
        <G>
          <Rect x={56} y={128} width={88} height={54} rx={20} fill="#C9DAF5" />
          <Path d="M70 150 Q100 158 130 150" stroke="#A9C0E8" strokeWidth={2} fill="none" />
          <HoldingArms />
        </G>
      );
  }
}
