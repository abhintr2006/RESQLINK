import { Platform } from 'react-native';
import { createResqLinkApi } from '@resqlink/shared/services/apiClient';
import { buildWsUrlFromApiBase } from '@resqlink/shared/services/wsClient';
import { secureAuthStorage } from './secureAuthStorage';

let runtimeApiOverride: string | null = null;

export function setRuntimeApiBaseUrl(url: string | null): void {
  runtimeApiOverride = url ? url.trim() : null;
}

/**
 * Resolve the FastAPI base URL for Android Emulator (10.0.2.2), iOS Simulator, or LAN/Prod override.
 */
export function getMobileApiBaseUrl(): string {
  const candidate =
    runtimeApiOverride ||
    process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
    (Platform.OS === 'android' ? 'http://10.0.2.2:8000/api' : 'http://localhost:8000/api');

  const clean = candidate.replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

export function getMobileWsUrl(): string {
  return buildWsUrlFromApiBase(getMobileApiBaseUrl());
}

export const mobileApi = createResqLinkApi({
  getBaseUrl: getMobileApiBaseUrl,
  storage: secureAuthStorage,
});
