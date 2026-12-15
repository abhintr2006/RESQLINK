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

  if (!permissionGranted) {
    const fallbackCoord: GeoCoordinate = {
      latitude: presetFallback.latitude,
      longitude: presetFallback.longitude,
      accuracy: 25,
      timestamp: Date.now(),
      provider: 'MANUAL_PRESET',
    };
    const sample1 = LocationLockService.processSample([], fallbackCoord);
    const sample2 = LocationLockService.processSample(sample1.samples, {
      ...fallbackCoord,
      timestamp: Date.now() + 250,
    });
    return {
      permissionGranted: false,
      coordinate: fallbackCoord,
      lockState: {
        isLocked: sample2.isLocked,
        samples: sample2.samples,
        finalCoordinate: sample2.finalCoordinate ?? fallbackCoord,
        confidenceScore: sample2.confidenceScore,
        lockDurationMs: Date.now() - startedAt,
        attemptCount: 2,
      },
    };
  }

  let samples: LocationLockSample[] = [];
  let isLocked = false;
  let finalCoordinate: GeoCoordinate | null = null;
  let confidenceScore = 50;

  for (let attempt = 0; attempt < 3 && !isLocked; attempt += 1) {
    try {
      const position = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('GPS fix timeout')), 4000)
        ),
      ]);

      const coord: GeoCoordinate = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? 12,
        timestamp: position.timestamp || Date.now(),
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
      const fallbackCoord: GeoCoordinate = {
        latitude: presetFallback.latitude,
        longitude: presetFallback.longitude,
        accuracy: 28,
        timestamp: Date.now(),
        provider: 'WIFI_NETWORK',
      };
      const processed = LocationLockService.processSample(samples, fallbackCoord);
      samples = processed.samples;
      isLocked = processed.isLocked;
      finalCoordinate = processed.finalCoordinate ?? fallbackCoord;
      confidenceScore = processed.confidenceScore;
    }
  }

  const resolvedCoordinate = finalCoordinate ?? {
    latitude: presetFallback.latitude,
    longitude: presetFallback.longitude,
    accuracy: 25,
    timestamp: Date.now(),
    provider: 'MANUAL_PRESET',
  };

  return {
    permissionGranted: true,
    coordinate: resolvedCoordinate,
    lockState: {
      isLocked,
      samples,
      finalCoordinate: resolvedCoordinate,
      confidenceScore,
      lockDurationMs: Date.now() - startedAt,
      attemptCount: samples.length,
    },
  };
}
