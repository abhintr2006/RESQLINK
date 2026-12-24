import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { TokenStorage } from '@resqlink/shared/services/apiClient';

const TOKEN_KEY = 'resqlink_access_token';
const LANGUAGE_KEY = 'resqlink_language';
let memoryFallback: string | null = null;
let memoryLanguageFallback: string | null = null;

/**
 * Encrypted JWT token persistence backed by Android Keystore / iOS Keychain.
 */
export const secureAuthStorage: TokenStorage = {
  async getToken() {
    if (Platform.OS === 'web') {
      try {
        return window.localStorage.getItem(TOKEN_KEY);
      } catch {
        return memoryFallback;
      }
    }
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return memoryFallback;
    }
  },
  async setToken(token: string) {
    memoryFallback = token;
    if (Platform.OS === 'web') {
      try {
        window.localStorage.setItem(TOKEN_KEY, token);
      } catch {
        // Keep in-memory fallback when web storage is unavailable.
      }
      return;
    }
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async hasToken() {
    const token = await this.getToken();
    return Boolean(token);
  },
  async clear() {
    memoryFallback = null;
    if (Platform.OS === 'web') {
      try {
        window.localStorage.removeItem(TOKEN_KEY);
      } catch {
        // Ignore storage errors on clear.
      }
      return;
    }
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      // Ignore secure store errors if key is already absent.
    }
  },
};

/**
 * Persist the citizen's selected scheduled language across app restarts.
 */
export const languagePreferenceStorage = {
  async get(): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return window.localStorage.getItem(LANGUAGE_KEY);
      } catch {
        return memoryLanguageFallback;
      }
    }
    try {
      return await SecureStore.getItemAsync(LANGUAGE_KEY);
    } catch {
      return memoryLanguageFallback;
    }
  },
  async set(code: string): Promise<void> {
    memoryLanguageFallback = code;
    if (Platform.OS === 'web') {
      try {
        window.localStorage.setItem(LANGUAGE_KEY, code);
      } catch {
        // Keep in-memory fallback when web storage is unavailable.
      }
      return;
    }
    try {
      await SecureStore.setItemAsync(LANGUAGE_KEY, code);
    } catch {
      // Ignore secure store persistence failures gracefully.
    }
  },
};
