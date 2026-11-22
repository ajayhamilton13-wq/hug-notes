import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';

import { Teddy } from '@/components/Teddy';
import { Body, Button, Chip, Row, Screen, TimeStepper, Title } from '@/components/ui';
import { LANGUAGES, t } from '@/lib/i18n';
import { scheduleReminder } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Onboarding() {
  const th = useTheme();
  const { settings, updateSettings } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(settings.name);
  const [time, setTime] = useState({ hour: settings.reminder.hour, minute: settings.reminder.minute });

  const finish = async (withReminder: boolean) => {
    let enabled = false;
    if (withReminder) enabled = await scheduleReminder(time.hour, time.minute);
    updateSettings({ name: name.trim(), reminder: { enabled, ...time }, onboarded: true });
    router.replace('/home');
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <Teddy pose={step === 0 ? 'wave' : step === 1 ? 'book' : 'mug'} size={140} />
      </View>
      <Body muted style={{ textAlign: 'center' }}>
        {t('onboarding.hello')}
      </Body>
      <Animated.View key={step} entering={FadeInRight.duration(300)} exiting={FadeOutLeft.duration(200)} style={{ gap: 16, flex: 1 }}>
        {step === 0 && (
          <>
            <Title style={{ textAlign: 'center' }}>{t('onboarding.nameQ')}</Title>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('onboarding.namePh')}
              placeholderTextColor={th.muted}
              autoFocus
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => setStep(1)}
              accessibilityLabel={t('onboarding.namePh')}
              style={{ fontSize: 20, color: th.text, backgroundColor: th.card, borderColor: th.border, borderWidth: 1, borderRadius: 16, padding: 16 }}
            />
            <Button label={t('onboarding.continue')} onPress={() => setStep(1)} />
          </>
        )}
        {step === 1 && (
          <>
            <Title style={{ textAlign: 'center' }}>{t('onboarding.langQ')}</Title>
            <Row style={{ justifyContent: 'center' }}>
              {LANGUAGES.map((l) => (
                <Chip key={l.code} label={l.label} selected={settings.language === l.code} onPress={() => updateSettings({ language: l.code })} />
              ))}
            </Row>
            <Button label={t('onboarding.continue')} onPress={() => setStep(2)} />
            <Button kind="ghost" label={t('common.back')} onPress={() => setStep(0)} />
          </>
        )}
        {step === 2 && (
          <>
            <Title style={{ textAlign: 'center' }}>{t('onboarding.reminderQ')}</Title>
            <TimeStepper hour={time.hour} minute={time.minute} onChange={(hour, minute) => setTime({ hour, minute })} />
            <Body muted style={{ textAlign: 'center' }}>
              {t('onboarding.reminderHint')}
            </Body>
            <Button label={t('onboarding.start')} onPress={() => finish(true)} />
            <Button kind="ghost" label={t('onboarding.noReminder')} onPress={() => finish(false)} />
          </>
        )}
      </Animated.View>
    </Screen>
  );
}
