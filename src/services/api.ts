import { createResqLinkApi, type BootstrapPayload, type AuthUser, type SignupPayload } from '@resqlink/shared/services/apiClient';
import { stripTrailingSlashes } from '@resqlink/shared/services/wsClient';

export type { AuthUser, SignupPayload, BootstrapPayload };

export function getApiBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (envUrl) {
    const clean = stripTrailingSlashes(envUrl);
    return clean.endsWith('/api') ? clean : `${clean}/api`;
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return `${window.location.origin}/api`;
  }
  return 'http://localhost:8000/api';
}

const TOKEN_STORAGE_KEY = 'resqlink_access_token';

export const authStorage = {
  getToken: () => window.localStorage.getItem(TOKEN_STORAGE_KEY),
  setToken: (token: string) => window.localStorage.setItem(TOKEN_STORAGE_KEY, token),
  hasToken: () => Boolean(window.localStorage.getItem(TOKEN_STORAGE_KEY)),
  clear: () => window.localStorage.removeItem(TOKEN_STORAGE_KEY),
};

export const api = createResqLinkApi({
  getBaseUrl: getApiBaseUrl,
  storage: authStorage,
});
