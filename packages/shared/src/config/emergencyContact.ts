export const DEFAULT_EMERGENCY_CONTACT = '+91 7013753816';
export const DISPATCH_SMS_GATEWAY = '+91 80 108 0000';

/**
 * Return a canonical E.164 phone number after stripping formatting characters.
 */
export function getValidatedEmergencyContact(value: string = DEFAULT_EMERGENCY_CONTACT): string | null {
  const normalized = value.replace(/[\s().-]/g, '');
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) return null;
  return normalized;
}

/**
 * Return a trimmed emergency contact string for display.
 */
export function formatEmergencyContact(value: string = DEFAULT_EMERGENCY_CONTACT): string {
  return value.trim() || DEFAULT_EMERGENCY_CONTACT;
}
