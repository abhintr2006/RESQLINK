import React, { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, Map as MapIcon, Navigation, Phone } from 'lucide-react-native';
import { calculateHaversineDistanceMeters } from '@resqlink/shared/services/locationLockService';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';
import { openNativeEmergencyDialer } from '../../src/services/nativeSmsFallback';
import { MONO_FONT, RADIUS, SPACE } from '../../src/theme/tokens';

export default function HospitalsScreen() {
  const { palette, hospitals, currentLocation, selectedPreset, t, isRtl } = useResqLinkMobile();
  const [showMap, setShowMap] = useState(false);

  const rowDir = isRtl ? 'row-reverse' : 'row';
  const textDirStyle = {
    textAlign: (isRtl ? 'right' : 'left') as 'right' | 'left',
    writingDirection: (isRtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
  };

  const origin = useMemo(
    () =>
      currentLocation ?? {
        latitude: selectedPreset.latitude,
        longitude: selectedPreset.longitude,
      },
    [currentLocation, selectedPreset]
  );

  const sortedHospitals = useMemo(() => {
    return [...hospitals]
      .map((h) => ({
        ...h,
        distanceKm:
          calculateHaversineDistanceMeters(
            origin.latitude,
            origin.longitude,
            h.latitude,
            h.longitude
          ) / 1000,
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [hospitals, origin]);

  const openDirections = (lat: number, lng: number, label: string) => {
    const encoded = encodeURIComponent(label);
    const url = Platform.select({
      ios: `maps:0,0?q=${encoded}@${lat},${lng}`,
      android: `geo:${lat},${lng}?q=${lat},${lng}(${encoded})`,
      default: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}`,
    });
    if (url) void Linking.openURL(url);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.headerRow, { flexDirection: rowDir }]}>
          <View>
            <Text style={[styles.pageTitle, textDirStyle, { color: palette.textPrimary }]}>
              {t('mobile.nearby_er_icu', 'Nearby ER & ICU')}
            </Text>
            <Text style={[styles.pageSub, textDirStyle, { color: palette.textMuted }]}>
              {t('mobile.sorted_by_distance', 'Sorted by distance from your location')}
            </Text>
          </View>

          {Platform.OS !== 'web' && (
            <Pressable
              onPress={() => setShowMap((v) => !v)}
              style={[styles.mapToggleBtn, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surface }]}
            >
              <MapIcon size={14} strokeWidth={1.75} color={palette.textSecondary} />
              <Text style={[styles.mapToggleText, { color: palette.textSecondary }]}>
                {showMap ? t('mobile.list_view', 'List') : t('mobile.map_view', 'Map')}
              </Text>
            </Pressable>
          )}
        </View>

        {showMap && Platform.OS !== 'web' && (
          <View style={[styles.mapWrap, { borderColor: palette.border }]}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: origin.latitude,
                longitude: origin.longitude,
                latitudeDelta: 0.09,
                longitudeDelta: 0.09,
              }}
            >
              <Marker
                coordinate={{ latitude: origin.latitude, longitude: origin.longitude }}
                title="Your location"
                pinColor="#B91C1C"
              />
              {sortedHospitals.map((h) => (
                <Marker
                  key={h.id}
                  coordinate={{ latitude: h.latitude, longitude: h.longitude }}
                  title={h.name}
                  description={`${h.icuBedsAvailable} ICU beds · ${h.distanceKm.toFixed(1)} km`}
                  pinColor="#1D4ED8"
                />
              ))}
            </MapView>
          </View>
        )}

        {sortedHospitals.map((hospital) => (
          <View
            key={hospital.id}
            style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <View style={[styles.cardTop, { flexDirection: rowDir }]}>
              <Building2 size={18} strokeWidth={1.75} color={palette.textSecondary} />
              <View style={styles.cardTitleWrap}>
                <Text style={[styles.hospitalName, textDirStyle, { color: palette.textPrimary }]}>
                  {hospital.name}
                </Text>
                <Text style={[styles.hospitalArea, textDirStyle, { color: palette.textMuted }]}>
                  {hospital.area} · {t('hospital.trauma_level', 'Trauma level')} {hospital.traumaLevel}
                </Text>
              </View>
              <Text style={[styles.distanceText, { color: palette.textPrimary }]}>
                {hospital.distanceKm.toFixed(1)} km
              </Text>
            </View>

            <View style={[styles.metricsRow, { flexDirection: rowDir }]}>
              <View style={[styles.metricPill, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                <Text style={[styles.metricText, { color: palette.textPrimary }]}>
                  {hospital.icuBedsAvailable} {t('hospital.icu_beds', 'ICU beds')}
                </Text>
              </View>
              <View
                style={[
                  styles.metricPill,
                  {
                    backgroundColor: hospital.oxygenAvailable ? palette.readySoft : palette.amberSoft,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.metricText,
                    { color: hospital.oxygenAvailable ? palette.ready : palette.amber },
                  ]}
                >
                  {hospital.oxygenAvailable ? t('mobile.oxygen_ready', 'Oxygen ready') : t('mobile.limited_o2', 'Limited O2')}
                </Text>
              </View>
            </View>

            <View style={[styles.actionRow, { flexDirection: rowDir }]}>
              <Pressable
                onPress={() => void openNativeEmergencyDialer(hospital.contactNumber)}
                style={[styles.actionBtn, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <Phone size={14} strokeWidth={1.75} color={palette.textPrimary} />
                <Text style={[styles.actionText, { color: palette.textPrimary }]}>
                  {t('mobile.call_er', 'Call ER')}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => openDirections(hospital.latitude, hospital.longitude, hospital.name)}
                style={[styles.actionBtn, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <Navigation size={14} strokeWidth={1.75} color={palette.textPrimary} />
                <Text style={[styles.actionText, { color: palette.textPrimary }]}>
                  {t('mobile.directions', 'Directions')}
                </Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: SPACE[4], gap: SPACE[3], paddingBottom: SPACE[8] },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACE[1],
  },
  pageTitle: { fontSize: 20, fontWeight: '600' },
  pageSub: { fontSize: 12, marginTop: 2 },
  mapToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  mapToggleText: { fontSize: 13, fontWeight: '500' },
  mapWrap: {
    height: 240,
    borderRadius: RADIUS.panel,
    overflow: 'hidden',
    borderWidth: 1,
  },
  map: { flex: 1 },
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[4],
    gap: SPACE[3],
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE[3] },
  cardTitleWrap: { flex: 1, gap: 2 },
  hospitalName: { fontSize: 15, fontWeight: '600' },
  hospitalArea: { fontSize: 12 },
  distanceText: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  metricsRow: { flexDirection: 'row', gap: SPACE[2] },
  metricPill: {
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[1],
  },
  metricText: { fontSize: 12, fontWeight: '500', fontVariant: ['tabular-nums'] },
  actionRow: { flexDirection: 'row', gap: SPACE[2] },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[2],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[2],
  },
  actionText: { fontSize: 13, fontWeight: '500' },
});
