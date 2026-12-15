import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MapPin, RefreshCw } from 'lucide-react-native';
import type { GeoCoordinate, LocationLockState, PresetLocation } from '@resqlink/shared/types';
import { MONO_FONT, RADIUS, SPACE, type ThemePalette } from '../theme/tokens';

interface LocationLockCardProps {
  palette: ThemePalette;
  coordinate: GeoCoordinate | null;
  lockState: LocationLockState | null;
  preset: PresetLocation;
  isAcquiring: boolean;
  onRefresh: () => void;
}

export const LocationLockCard: React.FC<LocationLockCardProps> = ({
  palette,
  coordinate,
  lockState,
  preset,
  isAcquiring,
  onRefresh,
}) => {
  const activeCoord = coordinate ?? {
    latitude: preset.latitude,
    longitude: preset.longitude,
    accuracy: 25,
    timestamp: Date.now(),
    provider: 'MANUAL_PRESET' as const,
  };

  const samples = lockState?.samples ?? [];
  const lastSample = samples[samples.length - 1];
  const isLocked = Boolean(lockState?.isLocked);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MapPin size={16} strokeWidth={1.75} color={palette.textSecondary} />
          <Text style={[styles.title, { color: palette.textPrimary }]}>Location lock</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isLocked ? palette.readySoft : palette.amberSoft,
              borderColor: palette.border,
            },
          ]}
        >
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isLocked ? palette.ready : palette.amber },
            ]}
          />
          <Text
            style={[
              styles.statusText,
              { color: isLocked ? palette.ready : palette.amber },
            ]}
          >
            {isAcquiring
              ? 'Verifying GPS'
              : isLocked
                ? `Verified · ${lockState?.confidenceScore ?? 94}%`
                : 'Awaiting 2nd fix'}
          </Text>
        </View>
      </View>

      <Text style={[styles.wardText, { color: palette.textSecondary }]} numberOfLines={1}>
        {preset.name} · {preset.isPeripheral ? 'Outer ward' : 'Central ward'}
      </Text>

      <View style={[styles.telemetryRow, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
        <View style={styles.telemetryCol}>
          <Text style={[styles.metaLabel, { color: palette.textMuted }]}>Coordinates</Text>
          <Text style={[styles.monoValue, { color: palette.textPrimary }]}>
            {activeCoord.latitude.toFixed(5)}, {activeCoord.longitude.toFixed(5)}
          </Text>
        </View>

        <View style={styles.telemetryColRight}>
          <Text style={[styles.metaLabel, { color: palette.textMuted }]}>
            {lastSample?.deltaFromPrevious !== undefined ? '2-fix delta' : 'Accuracy'}
          </Text>
          <Text style={[styles.monoValue, { color: palette.textPrimary }]}>
            {lastSample?.deltaFromPrevious !== undefined
              ? `${lastSample.deltaFromPrevious} m`
              : `${Math.round(activeCoord.accuracy)} m`}
          </Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <Text style={[styles.samplesMeta, { color: palette.textMuted }]}>
          {samples.length}/2 samples · Threshold ≤ 25 m
        </Text>
        <Pressable
          onPress={onRefresh}
          disabled={isAcquiring}
          style={({ pressed }) => [
            styles.refreshBtn,
            {
              borderColor: palette.border,
              backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Re-verify GPS coordinates"
        >
          <RefreshCw size={14} strokeWidth={1.75} color={palette.textSecondary} />
          <Text style={[styles.refreshText, { color: palette.textSecondary }]}>
            {isAcquiring ? 'Locking' : 'Re-verify GPS'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[4],
    gap: SPACE[3],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[2],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[2],
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[2],
    paddingHorizontal: SPACE[2],
    paddingVertical: SPACE[1],
    borderRadius: RADIUS.control,
    borderWidth: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  wardText: {
    fontSize: 13,
    fontWeight: '400',
  },
  telemetryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
    gap: SPACE[3],
  },
  telemetryCol: {
    flex: 1,
    gap: SPACE[1],
  },
  telemetryColRight: {
    alignItems: 'flex-end',
    gap: SPACE[1],
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  monoValue: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[2],
  },
  samplesMeta: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
