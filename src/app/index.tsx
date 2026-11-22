import { Redirect } from 'expo-router';

import { useStore } from '@/lib/store';

export default function Index() {
  const { settings } = useStore();
  return <Redirect href={settings.onboarded ? '/home' : '/onboarding'} />;
}
