import {
  Onest_400Regular,
  Onest_500Medium,
  Onest_700Bold,
  useFonts,
} from '@expo-google-fonts/onest';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { queryClient } from '@/api/queryClient';
import { useFavorites } from '@/store/favorites';
import { useMyCitiesStore } from '@/store/myCities';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/layout';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [areFontsLoaded, fontError] = useFonts({
    Onest_400Regular,
    Onest_500Medium,
    Onest_700Bold,
  });
  const areFavoritesReady = useFavorites((state) => state.isReady);
  const areCitiesReady = useMyCitiesStore((state) => state.isReady);
  // Yazı tipi yüklenemezse sistem yazı tipiyle devam edilir. Favoriler okunmadan ekran
  // çizilirse kalpler bir an boş görünür.
  const isReady = (areFontsLoaded || fontError !== null) && areFavoritesReady && areCitiesReady;

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  if (!isReady) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.night },
          headerTintColor: colors.onNight,
          headerTitleStyle: { fontFamily: fonts.bold },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="job/[id]" options={{ title: 'İlan detayı' }} />
        <Stack.Screen name="cities" options={{ title: 'Şehirlerim' }} />
      </Stack>
      <StatusBar style="light" />
    </QueryClientProvider>
  );
}
