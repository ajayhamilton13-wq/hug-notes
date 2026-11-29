import { getCalendars } from 'expo-localization';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Teddy } from '@/components/Teddy';
import { TeddyMenu } from '@/components/TeddyMenu';
import { Button, Card, Screen, T } from '@/components/ui';
import { affirmationFor } from '@/lib/affirmations';
import { toKey, todayKey } from '@/lib/dates';
import { intlLocale, t } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useTheme, type Theme } from '@/lib/theme';
import { checkForUpdate } from '@/lib/update';

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const fade = (i: number) => FadeInUp.delay(i * 40).duration(250);

export default function Home() {
  const th = useTheme();
  const { settings, entries, streak } = useStore();
  const now = useNow();
  useEffect(() => {
    checkForUpdate();
  }, []);
  const key = todayKey();
  const today = entries[key];
  const done = !!today?.done;
  const started = !!today && Object.keys(today.answers).length > 0;
  const loc = intlLocale();

  const h = now.getHours();
  const part = h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 18 ? 'afternoon' : 'evening';
  const greeting = settings.name ? `${t(`home.${part}`)}, ${settings.name}` : t(`home.${part}`);
  const bubble = done ? t('home.bubbleDone') : started ? t('home.bubbleContinue') : t('home.bubbleStart');
  const pose = done ? today?.rating ?? 'good' : started ? 'book' : part === 'evening' ? 'mug' : 'wave';

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <Blobs th={th} />
      <Screen style={{ gap: 18 }}>
        <View style={{ height: 52, justifyContent: 'center', paddingRight: 64 }}>
          <T style={{ color: th.muted, fontSize: 13, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' }}>
            {now.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' })}
          </T>
        </View>

        <Animated.View entering={fade(0)}>
          <T style={{ fontSize: 32, fontWeight: '800', lineHeight: 38 }} accessibilityRole="header">
            {greeting}
          </T>
        </Animated.View>

        <Animated.View entering={fade(1)}>
          <View style={styles.hero}>
            <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
              <Defs>
                <LinearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor={th.hero[0]} />
                  <Stop offset="1" stopColor={th.hero[1]} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100" height="100" fill="url(#hero)" />
              <Circle cx="88" cy="14" r="22" fill={th.card} opacity={0.35} />
              <Circle cx="10" cy="96" r="16" fill={th.card} opacity={0.3} />
            </Svg>
            <Teddy pose={pose} size={128} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={[styles.bubble, { backgroundColor: th.card }]}>
                <T style={{ fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{bubble}</T>
                <View style={[styles.bubbleTail, { borderRightColor: th.card }]} />
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={fade(2)} style={{ flexDirection: 'row', gap: 12 }}>
          <Card style={{ flex: 1, gap: 2, alignItems: 'flex-start' }}>
            <T style={{ fontSize: 26 }}>{streak > 0 ? '🔥' : '🌱'}</T>
            <T style={{ fontSize: 30, fontWeight: '800', lineHeight: 34 }}>{streak}</T>
            <T style={{ color: th.muted, fontSize: 14, fontWeight: '600' }}>{t('home.streakLabel')}</T>
          </Card>
          <Card style={{ flex: 1.6, gap: 10 }}>
            <T style={{ color: th.muted, fontSize: 14, fontWeight: '600' }}>{t('home.weekLabel')}</T>
            <WeekDots th={th} now={now} />
          </Card>
        </Animated.View>

        <Animated.View entering={fade(3)}>
          <Card tint={th.cardAlt} style={{ gap: 6 }}>
            <T style={{ color: th.accent, fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' }}>
              ♡ {t('home.affTitle')}
            </T>
            <T style={{ fontSize: 19, lineHeight: 26, fontWeight: '600' }}>{affirmationFor(key, settings.language)}</T>
          </Card>
        </Animated.View>

        <View style={{ flex: 1, minHeight: 8 }} />

        <Animated.View entering={fade(4)} style={{ gap: 10 }}>
          <Button
            icon={done ? '📖' : '✍️'}
            label={done ? t('home.read') : started ? t('home.continue') : t('home.start')}
            onPress={() => router.push(done ? `/entry/${key}` : '/checkin')}
          />
          <Button kind="soft" icon="🌬️" label={t('home.breathe')} onPress={() => router.push('/breathe')} />
        </Animated.View>
      </Screen>
      <TeddyMenu />
    </View>
  );
}

/** Seven dots for the current week, coloured by each day's rating. */
function WeekDots({ th, now }: { th: Theme; now: Date }) {
  const { entries } = useStore();
  const loc = intlLocale();
  const first = (getCalendars()[0]?.firstWeekday ?? 1) - 1;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() - first + 7) % 7));
  const today = toKey(now);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const k = toKey(d);
        const e = entries[k];
        const color = e?.done && e.rating ? th[e.rating] : undefined;
        return (
          <View key={k} style={{ alignItems: 'center', gap: 4 }}>
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: color ?? th.border,
                borderWidth: k === today ? 2 : 0,
                borderColor: th.accent,
                opacity: k > today ? 0.45 : 1,
              }}
            />
            <T style={{ fontSize: 11, color: th.muted, fontWeight: '700' }}>{d.toLocaleDateString(loc, { weekday: 'narrow' })}</T>
          </View>
        );
      })}
    </View>
  );
}

/** Soft decorative colour blobs behind the screen. */
function Blobs({ th }: { th: Theme }) {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Circle cx="105%" cy="12%" r="140" fill={th.blob[0]} opacity={0.55} />
      <Circle cx="-10%" cy="55%" r="120" fill={th.blob[1]} opacity={0.55} />
      <Circle cx="95%" cy="92%" r="110" fill={th.blob[2]} opacity={0.5} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 32, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10, minHeight: 170 },
  bubble: { borderRadius: 20, padding: 14 },
  bubbleTail: {
    position: 'absolute',
    left: -10,
    top: 22,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
});
