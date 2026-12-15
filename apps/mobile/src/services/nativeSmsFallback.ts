import { Linking } from 'react-native';
import * as SMS from 'expo-sms';
import { TwilioSmsService } from '@resqlink/shared/services/twilioSmsService';
import {
  DEFAULT_EMERGENCY_CONTACT,
  DISPATCH_SMS_GATEWAY,
  getValidatedEmergencyContact,
} from '@resqlink/shared/config/emergencyContact';
import type { EmergencyCategory, GeoCoordinate } from '@resqlink/shared/types';

export interface SmsFallbackResult {
  launched: boolean;
  result: 'sent' | 'cancelled' | 'unknown' | 'unavailable';
  payload: string;
}

export interface DialerLaunchResult {
  ok: boolean;
  telUri?: string;
  reason?: 'invalid-number' | 'unavailable';
}

export function getEmergencyNumber(): string {
  return process.env.EXPO_PUBLIC_EMERGENCY_CONTACT_NUMBER?.trim() || DEFAULT_EMERGENCY_CONTACT;
}

/**
 * Open the device phone dialer with the validated emergency contact number.
 */
export async function openNativeEmergencyDialer(
  rawPhone: string = getEmergencyNumber()
): Promise<DialerLaunchResult> {
  const validated = getValidatedEmergencyContact(rawPhone);
  if (!validated) {
    return { ok: false, reason: 'invalid-number' };
  }
  const telUri = `tel:${validated}`;
  try {
    const supported = await Linking.canOpenURL(telUri);
    if (!supported) {
      return { ok: false, reason: 'unavailable' };
    }
    await Linking.openURL(telUri);
    return { ok: true, telUri };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}

/**
 * Encode the 160-character RESQLINK GSM SOS payload and open the native SMS composer.
 * Note: iOS always requires user tap-to-send inside the Messages sheet.
 */
export async function launchNativeSmsFallback(params: {
  alertId: string;
  coordinate: GeoCoordinate;
  category: EmergencyCategory;
  userName?: string;
}): Promise<SmsFallbackResult> {
  const payload = TwilioSmsService.encodeSmsPayload(
    params.alertId,
    params.coordinate,
    params.category,
    params.userName
  );

  try {
    const isAvailable = await SMS.isAvailableAsync();
    if (!isAvailable) {
      return { launched: false, result: 'unavailable', payload };
    }
    const { result } = await SMS.sendSMSAsync([DISPATCH_SMS_GATEWAY], payload);
    return { launched: true, result, payload };
  } catch {
    return { launched: false, result: 'unavailable', payload };
  }
}
