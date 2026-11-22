import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Splash } from '@/components/Splash';
import { setupNotificationHandler } from '@/lib/reminders';
import { StoreProvider, useStore } from '@/lib/store';
import { useTheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();
setupNotificationHandler();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const { ready } = useStore();
  const th = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <StatusBar style={th.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: th.bg } }}>
        <Stack.Screen name="checkin" options={{ animation: 'fade_from_bottom', gestureEnabled: false }} />
        <Stack.Screen name="entry/[date]" options={{ animation: 'slide_from_right' }} />
      </Stack>
      {showSplash && <Splash onDone={hideSplash} />}
    </View>
  );
}
