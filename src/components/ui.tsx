import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { intlLocale } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

export const tapHaptic = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync();
};

export function Screen({ children, scroll = true, style }: { children: ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle> }) {
  const th = useTheme();
  const inner = <View style={[{ padding: 20, paddingTop: 12, gap: 16, flexGrow: 1 }, style]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: th.bg }}>
      {scroll ? <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const th = useTheme();
  return <Text style={[{ fontSize: 26, fontWeight: '700', color: th.text }, style]} accessibilityRole="header">{children}</Text>;
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  const th = useTheme();
  return <Text style={[{ fontSize: 16, lineHeight: 23, color: muted ? th.muted : th.text }, style]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
}) {
  const th = useTheme();
  const bg = kind === 'primary' ? th.accent : 'transparent';
  const fg = kind === 'primary' ? th.onAccent : kind === 'danger' ? '#D9534F' : th.accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
        kind !== 'primary' && { borderWidth: 1.5, borderColor: kind === 'danger' ? '#D9534F' : th.accent },
      ]}>
      <Text style={{ color: fg, fontSize: 16, fontWeight: '600' }}>{label}</Text>
    </Pressable>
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
        style={[
          styles.chip,
          { borderColor: selected ? th.accent : th.border, backgroundColor: selected ? th.accentSoft : th.card },
        ]}>
        {emoji ? <Text style={{ fontSize: 20 }}>{emoji}</Text> : null}
        <Text style={{ color: th.text, fontSize: 15 }}>{label}</Text>
        {selected ? <Text style={{ color: th.accent, fontWeight: '700' }}>✓</Text> : null}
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
  const th = useTheme();
  const shift = (mins: number) => {
    const total = (hour * 60 + minute + mins + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <StepButton label="−1h" a11y="One hour earlier" onPress={() => shift(-60)} />
      <StepButton label="−" a11y="15 minutes earlier" onPress={() => shift(-15)} />
      <Text style={{ fontSize: 30, fontWeight: '700', color: th.text, minWidth: 120, textAlign: 'center' }} accessibilityLiveRegion="polite">
        {formatTime(hour, minute)}
      </Text>
      <StepButton label="+" a11y="15 minutes later" onPress={() => shift(15)} />
      <StepButton label="+1h" a11y="One hour later" onPress={() => shift(60)} />
    </View>
  );
}

function StepButton({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  const th = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} style={[styles.step, { borderColor: th.border, backgroundColor: th.card }]}>
      <Text style={{ fontSize: 20, color: th.text }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderRadius: 22, paddingHorizontal: 14, minHeight: 44 },
  step: { minWidth: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
