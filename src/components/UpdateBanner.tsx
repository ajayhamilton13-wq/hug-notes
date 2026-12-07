import * as Updates from 'expo-updates';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, T } from '@/components/ui';
import { t } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

// expo-updates checks Expo on every launch and downloads new JS in the background.
// Once it's downloaded, this lets people switch now instead of on the next launch.
// (Native changes still ship as a new APK on GitHub; see lib/update.ts.)
export function UpdateBanner() {
  const { isUpdatePending } = Updates.useUpdates();
  const inset = useSafeAreaInsets();
  const th = useTheme();
  if (!Updates.isEnabled || !isUpdatePending) return null;
  return (
    <View
      style={{
        position: 'absolute', left: 16, right: 16, bottom: inset.bottom + 16, padding: 14, gap: 12, borderRadius: 22,
        flexDirection: 'row', alignItems: 'center', backgroundColor: th.card,
        shadowColor: th.shadow, shadowOpacity: 1, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 6,
      }}>
      <T style={{ flex: 1, fontWeight: '700', fontSize: 14 }}>{t('update.ready')}</T>
      <Button label={t('update.restart')} onPress={() => Updates.reloadAsync()} />
    </View>
  );
}
