import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { intlLocale } from '@/lib/i18n';
import { FONTS, useTheme } from '@/lib/theme';

export const tapHaptic = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync();
};

const FAMILY: Record<string, string> = {
  normal: FONTS.regular,
  '400': FONTS.regular,
  '500': FONTS.semi,
  '600': FONTS.semi,
  bold: FONTS.bold,
  '700': FONTS.bold,
  '800': FONTS.black,
  '900': FONTS.black,
};

/** Text in Nunito: maps fontWeight to the matching font file (custom fonts ignore fontWeight on Android). */
export function T({ style, ...rest }: TextProps) {
  const th = useTheme();
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const weight = String(flat.fontWeight ?? '400');
  const family = flat.fontStyle === 'italic' && weight === '400' ? FONTS.italic : (FAMILY[weight] ?? FONTS.regular);
  return <Text {...rest} style={[{ color: th.text, fontSize: 16 }, style, { fontFamily: family, fontWeight: 'normal', fontStyle: 'normal' }]} />;
}

export function Screen({ children, scroll = true, style }: { children: ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle> }) {
  const th = useTheme();
  const inner = <View style={[{ padding: 20, paddingTop: 12, gap: 16, flexGrow: 1 }, style]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: th.bg }}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const th = useTheme();
  return (
    <Text style={[{ color: th.text, fontSize: 28, lineHeight: 34 }, style, { fontFamily: FONTS.display, fontWeight: 'normal' }]} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  const th = useTheme();
  return <T style={[{ fontSize: 16, lineHeight: 23, color: muted ? th.muted : th.text }, style]}>{children}</T>;
}

export function Card({ children, style, tint }: { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: string }) {
  const th = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: tint ?? th.card,
          borderRadius: 26,
          padding: 18,
          shadowColor: th.shadow,
          shadowOpacity: 1,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'soft' | 'ghost' | 'danger';
  disabled?: boolean;
  icon?: string;
}) {
  const th = useTheme();
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const bg = kind === 'primary' ? th.accent : kind === 'soft' ? th.accentSoft : 'transparent';
  const fg = kind === 'primary' ? th.onAccent : kind === 'danger' ? '#D9534F' : th.accent;
  return (
    <Animated.View style={anim}>
      <Pressable
        onPress={onPress}
        onPressIn={() => s.set(withTiming(0.97, { duration: 90 }))}
        onPressOut={() => s.set(withTiming(1, { duration: 140 }))}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        style={[
          styles.button,
          { backgroundColor: bg, opacity: disabled ? 0.45 : 1 },
          (kind === 'ghost' || kind === 'danger') && { borderWidth: 1.5, borderColor: kind === 'danger' ? '#D9534F' : th.border },
        ]}>
        {icon ? <T style={{ fontSize: 18 }}>{icon}</T> : null}
        <T style={{ color: fg, fontSize: 17, fontWeight: '700' }}>{label}</T>
      </Pressable>
    </Animated.View>
  );
}

/** Selectable chip with the "pop" animation (100% → 115% → 100%) and a light haptic tap. */
export function Chip({ label, selected, onPress, emoji }: { label: string; selected: boolean; onPress: () => void; emoji?: string }) {
  const th = useTheme();
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={anim}>
      <Pressable
        onPress={() => {
          s.set(withSequence(withTiming(1.15, { duration: 90 }), withTiming(1, { duration: 110 })));
          tapHaptic();
          onPress();
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        style={[styles.chip, { borderColor: selected ? th.accent : th.border, backgroundColor: selected ? th.accentSoft : th.card }]}>
        {emoji ? <T style={{ fontSize: 20 }}>{emoji}</T> : null}
        <T style={{ fontSize: 15, fontWeight: selected ? '700' : '400' }}>{label}</T>
        {selected ? <T style={{ color: th.accent, fontWeight: '800' }}>✓</T> : null}
      </Pressable>
    </Animated.View>
  );
}

export function formatTime(hour: number, minute: number) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString(intlLocale(), { hour: 'numeric', minute: '2-digit' });
}

/** Simple hour/minute stepper (15-minute steps) so no extra native picker is needed. */
export function TimeStepper({ hour, minute, onChange }: { hour: number; minute: number; onChange: (h: number, m: number) => void }) {
  const shift = (mins: number) => {
    const total = (hour * 60 + minute + mins + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <StepButton label="−1h" a11y="One hour earlier" onPress={() => shift(-60)} />
      <StepButton label="−" a11y="15 minutes earlier" onPress={() => shift(-15)} />
      <T style={{ fontSize: 28, fontWeight: '800', minWidth: 116, textAlign: 'center' }} accessibilityLiveRegion="polite">
        {formatTime(hour, minute)}
      </T>
      <StepButton label="+" a11y="15 minutes later" onPress={() => shift(15)} />
      <StepButton label="+1h" a11y="One hour later" onPress={() => shift(60)} />
    </View>
  );
}

function StepButton({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  const th = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={[styles.step, { backgroundColor: th.accentSoft }]}>
      <T style={{ fontSize: 17, fontWeight: '700', color: th.accent }}>{label}</T>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  button: { minHeight: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, flexDirection: 'row', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderRadius: 22, paddingHorizontal: 14, minHeight: 44 },
  step: { minWidth: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
