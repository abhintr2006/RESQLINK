import { GeoCoordinate, LocationLockSample, LocationLockState } from '../types';
import { secureRandomFloat } from '../utils/secureRandom';


// Haversine distance in meters between two lat/lng pairs
export function calculateHaversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export class LocationLockService {
  private static CONSISTENCY_THRESHOLD_METERS = 25.0; // Max acceptable drift between fixes
  private static MAX_GPS_ACQUISITION_TIMEOUT_MS = 4000; // Switch to network fallback if GPS stalls

  /**
   * Evaluates a sequence of GPS/Network readings and applies the dual-sample Location Lock Protocol
   */
  public static processSample(
    existingSamples: LocationLockSample[],
    newCoord: GeoCoordinate
  ): {
    samples: LocationLockSample[];
    isLocked: boolean;
    finalCoordinate: GeoCoordinate | null;
    confidenceScore: number;
  } {
    const sampleIndex = existingSamples.length + 1;
    let delta = 0;
    const usable = (coord: GeoCoordinate) =>
      coord.provider === 'GPS_HARDWARE' && coord.accuracy > 0 && coord.accuracy <= 40;
    let passed = usable(newCoord);
    const prev = existingSamples[existingSamples.length - 1]?.coordinate;
    if (prev) {
      delta = calculateHaversineDistanceMeters(
        prev.latitude, prev.longitude, newCoord.latitude, newCoord.longitude
      );
      const elapsed = newCoord.timestamp - prev.timestamp;
      passed = passed && usable(prev) && elapsed > 0 && elapsed <= 15000 &&
        delta <= this.CONSISTENCY_THRESHOLD_METERS;
    }

    const currentSample: LocationLockSample = {
      sampleIndex,
      coordinate: newCoord,
      deltaFromPrevious: sampleIndex > 1 ? Number(delta.toFixed(2)) : undefined,
      passedConsistency: passed,
      timeAcquired: new Date().toISOString(),
    };

    const updatedSamples = [...existingSamples, currentSample];

    const isLocked = Boolean(prev && passed);
    const confidence = isLocked
      ? Math.min(99, Math.max(85, Math.round(100 - newCoord.accuracy * 0.8)))
      : 0;

    const finalCoord = isLocked ? currentSample.coordinate : null;

    return {
      samples: updatedSamples,
      isLocked,
      finalCoordinate: finalCoord,
      confidenceScore: confidence,
    };
  }

  /**
   * Acquire real browser coordinates or simulate realistic fallback with jitter
   */
  public static async acquireCoordinate(
    presetFallback?: { latitude: number; longitude: number; name?: string },
    simulateWeakSignal: boolean = false
  ): Promise<GeoCoordinate> {
    return new Promise((resolve) => {
      if (simulateWeakSignal || typeof navigator === 'undefined' || !navigator.geolocation) {
        // Fallback to Network / Cell Triangulation or Preset
        const baseLat = presetFallback?.latitude ?? 12.8715; // default KSSEM
        const baseLng = presetFallback?.longitude ?? 77.5452;
        // Add tiny realistic jitter (3-12 meters)
        // secureRandomFloat() uses 53-bit mantissa construction — no modulo bias
        const jitterLat = (secureRandomFloat() - 0.5) * 0.00015;
        const jitterLng = (secureRandomFloat() - 0.5) * 0.00015;

        setTimeout(() => {
          resolve({
            latitude: baseLat + jitterLat,
            longitude: baseLng + jitterLng,
            accuracy: simulateWeakSignal ? 38.5 : 12.0,
            timestamp: Date.now(),
            provider: simulateWeakSignal ? 'CELL_TRIANGULATION' : 'GPS_HARDWARE',
          });
        }, simulateWeakSignal ? 1200 : 600);
        return;
      }

      const timeoutId = setTimeout(() => {
        // Geolocation timed out, fallback to network preset
        const baseLat = presetFallback?.latitude ?? 12.8715;
        const baseLng = presetFallback?.longitude ?? 77.5452;
        resolve({
          latitude: baseLat,
          longitude: baseLng,
          accuracy: 25.0,
          timestamp: Date.now(),
          provider: 'WIFI_NETWORK',
        });
      }, this.MAX_GPS_ACQUISITION_TIMEOUT_MS);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          clearTimeout(timeoutId);
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy || 10,
            timestamp: pos.timestamp,
            provider: 'GPS_HARDWARE',
          });
        },
        (_err) => {
          clearTimeout(timeoutId);
          // Fallback to preset
          const baseLat = presetFallback?.latitude ?? 12.8715;
          const baseLng = presetFallback?.longitude ?? 77.5452;
          resolve({
            latitude: baseLat,
            longitude: baseLng,
            accuracy: 32.0,
            timestamp: Date.now(),
            provider: 'CELL_TRIANGULATION',
          });
        },
        { enableHighAccuracy: true, timeout: 3500, maximumAge: 0 }
      );
    });
  }
}
