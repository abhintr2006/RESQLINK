import 'react-native-get-random-values';
import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ResqLinkMobileProvider, useResqLinkMobile } from '../src/context/ResqLinkMobileContext';

const queryClient = new QueryClient();

function RootNavigator() {
  const { assistiveHighContrast } = useResqLinkMobile();

  return (
    <>
      <StatusBar style={assistiveHighContrast ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ResqLinkMobileProvider>
          <RootNavigator />
        </ResqLinkMobileProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
