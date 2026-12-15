import * as Location from 'expo-location';
import { LocationLockService } from '@resqlink/shared/services/locationLockService';
import type { GeoCoordinate, LocationLockSample, LocationLockState, PresetLocation } from '@resqlink/shared/types';

export interface NativeLocationAcquisitionResult {
  permissionGranted: boolean;
  coordinate: GeoCoordinate;
  lockState: LocationLockState;
}

/**
 * Acquire two consistent GPS readings (<= 25m delta) using native device location,
 * falling back to preset coordinates if permission is denied or GPS times out.
 */
export async function acquireDualSampleLocationLock(
  presetFallback: PresetLocation
): Promise<NativeLocationAcquisitionResult> {
  const startedAt = Date.now();
  let permissionGranted = false;

  try {
    const existing = await Location.getForegroundPermissionsAsync();
    if (existing.status === 'granted') {
      permissionGranted = true;
    } else {
      const requested = await Location.requestForegroundPermissionsAsync();
      permissionGranted = requested.status === 'granted';
    }
  } catch {
    permissionGranted = false;
  }

  let samples: LocationLockSample[] = [];
  let isLocked = false;
  let finalCoordinate: GeoCoordinate | null = null;
  let confidenceScore = 0;
  let attemptCount = 0;

  for (let attempt = 0; permissionGranted && attempt < 3 && !isLocked; attempt += 1) {
    attemptCount++;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const position = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('GPS fix timeout')), 4000);
        }),
      ]);

      if (!position.timestamp || Math.abs(Date.now() - position.timestamp) > 15000) continue;
      const coord: GeoCoordinate = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? -1,
        timestamp: Math.round(position.timestamp),
        provider: 'GPS_HARDWARE',
      };

      const processed = LocationLockService.processSample(samples, coord);
      samples = processed.samples;
      isLocked = processed.isLocked;
      finalCoordinate = processed.finalCoordinate ?? coord;
      confidenceScore = processed.confidenceScore;

      if (!isLocked && attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    } catch {
      // A failed request contributes no sample. Keep any real fix we already have.
    } finally {
      clearTimeout(timer);
    }
  }

  const resolvedCoordinate = finalCoordinate ?? {
    latitude: presetFallback.latitude,
    longitude: presetFallback.longitude,
    accuracy: -1,
    timestamp: Date.now(),
    provider: 'MANUAL_PRESET',
  };

  return {
    permissionGranted,
    coordinate: resolvedCoordinate,
    lockState: {
      isLocked,
      samples,
      finalCoordinate: isLocked ? resolvedCoordinate : null,
      confidenceScore,
      lockDurationMs: Date.now() - startedAt,
      attemptCount,
    },
  };
}
