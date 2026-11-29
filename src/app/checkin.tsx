import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  interpolateColor,
  SlideInRight,
  SlideOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MILESTONES } from '@/components/Celebration';
import { Teddy } from '@/components/Teddy';
import { Body, Button, Chip, Row, T, tapHaptic } from '@/components/ui';
import { computeStreak, todayKey } from '@/lib/dates';
import { t } from '@/lib/i18n';
import { FEELINGS, questionsFor, SELFCARE, type Question } from '@/lib/questions';
import { useStore, type Answer, type Rating } from '@/lib/store';
import { useTheme, type Theme } from '@/lib/theme';

const RATINGS: { id: Rating; emoji: string }[] = [
  { id: 'best', emoji: '😄' },
  { id: 'good', emoji: '🙂' },
  { id: 'bad', emoji: '😔' },
];

export default function CheckIn() {
  const th = useTheme();
  const params = useLocalSearchParams<{ date?: string }>();
  const date = params.date ?? todayKey();
  const { entries, saveEntry, settings } = useStore();
  const entry = entries[date];
  const [questions] = useState(() => questionsFor(date));
  const [idx, setIdx] = useState(0);
  const [rating, setRating] = useState<Rating | undefined>(entry?.rating);
  const [thanks, setThanks] = useState(false);
  const total = questions.length + 1; // + rating step
  const onRatingStep = idx === questions.length;

  const progress = useSharedValue((idx + 1) / total);
  useEffect(() => {
    progress.set(withTiming((idx + 1) / total, { duration: 300 }));
  }, [idx, total, progress]);
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  const tint = useSharedValue(0);
  useEffect(() => {
    tint.set(withTiming(onRatingStep && rating ? RATINGS.findIndex((r) => r.id === rating) + 1 : 0, { duration: 400 }));
  }, [onRatingStep, rating, tint]);
  const bgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(tint.value, [0, 1, 2, 3], [th.bg, th.tint.best, th.tint.good, th.tint.bad]),
  }));

  const finish = () => {
    if (!rating) return;
    // A streak milestone only counts the first time today's check-in is finished.
    let milestone = 0;
    if (date === todayKey() && !entry?.done) {
      const doneKeys = new Set(Object.values(entries).filter((e) => e.done).map((e) => e.date));
      doneKeys.add(date);
      const next = computeStreak(doneKeys);
      if (MILESTONES.includes(next)) milestone = next;
    }
    saveEntry(date, { rating, done: true });
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setThanks(true);
    const params: Record<string, string> = { justDone: date };
    if (milestone) params.milestone = String(milestone);
    setTimeout(() => router.replace({ pathname: '/calendar', params }), 1800);
  };

  const q = questions[idx];
  return (
    <Animated.View style={[{ flex: 1 }, bgStyle]}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={12}>
              <T style={{ fontSize: 26, color: th.muted }}>×</T>
            </Pressable>
            <T style={{ color: th.muted }}>{t('form.step', { n: idx + 1, total })}</T>
            <View style={{ width: 20 }} />
          </View>
          <View style={[styles.track, { backgroundColor: th.border }]}>
            <Animated.View style={[styles.bar, { backgroundColor: th.accent }, barStyle]} />
          </View>

          <View style={{ flex: 1, overflow: 'hidden' }}>
            <Animated.View key={idx} entering={SlideInRight.duration(200)} exiting={SlideOutLeft.duration(200)} style={styles.card}>
              {onRatingStep ? (
                <RatingStep th={th} rating={rating} onPick={setRating} />
              ) : (
                <QuestionCard
                  th={th}
                  q={q}
                  answer={entry?.answers[q.id]}
                  onSave={(a) => saveEntry(date, { answers: { [q.id]: a } })}
                />
              )}
            </Animated.View>
          </View>

          <View style={styles.footer}>
            {idx > 0 ? (
              <View style={{ flex: 1 }}>
                <Button kind="ghost" label={t('common.back')} onPress={() => setIdx(idx - 1)} />
              </View>
            ) : null}
            <View style={{ flex: 2 }}>
              {onRatingStep ? (
                <Button label={rating ? t('form.done') : t('form.pickRating')} disabled={!rating} onPress={finish} />
              ) : (
                <Button label={entry?.answers[q.id] && hasContent(entry.answers[q.id]) ? t('common.next') : t('common.skip')} onPress={() => setIdx(idx + 1)} />
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {thanks && rating && <ThankYou rating={rating} name={settings.name} />}
    </Animated.View>
  );
}

const hasContent = (a: Answer) => !!(a.text?.trim() || a.choices?.length || a.other?.trim());

function QuestionCard({ th, q, answer, onSave }: { th: Theme; q: Question; answer?: Answer; onSave: (a: Answer) => void }) {
  const [text, setText] = useState(answer?.text ?? '');
  const [other, setOther] = useState(answer?.other ?? '');
  const [choices, setChoices] = useState<string[]>(answer?.choices ?? []);
  const [savedTick, setSavedTick] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<Answer>({ text, other, choices });

  // Auto-save a moment after typing stops; flush if the card unmounts mid-wait.
  const queueSave = (a: Answer, immediate = false) => {
    latest.current = a;
    if (timer.current) clearTimeout(timer.current);
    const run = () => {
      timer.current = null;
      onSave(latest.current);
      setSavedTick((n) => n + 1);
    };
    if (immediate) run();
    else timer.current = setTimeout(run, 700);
  };
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        onSave(latest.current);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const toggle = (id: string, multi: boolean) => {
    const next = multi ? (choices.includes(id) ? choices.filter((c) => c !== id) : [...choices, id]) : choices[0] === id ? [] : [id];
    setChoices(next);
    queueSave({ text, other, choices: next }, true);
  };

  const inputStyle = { color: th.text, backgroundColor: th.card, borderColor: th.border, borderWidth: 1, borderRadius: 18, padding: 16, fontSize: 17 };
  const showOther = choices.includes('other');

  return (
    <View style={{ gap: 18 }}>
      <T style={{ fontSize: 26, fontWeight: '700', color: th.text, lineHeight: 33 }} accessibilityRole="header">
        {t(`q.${q.id}`)}
      </T>
      {q.type === 'text' ? (
        <TextInput
          multiline
          value={text}
          onChangeText={(v) => {
            setText(v);
            queueSave({ text: v, other, choices });
          }}
          placeholder={t('form.answerPh')}
          placeholderTextColor={th.muted}
          accessibilityLabel={t(`q.${q.id}`)}
          style={[inputStyle, { minHeight: 180, textAlignVertical: 'top' }]}
        />
      ) : (
        <>
          <Row>
            {q.type === 'feeling'
              ? FEELINGS.map((f) => (
                  <Chip key={f.id} emoji={f.emoji} label={t(`feelings.${f.id}`)} selected={choices.includes(f.id)} onPress={() => toggle(f.id, false)} />
                ))
              : SELFCARE.map((s) => <Chip key={s} label={t(`selfcare.${s}`)} selected={choices.includes(s)} onPress={() => toggle(s, true)} />)}
            <Chip label={t('form.other')} selected={showOther} onPress={() => toggle('other', q.type === 'selfcare')} />
          </Row>
          {showOther && (
            <TextInput
              value={other}
              onChangeText={(v) => {
                setOther(v);
                queueSave({ text, other: v, choices });
              }}
              placeholder={t('form.otherPh')}
              placeholderTextColor={th.muted}
              accessibilityLabel={t('form.other')}
              style={inputStyle}
            />
          )}
        </>
      )}
      <View style={{ height: 22 }}>
        {savedTick > 0 && (
          <Animated.View key={savedTick} entering={FadeIn.duration(250)} exiting={FadeOut.duration(400)}>
            <SavedLabel th={th} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function SavedLabel({ th }: { th: Theme }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setVisible(false), 900);
    return () => clearTimeout(id);
  }, []);
  if (!visible) return null;
  return (
    <Animated.Text exiting={FadeOut.duration(300)} style={{ color: th.green, fontSize: 14 }} accessibilityLiveRegion="polite">
      ✓ {t('form.saved')}
    </Animated.Text>
  );
}

function RatingStep({ th, rating, onPick }: { th: Theme; rating?: Rating; onPick: (r: Rating) => void }) {
  return (
    <View style={{ gap: 28 }}>
      <T style={{ fontSize: 26, fontWeight: '700', color: th.text }} accessibilityRole="header">
        {t('form.rateTitle')}
      </T>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
        {RATINGS.map((r) => (
          <RatingFace key={r.id} th={th} r={r} state={!rating ? 'idle' : rating === r.id ? 'on' : 'off'} onPress={() => onPick(r.id)} />
        ))}
      </View>
    </View>
  );
}

function RatingFace({ th, r, state, onPress }: { th: Theme; r: (typeof RATINGS)[number]; state: 'idle' | 'on' | 'off'; onPress: () => void }) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.set(withTiming(state === 'on' ? 1.25 : state === 'off' ? 0.85 : 1, { duration: 400 }));
  }, [state, s]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: state === 'off' ? 0.5 : 1 }));
  return (
    <Pressable
      onPress={() => {
        tapHaptic();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected: state === 'on' }}
      accessibilityLabel={t(`form.${r.id}`)}>
      <Animated.View style={[{ alignItems: 'center', gap: 8 }, style]}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: th[r.id], alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontSize: 46 }}>{r.emoji}</T>
        </View>
        <Body style={{ fontWeight: '600' }}>{t(`form.${r.id}`)}</Body>
      </Animated.View>
    </Pressable>
  );
}

/** Thank-you moment: dim to 40%, Teddy pops in with the mood pose, message fades in, everything fades away. */
function ThankYou({ rating, name }: { rating: Rating; name: string }) {
  const [leaving, setLeaving] = useState(false);
  const pop = useSharedValue(0.4);
  useEffect(() => {
    pop.set(withSpring(1, { damping: 9, stiffness: 140 }));
    const id = setTimeout(() => setLeaving(true), 1450);
    return () => clearTimeout(id);
  }, [pop]);
  const teddyStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  if (leaving) return <Animated.View exiting={FadeOut.duration(350)} style={[StyleSheet.absoluteFill, styles.dim]} />;
  return (
    <Animated.View entering={FadeIn.duration(200)} style={[StyleSheet.absoluteFill, styles.dim, { alignItems: 'center', justifyContent: 'center', padding: 32 }]}>
      <Animated.View entering={ZoomIn.duration(250)} style={teddyStyle}>
        <Teddy pose={rating} size={200} />
      </Animated.View>
      <Animated.Text
        entering={FadeIn.delay(200).duration(300)}
        style={{ color: '#fff', fontSize: 22, fontWeight: '600', textAlign: 'center', marginTop: 20 }}
        accessibilityLiveRegion="assertive">
        {name ? t('thanks.named', { name }) : t('thanks.plain')}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10 },
  track: { height: 6, marginHorizontal: 20, borderRadius: 3, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
  card: { padding: 24, paddingTop: 32 },
  footer: { flexDirection: 'row', gap: 12, padding: 20 },
  dim: { backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 50 },
});
