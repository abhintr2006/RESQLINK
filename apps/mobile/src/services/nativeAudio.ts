import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { LANGUAGE_MAP } from '@resqlink/shared/i18n/languages';
import type { LanguageCode } from '@resqlink/shared/types';

export async function triggerEmergencyHaptic(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {
    // Haptics may be unavailable on emulators or unsupported hardware.
  }
}

export async function triggerSuccessHaptic(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore haptic failures gracefully.
  }
}

export function speakGuidance(text: string, language: LanguageCode): void {
  try {
    const langInfo = LANGUAGE_MAP[language];
    const bcp47 = langInfo?.ttsCode || langInfo?.bcp47 || 'en-IN';
    Speech.stop();
    Speech.speak(text, {
      language: bcp47,
      rate: 0.95,
      pitch: 1.0,
    });
  } catch {
    // Speech engine may be unavailable in headless environments.
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // Ignore stop errors.
  }
}
