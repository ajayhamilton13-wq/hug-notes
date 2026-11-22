import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { TeddyMenu } from '@/components/TeddyMenu';
import { Body, Screen } from '@/components/ui';
import { affirmationFor } from '@/lib/affirmations';
import { todayKey } from '@/lib/dates';
import { intlLocale, t } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function Home() {
  const th = useTheme();
  const { settings, entries, streak } = useStore();
  const now = useNow();
  const key = todayKey();
  const today = entries[key];
  const done = !!today?.done;
  const started = !!today && Object.keys(today.answers).length > 0;

  const h = now.getHours();
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  const greeting = settings.name ? `${t(`home.${part}`)}, ${settings.name}` : t(`home.${part}`);

  const press = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }));

  const fade = (i: number) => FadeInUp.delay(i * 120).duration(400).withInitialValues({ transform: [{ translateY: 12 }] });
  const loc = intlLocale();

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ height: 56 }} />
        <Animated.View entering={fade(0)}>
          <Text style={{ fontSize: 30, fontWeight: '700', color: th.text }} accessibilityRole="header">
            {greeting}
          </Text>
        </Animated.View>
        <Animated.View entering={fade(1)}>
          <Body muted style={{ fontSize: 18, fontStyle: 'italic' }}>
            “{affirmationFor(key, settings.language)}”
          </Body>
        </Animated.View>
        <Animated.View entering={fade(2)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 22 }}>{streak > 0 ? '🔥' : '🌱'}</Text>
          <Body style={{ fontWeight: '600' }}>{t('home.streak', { count: streak })}</Body>
        </Animated.View>
        <Animated.View entering={fade(3)} style={[{ flex: 1, minHeight: 300 }, cardStyle]}>
          <Pressable
            onPressIn={() => press.set(withTiming(0.96, { duration: 120 }))}
            onPressOut={() => press.set(withTiming(1, { duration: 200 }))}
            onPress={() => router.push(done ? `/entry/${key}` : '/checkin')}
            accessibilityRole="button"
            accessibilityLabel={done ? t('home.seeYou') : started ? t('home.tapContinue') : t('home.tapStart')}
            style={{
              flex: 1,
              borderRadius: 32,
              backgroundColor: done ? th.tint.good : th.card,
              borderWidth: 1,
              borderColor: th.border,
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              gap: 6,
            }}>
            <Text style={{ fontSize: 18, color: th.muted, textTransform: 'capitalize' }}>
              {now.toLocaleDateString(loc, { weekday: 'long' })}
            </Text>
            <Text style={{ fontSize: 96, fontWeight: '800', color: th.text, lineHeight: 104 }}>{now.getDate()}</Text>
            <Text style={{ fontSize: 22, color: th.text, textTransform: 'capitalize' }}>
              {now.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}
            </Text>
            <Text style={{ fontSize: 16, color: th.muted }}>{now.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' })}</Text>
            <View style={{ height: 16 }} />
            {done ? (
              <View style={{ alignItems: 'center', gap: 6 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: th.green, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>✓</Text>
                </View>
                <Body style={{ fontWeight: '600' }}>{t('home.seeYou')}</Body>
              </View>
            ) : (
              <View style={{ backgroundColor: th.accent, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 20 }}>
                <Text style={{ color: th.onAccent, fontWeight: '600', fontSize: 16 }}>{started ? t('home.tapContinue') : t('home.tapStart')}</Text>
              </View>
            )}
          </Pressable>
        </Animated.View>
      </Screen>
      <TeddyMenu />
    </View>
  );
}
