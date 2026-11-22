import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Switch, Text, TextInput, View } from 'react-native';

import { TeddyMenu } from '@/components/TeddyMenu';
import { Body, Button, Chip, Row, Screen, TimeStepper, Title } from '@/components/ui';
import { LANGUAGES, t } from '@/lib/i18n';
import { cancelReminder, scheduleReminder } from '@/lib/reminders';
import { useStore, type Settings } from '@/lib/store';
import { useTheme, type Theme } from '@/lib/theme';

export default function SettingsScreen() {
  const th = useTheme();
  const { settings, updateSettings, resetAll } = useStore();
  const [denied, setDenied] = useState(false);
  const [name, setName] = useState(settings.name);

  const setReminder = async (r: Settings['reminder']) => {
    updateSettings({ reminder: r });
    if (!r.enabled) return cancelReminder();
    const ok = await scheduleReminder(r.hour, r.minute);
    setDenied(!ok);
    if (!ok) updateSettings({ reminder: { ...r, enabled: false } });
  };

  const confirmDelete = () => {
    const doIt = async () => {
      await cancelReminder();
      await resetAll();
      router.replace('/onboarding');
    };
    if (Platform.OS === 'web') {
      if (window.confirm(t('settings.deleteConfirm'))) doIt();
      return;
    }
    Alert.alert(t('settings.deleteAll'), t('settings.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: doIt },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: 26 }}>
        <View style={{ height: 56, justifyContent: 'center' }}>
          <Title>{t('settings.title')}</Title>
        </View>

        <Section th={th} label={t('settings.name')}>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={() => updateSettings({ name: name.trim() })}
            onSubmitEditing={() => updateSettings({ name: name.trim() })}
            placeholder={t('onboarding.namePh')}
            placeholderTextColor={th.muted}
            accessibilityLabel={t('settings.name')}
            style={{ fontSize: 17, color: th.text, backgroundColor: th.card, borderColor: th.border, borderWidth: 1, borderRadius: 16, padding: 14 }}
          />
        </Section>

        <Section th={th} label={t('settings.language')}>
          <Row>
            {LANGUAGES.map((l) => (
              <Chip key={l.code} label={l.label} selected={settings.language === l.code} onPress={() => updateSettings({ language: l.code })} />
            ))}
          </Row>
        </Section>

        <Section th={th} label={t('settings.theme')}>
          <Row>
            {(['system', 'light', 'dark'] as const).map((m) => (
              <Chip key={m} label={t(`settings.${m}`)} selected={settings.theme === m} onPress={() => updateSettings({ theme: m })} />
            ))}
          </Row>
        </Section>

        <Section th={th} label={t('settings.reminder')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Body>{t('settings.reminder')}</Body>
            <Switch
              value={settings.reminder.enabled}
              onValueChange={(enabled) => setReminder({ ...settings.reminder, enabled })}
              trackColor={{ true: th.accent }}
              accessibilityLabel={t('settings.reminder')}
            />
          </View>
          {settings.reminder.enabled && (
            <TimeStepper
              hour={settings.reminder.hour}
              minute={settings.reminder.minute}
              onChange={(hour, minute) => setReminder({ enabled: true, hour, minute })}
            />
          )}
          {denied && <Body muted>{t('settings.reminderDenied')}</Body>}
        </Section>

        <Button kind="danger" label={t('settings.deleteAll')} onPress={confirmDelete} />
      </Screen>
      <TeddyMenu />
    </View>
  );
}

function Section({ th, label, children }: { th: Theme; label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: th.muted, fontWeight: '600', fontSize: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
      {children}
    </View>
  );
}
