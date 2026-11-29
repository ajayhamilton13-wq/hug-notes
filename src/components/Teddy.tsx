import { useEffect, useId, useState } from 'react';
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
import Svg, { Circle, Defs, Ellipse, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * Teddy, drawn in SVG: chibi proportions, soft outlines and gradient fur.
 * The spec calls for a Lottie file; this keeps the same `pose` API so a Lottie version can be swapped in.
 */
export type Pose = 'wave' | 'mug' | 'heart' | 'book' | 'best' | 'good' | 'bad';
export const BASE_POSES: Pose[] = ['wave', 'mug', 'heart', 'book'];

const FUR = '#DDA46E';
const FUR_LIGHT = '#F0C796';
const FUR_DARK = '#C38851';
const LINE = '#7A4B2A';
const CREAM = '#FCEBD3';
const INNER = '#F3B99A';
const INK = '#3E2619';
const CHEEK = '#F49A9A';
const PAD = '#EBA58C';
const SW = 3.5;

type Props = { pose?: Pose; size?: number; idle?: boolean; waving?: boolean };

export function Teddy({ pose = 'wave', size = 120, idle = true, waving = false }: Props) {
  const reduce = useReducedMotion();
  const bob = useSharedValue(0);
  const wave = useSharedValue(0);
  const [blink, setBlink] = useState(false);
  const fur = `fur${useId().replace(/[^a-zA-Z0-9]/g, '')}`; // unique per instance so several Teddys can share a screen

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
  const furFill = `url(#${fur})`;

  return (
    <Animated.View style={[{ width: w, height: h }, bodyStyle]} accessibilityRole="image" accessibilityLabel="Teddy">
      <Svg viewBox="0 0 200 210" width={w} height={h}>
        <Defs>
          <RadialGradient id={fur} cx="42%" cy="34%" r="70%">
            <Stop offset="0" stopColor={FUR_LIGHT} />
            <Stop offset="1" stopColor={FUR} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={100} cy={204} rx={50} ry={5} fill="#000" opacity={0.08} />
        {/* ears */}
        <Circle cx={52} cy={40} r={22} fill={FUR} stroke={LINE} strokeWidth={SW} />
        <Circle cx={148} cy={40} r={22} fill={FUR} stroke={LINE} strokeWidth={SW} />
        <Circle cx={54} cy={42} r={12} fill={INNER} />
        <Circle cx={146} cy={42} r={12} fill={INNER} />
        {/* body */}
        <Ellipse cx={100} cy={162} rx={44} ry={40} fill={furFill} stroke={LINE} strokeWidth={SW} />
        <Ellipse cx={100} cy={170} rx={27} ry={24} fill={CREAM} />
        <Foot x={70} />
        <Foot x={130} />
        {/* head */}
        <Circle cx={100} cy={84} r={58} fill={furFill} stroke={LINE} strokeWidth={SW} />
        <Path d="M93 29 Q97 17 104 22 Q101 25 103 29" fill="none" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
        <Ellipse cx={100} cy={104} rx={25} ry={18} fill={CREAM} />
        <Ellipse cx={65} cy={101} rx={9} ry={6} fill={CHEEK} opacity={0.55} />
        <Ellipse cx={135} cy={101} rx={9} ry={6} fill={CHEEK} opacity={0.55} />
        <Eyes blink={blink} mood={mood} />
        <Path d="M92 95 Q100 90.5 108 95 Q106 102 100 103 Q94 102 92 95 Z" fill={INK} />
        <Ellipse cx={97} cy={95.5} rx={2.6} ry={1.4} fill="#fff" opacity={0.7} />
        <Mouth mood={mood} />
        <PoseLayer pose={pose} />
      </Svg>
      {pose === 'wave' && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: '68% 68%' }, armStyle]}>
          <Svg viewBox="0 0 200 210" width={w} height={h}>
            <Ellipse cx={154} cy={120} rx={12} ry={21} fill={FUR} stroke={LINE} strokeWidth={SW} transform="rotate(32 154 120)" />
            <Circle cx={164} cy={103} r={6} fill={PAD} />
          </Svg>
        </Animated.View>
      )}
    </Animated.View>
  );
}

function Foot({ x }: { x: number }) {
  return (
    <G>
      <Ellipse cx={x} cy={194} rx={19} ry={11} fill={FUR_DARK} stroke={LINE} strokeWidth={SW} />
      <Ellipse cx={x} cy={196} rx={8} ry={5} fill={PAD} />
      <Circle cx={x - 8} cy={189} r={2.4} fill={PAD} />
      <Circle cx={x} cy={187.5} r={2.4} fill={PAD} />
      <Circle cx={x + 8} cy={189} r={2.4} fill={PAD} />
    </G>
  );
}

function Eyes({ blink, mood }: { blink: boolean; mood: 'best' | 'bad' | 'normal' }) {
  const line = { stroke: INK, strokeWidth: 3.5, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'best' && !blink) return <Path d="M71 87 Q78 77 85 87 M115 87 Q122 77 129 87" {...line} />;
  if (blink) return <Path d="M71 85 Q78 89 85 85 M115 85 Q122 89 129 85" {...line} />;
  if (mood === 'bad') {
    return (
      <G>
        <Path d="M71 84 Q78 89 85 84 M115 84 Q122 89 129 84" {...line} />
        <Path d="M70 74 L84 70 M116 70 L130 74" {...line} strokeWidth={2.6} />
      </G>
    );
  }
  return (
    <G>
      <Ellipse cx={78} cy={84} rx={6} ry={7.5} fill={INK} />
      <Ellipse cx={122} cy={84} rx={6} ry={7.5} fill={INK} />
      <Circle cx={80.5} cy={80.5} r={2.4} fill="#fff" />
      <Circle cx={124.5} cy={80.5} r={2.4} fill="#fff" />
      <Circle cx={76} cy={87.5} r={1.1} fill="#fff" />
      <Circle cx={120} cy={87.5} r={1.1} fill="#fff" />
    </G>
  );
}

function Mouth({ mood }: { mood: 'best' | 'bad' | 'normal' }) {
  const line = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'best') {
    return (
      <G>
        <Path d="M90 106 Q100 123 110 106 Z" fill="#8E3B3B" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <Ellipse cx={100} cy={114.5} rx={4.5} ry={2.6} fill="#F27C8A" />
      </G>
    );
  }
  if (mood === 'bad') return <Path d="M100 103 L100 107 M94 112 Q100 107.5 106 112" {...line} />;
  return <Path d="M100 103 L100 107 M92 107 Q96 112 100 107 Q104 112 108 107" {...line} />;
}

const Arm = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <Ellipse cx={x} cy={y} rx={12} ry={21} fill={FUR} stroke={LINE} strokeWidth={SW} transform={`rotate(${r} ${x} ${y})`} />
);
const HoldingArms = () => (
  <G>
    <Arm x={72} y={160} r={-55} />
    <Arm x={128} y={160} r={55} />
  </G>
);
const prop = { stroke: LINE, strokeWidth: 2.5 };

function PoseLayer({ pose }: { pose: Pose }) {
  switch (pose) {
    case 'wave':
      return <Arm x={60} y={156} r={20} />;
    case 'good':
      return (
        <G>
          <Arm x={60} y={156} r={20} />
          <Arm x={140} y={156} r={-20} />
        </G>
      );
    case 'best':
      return (
        <G>
          <Arm x={48} y={120} r={-30} />
          <Arm x={152} y={120} r={30} />
          <Circle cx={39} cy={102} r={6} fill={PAD} />
          <Circle cx={161} cy={102} r={6} fill={PAD} />
        </G>
      );
    case 'mug':
      return (
        <G>
          <Path d="M95 136 Q91 130 96 125 M105 136 Q101 130 106 125" stroke="#C9B8AA" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <Rect x={86} y={140} width={28} height={27} rx={6} fill="#E8875A" {...prop} />
          <Path d="M114 146 Q125 148 121 160 L114 160" fill="none" {...prop} strokeWidth={4} />
          <HoldingArms />
        </G>
      );
    case 'heart':
      return (
        <G>
          <Path d="M100 179 C77 163 79 145 91 145 C96 145 100 150 100 153 C100 150 104 145 109 145 C121 145 123 163 100 179 Z" fill="#F27C8A" {...prop} />
          <HoldingArms />
        </G>
      );
    case 'book':
      return (
        <G>
          <Rect x={70} y={142} width={60} height={34} rx={4} fill="#7FA4E0" {...prop} />
          <Rect x={74} y={146} width={23} height={26} rx={2} fill="#FBF6EF" />
          <Rect x={103} y={146} width={23} height={26} rx={2} fill="#FBF6EF" />
          <Line x1={100} y1={142} x2={100} y2={176} stroke={LINE} strokeWidth={2} />
          <HoldingArms />
        </G>
      );
    case 'bad':
      return (
        <G>
          <Rect x={56} y={136} width={88} height={52} rx={20} fill="#C9DAF5" {...prop} />
          <Path d="M70 158 Q100 166 130 158" stroke="#A9C0E8" strokeWidth={2} fill="none" />
          <HoldingArms />
        </G>
      );
  }
}
