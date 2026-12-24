import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Ambulance, Building2, Phone, ShieldAlert, Volume2, XCircle } from 'lucide-react-native';
import type { EmergencyAlert, LanguageCode } from '@resqlink/shared/types';
import { MONO_FONT, RADIUS, SPACE, type ThemePalette } from '../theme/tokens';
import { speakGuidance } from '../services/nativeAudio';
import { openNativeEmergencyDialer } from '../services/nativeSmsFallback';

interface LiveTrackingCardProps {
  alert: EmergencyAlert;
  palette: ThemePalette;
  onCancel: (alertId: string) => void;
  t?: (key: string, fallback?: string) => string;
  language?: LanguageCode;
  isRtl?: boolean;
}

export const LiveTrackingCard: React.FC<LiveTrackingCardProps> = ({
  alert,
  palette,
  onCancel,
  t = (_key, fallback) => fallback ?? '',
  language = 'en',
  isRtl = false,
}) => {
  const waiting = alert.status === 'AWAITING_DISPATCH';
  const responder = waiting ? undefined : alert.assignedResponder;
  const hospital = alert.assignedHospital;
  const rowDir = isRtl ? 'row-reverse' : 'row';
  const textDirStyle = {
    textAlign: (isRtl ? 'right' : 'left') as 'right' | 'left',
    writingDirection: (isRtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
  };
  const speechText =
    alert.aiTriage?.speechSummary?.[language] ||
    alert.aiTriage?.speechSummary?.en ||
    alert.aiTriage?.firstAidInstructions?.join('. ');

  const polylineCoords = [
    ...(responder
      ? [{ latitude: responder.currentLocation.latitude, longitude: responder.currentLocation.longitude }]
      : []),
    { latitude: alert.location.latitude, longitude: alert.location.longitude },
    ...(hospital ? [{ latitude: hospital.latitude, longitude: hospital.longitude }] : []),
  ];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={[styles.headerRow, { flexDirection: rowDir }]}>
        <View style={[styles.titleRow, { flexDirection: rowDir }]}>
          <ShieldAlert size={18} strokeWidth={1.75} color={palette.accent} />
          <View style={styles.infoBody}>
            <Text style={[styles.title, textDirStyle, { color: palette.textPrimary }]}>
              {t('mobile.active_dispatch', 'Active dispatch')} · #{alert.shortCode}
            </Text>
            <Text style={[styles.subtitle, textDirStyle, { color: palette.textMuted }]}>
              {waiting ? t('sos.awaiting_dispatch', 'Awaiting hospital confirmation') : alert.status.replace(/_/g, ' ')}
            </Text>
          </View>
        </View>

        {!waiting && <View style={[styles.etaBox, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}>
          <Text style={[styles.etaLabel, { color: palette.accent }]}>{t('mobile.eta', 'ETA')}</Text>
          <Text style={[styles.etaValue, { color: palette.accent }]}>
            {alert.estimatedArrivalMinutes} {t('track.minutes', 'min')}
          </Text>
        </View>}
      </View>

      {Platform.OS !== 'web' ? (
        <View style={[styles.mapWrap, { borderColor: palette.border }]}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: alert.location.latitude,
              longitude: alert.location.longitude,
              latitudeDelta: 0.045,
              longitudeDelta: 0.045,
            }}
          >
            <Marker
              coordinate={{
                latitude: alert.location.latitude,
                longitude: alert.location.longitude,
              }}
              title="Your SOS location"
              description={alert.equityMetadata?.wardName}
              pinColor="#B91C1C"
            />
            {responder && (
              <Marker
                coordinate={{
                  latitude: responder.currentLocation.latitude,
                  longitude: responder.currentLocation.longitude,
                }}
                title={responder.vehicleNumber}
                description={responder.name}
                pinColor="#15803D"
              />
            )}
            {hospital && (
              <Marker
                coordinate={{
                  latitude: hospital.latitude,
                  longitude: hospital.longitude,
                }}
                title={hospital.name}
                description={`ICU beds: ${hospital.icuBedsAvailable}`}
                pinColor="#1D4ED8"
              />
            )}
            {polylineCoords.length >= 2 && (
              <Polyline
                coordinates={polylineCoords}
                strokeColor={palette.accent}
                strokeWidth={3}
              />
            )}
          </MapView>
        </View>
      ) : null}

      {responder && (
        <View style={[styles.infoRow, { flexDirection: rowDir, backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
          <Ambulance size={18} strokeWidth={1.75} color={palette.textSecondary} />
          <View style={styles.infoBody}>
            <Text style={[styles.infoTitle, textDirStyle, { color: palette.textPrimary }]}>
              {responder.vehicleNumber} · {responder.name}
            </Text>
            <Text style={[styles.infoMeta, textDirStyle, { color: palette.textMuted }]}>
              {t('mobile.driver', 'Driver')}: {responder.driverName}
            </Text>
          </View>
          <Pressable
            onPress={() => void openNativeEmergencyDialer(responder.contactNumber)}
            style={[styles.callChip, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surface }]}
          >
            <Phone size={14} strokeWidth={1.75} color={palette.textPrimary} />
            <Text style={[styles.callChipText, { color: palette.textPrimary }]}>
              {t('mobile.call_action', 'Call')}
            </Text>
          </Pressable>
        </View>
      )}

      {hospital && (
        <View style={[styles.infoRow, { flexDirection: rowDir, backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
          <Building2 size={18} strokeWidth={1.75} color={palette.textSecondary} />
          <View style={styles.infoBody}>
            <Text style={[styles.infoTitle, textDirStyle, { color: palette.textPrimary }]}>{hospital.name}</Text>
            <Text style={[styles.infoMeta, textDirStyle, { color: palette.textMuted }]}>
              {t('hospital.trauma_level', 'Trauma level')} {hospital.traumaLevel} · {hospital.icuBedsAvailable} {t('hospital.icu_beds', 'ICU beds')}
            </Text>
          </View>
        </View>
      )}

      {alert.aiTriage?.firstAidInstructions?.length > 0 && (
        <View style={[styles.firstAidBox, { borderColor: palette.border }]}>
          <View style={[styles.headerRow, { flexDirection: rowDir }]}>
            <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
              {t('mobile.immediate_first_aid', 'Immediate first-aid steps')}
            </Text>
            {Boolean(speechText) && (
              <Pressable
                onPress={() => speakGuidance(speechText, language)}
                style={[styles.callChip, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <Volume2 size={14} strokeWidth={1.75} color={palette.textPrimary} />
                <Text style={[styles.callChipText, { color: palette.textPrimary }]}>
                  {t('sim.voice_guidance', 'Voice')}
                </Text>
              </Pressable>
            )}
          </View>
          {alert.aiTriage.firstAidInstructions.slice(0, 4).map((step, idx) => (
            <Text key={idx} style={[styles.firstAidItem, textDirStyle, { color: palette.textSecondary }]}>
              {idx + 1}. {step}
            </Text>
          ))}
        </View>
      )}

      <Pressable
        onPress={() => onCancel(alert.id)}
        style={[styles.cancelBtn, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
      >
        <XCircle size={16} strokeWidth={1.75} color={palette.textSecondary} />
        <Text style={[styles.cancelText, { color: palette.textSecondary }]}>
          {t('mobile.cancel_sos_request', 'Cancel SOS request')}
        </Text>
      </Pressable>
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
    gap: SPACE[3],
  },
  titleRow: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[2],
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  etaBox: {
    borderWidth: 1,
    borderRadius: RADIUS.card,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
    alignItems: 'center',
  },
  etaLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  etaValue: {
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  mapWrap: {
    height: 200,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    borderWidth: 1,
  },
  map: {
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[3],
    padding: SPACE[3],
    borderRadius: RADIUS.card,
    borderWidth: 1,
  },
  infoBody: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  infoMeta: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  callChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
    borderRadius: RADIUS.control,
    borderWidth: 1,
  },
  callChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  firstAidBox: {
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
    gap: SPACE[2],
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  firstAidItem: {
    fontSize: 13,
    lineHeight: 19,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[2],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[3],
  },
  cancelText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
