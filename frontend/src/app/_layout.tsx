import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { WatchlistProvider } from '@/context/WatchlistContext';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore if splash screen was already prevented or hidden.
});

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignore if splash screen is already hidden.
    });
  }, []);

  return (
    <WatchlistProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="search" options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="product/[id]" />
      </Stack>
    </WatchlistProvider>
  );
}
