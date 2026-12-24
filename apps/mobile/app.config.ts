import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'RESQLINK',
  slug: 'resqlink-citizen',
  scheme: 'resqlink',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.resqlink.citizen',
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'RESQLINK uses your GPS coordinates during an SOS request to verify location lock and dispatch the nearest ambulance.',
    },
  },
  android: {
    package: 'com.resqlink.citizen',
    adaptiveIcon: {
      backgroundColor: '#F8F9FA',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    permissions: [
      'ACCESS_COARSE_LOCATION',
      'ACCESS_FINE_LOCATION',
      'VIBRATE',
    ],
    config: process.env.EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_API_KEY
      ? {
          googleMaps: {
            apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_API_KEY,
          },
        }
      : undefined,
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-audio',
    'expo-secure-store',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'RESQLINK uses your GPS coordinates during an SOS request to verify location lock and dispatch the nearest ambulance.',
      },
    ],
    './plugins/withWindowsShortCxxPaths',
    './plugins/withAndroidReleaseFixes',
  ],
  experiments: {
    typedRoutes: true,
  },
});
