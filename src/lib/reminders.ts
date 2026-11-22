import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { t } from './i18n';

const supported = Platform.OS !== 'web';

/** Schedules the single daily reminder (replacing any existing one). Returns false if permission was refused. */
export async function scheduleReminder(hour: number, minute: number): Promise<boolean> {
  if (!supported) return true;
  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', {
      name: 'Daily reminder',
      // eslint-disable-next-line import/namespace -- re-exported enum the import plugin can't follow
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: { title: t('notif.title'), body: t('notif.body') },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
  });
  return true;
}

export async function cancelReminder() {
  if (supported) await Notifications.cancelAllScheduledNotificationsAsync();
}

export function setupNotificationHandler() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}
