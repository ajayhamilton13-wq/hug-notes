import Constants from 'expo-constants';
import { Alert, Linking, Platform } from 'react-native';

import { t } from './i18n';

const LATEST = 'https://api.github.com/repos/ajayhamilton13-wq/hug-notes/releases/latest';

/** True when release tag `latest` (e.g. "v1.10.0") is a higher version than `current` (e.g. "1.9.0"). */
export function isNewer(latest: string, current: string) {
  const a = latest.replace(/^v/, '').split('.').map(Number);
  const b = current.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x > y; // NaN (e.g. "-beta" tags) compares false, so odd tags never prompt
  }
  return false;
}

if (__DEV__) {
  console.assert(isNewer('v1.10.0', '1.9.0') && !isNewer('v1.2.0', '1.2.0') && !isNewer('v1.1.9', '1.2.0'), 'isNewer is broken');
}

let checked = false;

/** Once per launch: if GitHub has a newer release, ask before opening its APK download. Sends no user data. */
export async function checkForUpdate() {
  if (checked || Platform.OS !== 'android') return;
  checked = true;
  try {
    const res = await fetch(LATEST, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const rel: { tag_name?: string; html_url?: string; assets?: { name: string; browser_download_url: string }[] } = await res.json();
    if (!rel.tag_name || !isNewer(rel.tag_name, Constants.expoConfig?.version ?? '0.0.0')) return;
    const url = rel.assets?.find((a) => a.name.endsWith('.apk'))?.browser_download_url ?? rel.html_url;
    if (!url?.startsWith('https://github.com/')) return; // only ever open our own GitHub download
    Alert.alert(t('update.title'), t('update.body', { version: rel.tag_name }), [
      { text: t('update.later'), style: 'cancel' },
      { text: t('update.now'), onPress: () => Linking.openURL(url) },
    ]);
  } catch {
    // Offline or GitHub unreachable: try again next launch.
  }
}
