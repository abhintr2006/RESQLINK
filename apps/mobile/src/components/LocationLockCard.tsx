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
  t?: (key: string, fallback?: string) => string;
  isRtl?: boolean;
}

export const LocationLockCard: React.FC<LocationLockCardProps> = ({
  palette,
  coordinate,
  lockState,
  preset,
  isAcquiring,
  onRefresh,
  t = (_key, fallback) => fallback ?? '',
  isRtl = false,
}) => {
  const activeCoord = coordinate ?? preset;
  const manual = !coordinate || coordinate.provider === 'MANUAL_PRESET';
  const samples = lockState?.samples ?? [];
  const lastSample = samples[samples.length - 1];
  const isLocked = Boolean(!manual && !isAcquiring && lockState?.isLocked);
  const rowDir = isRtl ? 'row-reverse' : 'row';
  const textDirStyle = {
    textAlign: (isRtl ? 'right' : 'left') as 'right' | 'left',
    writingDirection: (isRtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
  };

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
      <View style={[styles.headerRow, { flexDirection: rowDir }]}>
        <View style={[styles.titleRow, { flexDirection: rowDir }]}>
          <MapPin size={16} strokeWidth={1.75} color={palette.textSecondary} />
          <Text style={[styles.title, textDirStyle, { color: palette.textPrimary }]}>
            {t('mobile.location_lock', 'Location lock')}
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              flexDirection: rowDir,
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
              textDirStyle,
              { color: isLocked ? palette.ready : palette.amber },
            ]}
          >
            {isAcquiring
              ? t('mobile.verifying_gps', 'Verifying GPS')
              : manual
                ? preset.isPeripheral
                  ? t('mobile.outer_ward', 'Outer ward')
                  : t('mobile.central_ward', 'Central ward')
                : isLocked
                  ? t('mobile.verified', 'Verified')
                  : t('mobile.awaiting_second_fix', 'Awaiting 2nd fix')}
          </Text>
        </View>
      </View>

      <Text style={[styles.wardText, textDirStyle, { color: palette.textSecondary }]} numberOfLines={1}>
        {manual ? preset.name : t('sim.location', 'Location')}
      </Text>

      <View
        style={[
          styles.telemetryRow,
          {
            flexDirection: rowDir,
            backgroundColor: palette.surfaceAlt,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={styles.telemetryCol}>
          <Text style={[styles.metaLabel, textDirStyle, { color: palette.textMuted }]}>
            {t('mobile.coordinates', 'Coordinates')}
          </Text>
          <Text style={[styles.monoValue, { color: palette.textPrimary }]}>
            {activeCoord.latitude.toFixed(5)}, {activeCoord.longitude.toFixed(5)}
          </Text>
        </View>

        <View style={[styles.telemetryColRight, isRtl && { alignItems: 'flex-start' }]}>
          <Text style={[styles.metaLabel, textDirStyle, { color: palette.textMuted }]}>
            {lastSample?.deltaFromPrevious !== undefined
              ? t('mobile.two_fix_delta', '2-fix delta')
              : t('mobile.accuracy', 'Accuracy')}
          </Text>
          <Text style={[styles.monoValue, { color: palette.textPrimary }]}>
            {lastSample?.deltaFromPrevious !== undefined
              ? `${lastSample.deltaFromPrevious} m`
              : !manual && coordinate.accuracy > 0
                ? Math.round(coordinate.accuracy) + ' m'
                : '—'}
          </Text>
        </View>
      </View>

      <View style={[styles.footerRow, { flexDirection: rowDir }]}>
        <Text style={[styles.samplesMeta, textDirStyle, { color: palette.textMuted }]}>
          {manual ? t('mobile.awaiting_second_fix', 'Awaiting 2nd fix') : `${samples.length} GPS`}
        </Text>
        <Pressable
          onPress={onRefresh}
          disabled={isAcquiring}
          style={({ pressed }) => [
            styles.refreshBtn,
            {
              flexDirection: rowDir,
              borderColor: palette.border,
              backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('mobile.reverify_gps', 'Re-verify GPS')}
        >
          <RefreshCw size={14} strokeWidth={1.75} color={palette.textSecondary} />
          <Text style={[styles.refreshText, textDirStyle, { color: palette.textSecondary }]}>
            {isAcquiring ? t('mobile.locking', 'Locking') : t('mobile.reverify_gps', 'Re-verify GPS')}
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
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[2],
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACE[2],
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
    gap: SPACE[3],
  },
  telemetryCol: {
    flexGrow: 1,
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
    flexWrap: 'wrap',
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
    flexWrap: 'wrap',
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
