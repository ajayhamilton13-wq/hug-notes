import { getCalendars } from 'expo-localization';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedProps, useSharedValue, withDelay, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Celebration } from '@/components/Celebration';
import { Teddy } from '@/components/Teddy';
import { TeddyMenu } from '@/components/TeddyMenu';
import { Button, Card, Chip, Row, Screen, T, Title } from '@/components/ui';
import { toKey, todayKey } from '@/lib/dates';
import { intlLocale, t } from '@/lib/i18n';
import { useStore, type Rating } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
type Filter = 'all' | Rating;

export default function Calendar() {
  const th = useTheme();
  const { entries } = useStore();
  const { justDone, milestone } = useLocalSearchParams<{ justDone?: string; milestone?: string }>();
  const [celebrate, setCelebrate] = useState(() => Number(milestone ?? 0));
  const now = new Date();
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [filter, setFilter] = useState<Filter>('all');
  const loc = intlLocale();
  const today = todayKey();

  // First day of week from the phone (expo-localization: 1 = Sunday … 7 = Saturday).
  const firstWeekday = (getCalendars()[0]?.firstWeekday ?? 1) - 1;
  const lead = (month.getDay() - firstWeekday + 7) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);

  // 2024-01-07 is a Sunday; use it to get localized narrow weekday names.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 7 + ((i + firstWeekday) % 7)).toLocaleDateString(loc, { weekday: 'narrow' }),
  );

  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const isCurrentMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ height: 56, justifyContent: 'center' }}>
          <Title>{t('calendar.title')}</Title>
        </View>

        <View style={styles.monthRow}>
          <Pressable onPress={() => shift(-1)} accessibilityRole="button" accessibilityLabel="Previous month" hitSlop={12}>
            <T style={[styles.arrow, { color: th.accent }]}>‹</T>
          </Pressable>
          <T style={{ fontSize: 20, fontWeight: '600', color: th.text, textTransform: 'capitalize' }}>
            {month.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}
          </T>
          <Pressable onPress={() => shift(1)} disabled={isCurrentMonth} accessibilityRole="button" accessibilityLabel="Next month" hitSlop={12}>
            <T style={[styles.arrow, { color: th.accent, opacity: isCurrentMonth ? 0.25 : 1 }]}>›</T>
          </Pressable>
        </View>

        <Row>
          {(['all', 'best', 'good', 'bad'] as Filter[]).map((f) => (
            <Chip key={f} label={f === 'all' ? t('calendar.all') : t(`form.${f}`)} selected={filter === f} onPress={() => setFilter(f)} />
          ))}
        </Row>

        <View style={[styles.grid, { backgroundColor: th.card, borderColor: th.border }]}>
          {weekdays.map((w, i) => (
            <View key={`w${i}`} style={styles.cell}>
              <T style={{ color: th.muted, fontWeight: '600' }}>{w}</T>
            </View>
          ))}
          {cells.map((d, i) => {
            if (!d) return <View key={`e${i}`} style={styles.cell} />;
            const key = toKey(d);
            const e = entries[key];
            const done = !!e?.done && (filter === 'all' || e.rating === filter);
            const future = key > today;
            const animate = key === justDone;
            return (
              <Pressable
                key={key}
                style={styles.cell}
                disabled={future || !e}
                onPress={() => router.push(`/entry/${key}`)}
                accessibilityRole="button"
                accessibilityLabel={`${d.toLocaleDateString(loc, { day: 'numeric', month: 'long' })}${done ? ', ' + t(`form.${e!.rating}`) : ''}`}>
                {done ? (
                  <Animated.View entering={animate ? ZoomIn.duration(300) : undefined} style={[styles.dayCircle, { backgroundColor: th.green }]}>
                    <Tick animate={animate} />
                  </Animated.View>
                ) : (
                  <View style={[styles.dayCircle, key === today && { borderWidth: 2, borderColor: th.accent }]}>
                    <T style={{ color: future ? th.border : th.text, fontSize: 15 }}>{d.getDate()}</T>
                  </View>
                )}
                <View style={{ height: 8, alignItems: 'center', justifyContent: 'center' }}>
                  {done && e?.rating && (
                    <Animated.View entering={animate ? FadeInDown.delay(450).duration(250) : undefined} style={[styles.dot, { backgroundColor: th[e.rating] }]} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {justDone ? (
          <Animated.View entering={FadeInDown.delay(700).duration(400)}>
            <Card tint={th.tint.good} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Teddy pose="heart" size={64} />
              <View style={{ flex: 1, gap: 10 }}>
                <T style={{ fontSize: 16, fontWeight: '700' }}>{t('calendar.breatheOffer')}</T>
                <Button kind="soft" icon="🌬️" label={t('home.breathe')} onPress={() => router.push('/breathe')} />
              </View>
            </Card>
          </Animated.View>
        ) : null}
        <Button kind="ghost" label={t('calendar.backHome')} onPress={() => router.navigate('/home')} />
      </Screen>
      <TeddyMenu />
      {celebrate > 0 && <Celebration count={celebrate} onClose={() => setCelebrate(0)} />}
    </View>
  );
}

/** Tick that draws itself stroke by stroke when `animate` is true. */
function Tick({ animate }: { animate: boolean }) {
  const LEN = 26;
  const off = useSharedValue(animate ? LEN : 0);
  useEffect(() => {
    if (animate) off.set(withDelay(150, withTiming(0, { duration: 400 })));
  }, [animate, off]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: off.value }));
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <AnimatedPath d="M5 12.5 L10 17 L19 7.5" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={LEN} animatedProps={props} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { fontSize: 34, paddingHorizontal: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: 26, borderWidth: 0, padding: 10 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 5, gap: 3 },
  dayCircle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
