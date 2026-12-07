import {
  Nunito_400Regular,
  Nunito_400Regular_Italic,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/nunito';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Splash } from '@/components/Splash';
import { UpdateBanner } from '@/components/UpdateBanner';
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
  const { ready: storeReady } = useStore();
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_400Regular_Italic,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Fredoka_600SemiBold,
  });
  // If fonts fail to load, carry on with the system font rather than hang on the splash screen.
  const ready = storeReady && (fontsLoaded || !!fontError);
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
        <Stack.Screen name="breathe" options={{ animation: 'fade_from_bottom' }} />
      </Stack>
      {showSplash && <Splash onDone={hideSplash} />}
      <UpdateBanner />
    </View>
  );
}
