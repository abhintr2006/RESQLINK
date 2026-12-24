import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { createResqLinkApi } from '@resqlink/shared/services/apiClient';
import { buildWsUrlFromApiBase, stripTrailingSlashes } from '@resqlink/shared/services/wsClient';
import { secureAuthStorage } from './secureAuthStorage';

export const DEFAULT_PRODUCTION_API_BASE_URL = 'https://resqlink-backend.onrender.com/api';

let runtimeApiOverride: string | null = null;

export function setRuntimeApiBaseUrl(url: string | null): void {
  runtimeApiOverride = url ? url.trim() : null;
}

function getExpoHostIp(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return null;
  const host = hostUri.split(':')[0]?.trim();
  if (!host || host === 'localhost' || host === '127.0.0.1') return null;
  return host;
}

/**
 * Resolve the FastAPI base URL:
 * 1) Runtime login override, 2) EXPO_PUBLIC_API_BASE_URL, 3) Expo Go LAN host IP,
 * 4) Dev emulator/localhost default, 5) Baked-in hosted Render backend for standalone builds.
 */
export function getMobileApiBaseUrl(): string {
  const expoHostIp = getExpoHostIp();
  const isDevRuntime = typeof __DEV__ !== 'undefined' && __DEV__;
  const fallbackBase = expoHostIp
    ? `http://${expoHostIp}:8000/api`
    : isDevRuntime
      ? Platform.OS === 'android'
        ? 'http://10.0.2.2:8000/api'
        : 'http://localhost:8000/api'
      : DEFAULT_PRODUCTION_API_BASE_URL;

  const candidate =
    runtimeApiOverride ||
    process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
    fallbackBase;

  const clean = stripTrailingSlashes(candidate);
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

export function getMobileWsUrl(): string {
  return buildWsUrlFromApiBase(getMobileApiBaseUrl());
}

export const mobileApi = createResqLinkApi({
  getBaseUrl: getMobileApiBaseUrl,
  storage: secureAuthStorage,
});
