import React from 'react';
import { LocationLockState, GeoCoordinate } from '../../types';
import {
  CheckCircle2,
  Crosshair,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

interface LocationLockIndicatorProps {
  lockState: LocationLockState;
  location: GeoCoordinate;
  language: string;
}

export const LocationLockIndicator: React.FC<LocationLockIndicatorProps> = ({
  lockState,
  location,
}) => {
  const { isLocked, samples, confidenceScore } = lockState;
  if (!isLocked || location.provider === 'MANUAL_PRESET') {
    return (
      <div className="panel p-4 text-xs">
        <strong>{location.provider === 'MANUAL_PRESET' ? 'Manual location' : 'Unverified device location'}</strong>
        <p className="mt-1 text-muted-foreground">
          {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)} · GPS verification unavailable
        </p>
      </div>
    );
  }

  return (
    <div className="tactical-glass rounded-xl p-4 text-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-ready-soft border border-border text-ready">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <strong>Location verified</strong>
            <p className="text-muted-foreground text-xs mt-1">
              GPS accuracy ±{Math.round(location.accuracy)} m
            </p>
          </div>
        </div>

        {/* Confidence Gauge */}
        <div className="text-end">
          <div className="text-base font-semibold text-ready">{confidenceScore}%</div>
          <div className="text-xs text-muted-foreground">Lock confidence</div>
        </div>
      </div>

      {/* Dual Sample Consistency Pills */}
      <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-border">
        <div
          className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
            samples.length >= 1
              ? 'bg-ready-soft border-border text-ready'
              : 'bg-muted border-border text-muted-foreground'
          }`}
        >
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4" />
            <span className="text-xs">Sample 1: initial fix</span>
          </div>
          {samples.length >= 1 ? (
            <CheckCircle2 className="w-4 h-4 text-ready" />
          ) : (
            <span className="text-xs text-muted-foreground">Acquiring...</span>
          )}
        </div>

        <div
          className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
            samples.length >= 2
              ? 'bg-ready-soft border-border text-ready'
              : 'bg-muted border-border text-muted-foreground'
          }`}
        >
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4" />
            <span className="text-xs">Second reading · difference ≤25 m</span>
          </div>
          {samples.length >= 2 ? (
            <CheckCircle2 className="w-4 h-4 text-ready" />
          ) : (
            <AlertCircle className="w-4 h-4 text-attention" />
          )}
        </div>
      </div>

      {/* Coordinates & Provider Badge */}
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground bg-muted px-3 py-1 rounded-lg border border-border">
        <span>
          LAT: {location.latitude.toFixed(5)} &bull; LNG: {location.longitude.toFixed(5)} &bull; ACC: ±{Math.round(location.accuracy)}m
        </span>
        <span className="text-muted-foreground font-semibold">
          GNSS: {location.provider.replace('_', ' ')}
        </span>
      </div>
    </div>
  );
};
