import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Teddy } from '@/components/Teddy';
import { Body, Button, Screen, Title } from '@/components/ui';
import { fromKey } from '@/lib/dates';
import { intlLocale, t } from '@/lib/i18n';
import { questionsFor } from '@/lib/questions';
import { useStore, type Answer } from '@/lib/store';
import { useTheme } from '@/lib/theme';

function describe(id: string, a: Answer) {
  const parts: string[] = [];
  const prefix = id === 'feeling' ? 'feelings' : 'selfcare';
  for (const c of a.choices ?? []) if (c !== 'other') parts.push(t(`${prefix}.${c}`));
  if (a.choices?.includes('other') && a.other?.trim()) parts.push(a.other.trim());
  if (a.text?.trim()) parts.push(a.text.trim());
  return parts.join(', ');
}

export default function EntryView() {
  const th = useTheme();
  const { date } = useLocalSearchParams<{ date: string }>();
  const { entries } = useStore();
  const entry = entries[date];
  const answered = questionsFor(date)
    .map((q) => ({ q, text: entry?.answers[q.id] ? describe(q.id, entry.answers[q.id]) : '' }))
    .filter((x) => x.text);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/calendar'))} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={12}>
          <Text style={{ fontSize: 30, color: th.accent }}>‹</Text>
        </Pressable>
        {entry?.rating && <Teddy pose={entry.rating} size={64} idle={false} />}
      </View>
      <Title style={{ textTransform: 'capitalize' }}>
        {fromKey(date).toLocaleDateString(intlLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </Title>
      {entry?.rating && (
        <View style={{ alignSelf: 'flex-start', backgroundColor: th[entry.rating], borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4 }}>
          <Text style={{ color: '#2B2018', fontWeight: '600' }}>{t(`form.${entry.rating}`)}</Text>
        </View>
      )}
      {answered.length === 0 ? (
        <Body muted>{t('entry.nothing')}</Body>
      ) : (
        answered.map(({ q, text }) => (
          <View key={q.id} style={{ backgroundColor: th.card, borderColor: th.border, borderWidth: 1, borderRadius: 18, padding: 16, gap: 6 }}>
            <Text style={{ color: th.muted, fontWeight: '600' }}>{t(`q.${q.id}`)}</Text>
            <Body>{text}</Body>
          </View>
        ))
      )}
      <Button label={t('entry.edit')} onPress={() => router.push({ pathname: '/checkin', params: { date } })} />
    </Screen>
  );
}
