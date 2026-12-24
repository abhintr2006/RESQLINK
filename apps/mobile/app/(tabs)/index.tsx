import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertOctagon,
  Brain,
  Car,
  HeartPulse,
  MessageSquareWarning,
  Phone,
  Signal,
  Stethoscope,
  UserCheck,
  Wifi,
  WifiOff,
  Wind,
} from 'lucide-react-native';
import { BENGALURU_PRESET_LOCATIONS } from '@resqlink/shared/data/bengaluruData';
import { formatEmergencyContact } from '@resqlink/shared/config/emergencyContact';
import type { EmergencyCategory } from '@resqlink/shared/types';
import { useResqLinkMobile } from '../../src/context/ResqLinkMobileContext';
import type { NativeLocationAcquisitionResult } from '../../src/services/nativeLocation';
import { LocationLockCard } from '../../src/components/LocationLockCard';
import { LiveTrackingCard } from '../../src/components/LiveTrackingMap';
import { getEmergencyNumber, openNativeEmergencyDialer } from '../../src/services/nativeSmsFallback';
import { RADIUS, SPACE } from '../../src/theme/tokens';

const CATEGORIES: {
  id: EmergencyCategory;
  key: string;
  fallback: string;
  unitTag: string;
  Icon: typeof HeartPulse;
}[] = [
  { id: 'CARDIAC', key: 'sos.cardiac', fallback: 'Cardiac arrest', unitTag: 'ALS unit', Icon: HeartPulse },
  { id: 'TRAUMA_ACCIDENT', key: 'sos.trauma', fallback: 'Road trauma', unitTag: 'Trauma L1', Icon: Car },
  { id: 'STROKE', key: 'sos.stroke', fallback: 'Stroke alert', unitTag: 'Neuro', Icon: Brain },
  { id: 'RESPIRATORY', key: 'sos.respiratory', fallback: 'Breathing distress', unitTag: 'O2 support', Icon: Wind },
  { id: 'ELDERLY_FALL', key: 'sos.elderly_fall', fallback: 'Elderly fall', unitTag: 'BLS unit', Icon: UserCheck },
  { id: 'GENERAL_MEDICAL', key: 'sos.general', fallback: 'General medical', unitTag: 'Triage', Icon: Stethoscope },
];

export default function CitizenSosScreen() {
  const {
    palette,
    language,
    isRtl,
    t,
    wsConnected,
    networkTier,
    currentLocation,
    locationLockState,
    isAcquiringLocation,
    selectedPreset,
    setSelectedPreset,
    activeAlert,
    isDispatching,
    lastDispatchNotice,
    refreshLocationLock,
    triggerSOS,
    isOnline,
    cancelSOS,
  } = useResqLinkMobile();

  const rowDir = isRtl ? 'row-reverse' : 'row';
  const textDirStyle = {
    textAlign: (isRtl ? 'right' : 'left') as 'right' | 'left',
    writingDirection: (isRtl ? 'rtl' : 'ltr') as 'rtl' | 'ltr',
  };

  const [selectedCategory, setSelectedCategory] = useState<EmergencyCategory>('GENERAL_MEDICAL');
  const [action, setAction] = useState<'sos' | 'sms' | null>(null);
  const [fix, setFix] = useState<NativeLocationAcquisitionResult | null>(null);
  const pending = useRef(false);
  const smsOnly = action === 'sms' || !isOnline || networkTier === '2G_SMS_FALLBACK';
  const category = CATEGORIES.find((item) => item.id === selectedCategory)!;

  const prepare = async (next: 'sos' | 'sms') => {
    if (isDispatching) return;
    pending.current = true;
    setAction(next);
    setFix(null);
    const result = await refreshLocationLock();
    if (pending.current && result) setFix(result);
  };

  const dismiss = () => {
    pending.current = false;
    setAction(null);
    setFix(null);
  };

  const confirm = () => {
    if (!fix || !pending.current) return;
    if (fix.coordinate.provider !== 'MANUAL_PRESET' && Date.now() - fix.coordinate.timestamp > 30000) {
      void prepare(action ?? 'sos');
      return;
    }
    dismiss();
    void triggerSOS(selectedCategory, fix, smsOnly);
  };

  const emergencyPhone = formatEmergencyContact(getEmergencyNumber());

  const renderNetworkBadge = () => {
    if (networkTier === '5G_HIGH_SPEED') {
      return (
        <View style={[styles.netRow, { flexDirection: rowDir }]}>
          <Wifi size={14} strokeWidth={1.75} color={palette.ready} />
          <Text style={[styles.netText, textDirStyle, { color: palette.ready }]}>
            {t('sos.broadband_5g', '5G broadband')}
          </Text>
        </View>
      );
    }
    if (networkTier === '3G_SPOTTY') {
      return (
        <View style={[styles.netRow, { flexDirection: rowDir }]}>
          <Signal size={14} strokeWidth={1.75} color={palette.amber} />
          <Text style={[styles.netText, textDirStyle, { color: palette.amber }]}>
            {t('sos.spotty_3g', '3G · weak signal')}
          </Text>
        </View>
      );
    }
    return (
      <View style={[styles.netRow, { flexDirection: rowDir }]}>
        <WifiOff size={14} strokeWidth={1.75} color={palette.accent} />
        <Text style={[styles.netText, textDirStyle, { color: palette.accent }]}>
          {t('sos.fallback_2g', '2G · SMS fallback')}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header bar */}
        <View style={[styles.topBar, { flexDirection: rowDir }]}>
          <View>
            <Text style={[styles.brandTitle, textDirStyle, { color: palette.textPrimary }]}>RESQLINK</Text>
            <Text style={[styles.brandSub, textDirStyle, { color: palette.textMuted }]}>
              {t('mobile.citizen_subtitle', 'Citizen Lifeline · 108 CAD')}
            </Text>
          </View>

          <View style={[styles.topStatusGroup, { flexDirection: rowDir }]}>
            {renderNetworkBadge()}
            <View style={[styles.wsPill, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surface }]}>
              <View
                style={[
                  styles.wsDot,
                  { backgroundColor: wsConnected ? palette.ready : palette.textMuted },
                ]}
              />
              <Text style={[styles.wsText, textDirStyle, { color: palette.textSecondary }]}>
                {wsConnected ? t('mobile.live', 'Live') : t('mobile.offline', 'Offline')}
              </Text>
            </View>
          </View>
        </View>

        {!activeAlert && (
          <>
            <LocationLockCard
              palette={palette}
              coordinate={currentLocation?.provider === 'MANUAL_PRESET' ? null : currentLocation}
              lockState={locationLockState}
              preset={selectedPreset}
              isAcquiring={isAcquiringLocation}
              onRefresh={() => void refreshLocationLock()}
              t={t}
              isRtl={isRtl}
            />

            <Text style={[styles.presetLabel, textDirStyle, { color: palette.textSecondary }]}>
              {t('sim.location', 'Location')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRow}>
              {BENGALURU_PRESET_LOCATIONS.map((preset) => {
                const active = preset.name === selectedPreset.name;
                return (
                  <Pressable
                    key={preset.name}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    onPress={() => setSelectedPreset(preset)}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: active ? palette.inkDark : palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        { color: active ? palette.surface : palette.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {preset.name.split(',')[0]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        )}

        {lastDispatchNotice && (
          <View style={[styles.noticeCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.noticeText, { color: palette.textPrimary }]}>{lastDispatchNotice}</Text>
          </View>
        )}

        {/* Active dispatch view OR SOS trigger workflow */}
        {activeAlert ? (
          <LiveTrackingCard
            alert={activeAlert}
            palette={palette}
            onCancel={(id) => void cancelSOS(id)}
            t={t}
            language={language}
            isRtl={isRtl}
          />
        ) : (
          <View style={[styles.sosPanel, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.sectionTitle, textDirStyle, { color: palette.textPrimary }]}>
              {t('sos.select_classification', 'Emergency type')}
            </Text>

            <View style={[styles.categoryGrid, { flexDirection: rowDir }]}>
              {CATEGORIES.map(({ id, key, fallback, unitTag, Icon }) => {
                const selected = selectedCategory === id;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => setSelectedCategory(id)}
                    style={[
                      styles.categoryCard,
                      {
                        backgroundColor: selected ? palette.accentSoft : palette.surfaceAlt,
                        borderColor: selected ? palette.accent : palette.border,
                      },
                    ]}
                  >
                    <View style={[styles.categoryHeader, { flexDirection: rowDir }]}>
                      <Icon
                        size={16}
                        strokeWidth={1.75}
                        color={selected ? palette.accent : palette.textSecondary}
                      />
                      <Text
                        style={[
                          styles.unitTag,
                          { color: selected ? palette.accent : palette.textMuted },
                        ]}
                      >
                        {unitTag}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.categoryLabel,
                        textDirStyle,
                        { color: selected ? palette.accent : palette.textPrimary },
                      ]}
                      numberOfLines={2}
                    >
                      {t(key, fallback)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.secondaryActions, { flexDirection: rowDir }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('mobile.call_action', 'Call') + ' ' + emergencyPhone}
                onPress={() => void openNativeEmergencyDialer()}
                style={[styles.actionBtn, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <Phone size={15} strokeWidth={1.75} color={palette.textPrimary} />
                <Text style={[styles.actionBtnText, textDirStyle, { color: palette.textPrimary }]}>
                  {t('mobile.call_action', 'Call')}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void prepare('sms')}
                disabled={isDispatching}
                style={[styles.actionBtn, { flexDirection: rowDir, borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <MessageSquareWarning size={15} strokeWidth={1.75} color={palette.textPrimary} />
                <Text style={[styles.actionBtnText, textDirStyle, { color: palette.textPrimary }]}>
                  {t('mobile.sms_fallback_btn', '2G SMS fallback')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      {!activeAlert && (
        <View style={[styles.actionBar, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <Pressable
            onPress={() => void prepare('sos')}
            disabled={isDispatching}
            style={({ pressed }) => [
              styles.sosButton,
              { backgroundColor: palette.accent, opacity: pressed || isDispatching ? 0.88 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('sos.trigger_button', 'Send emergency SOS')}
          >
            {isDispatching ? (
              <ActivityIndicator color={palette.accentText} />
            ) : (
              <>
                <AlertOctagon size={22} strokeWidth={1.75} color={palette.accentText} />
                <Text style={[styles.sosButtonText, { color: palette.accentText }]}>
                  {t('sos.trigger_button', 'Send emergency SOS')}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      )}

      <Modal
        visible={action !== null && !activeAlert}
        transparent
        animationType="fade"
        onRequestClose={dismiss}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView
            style={[styles.modalCard, { backgroundColor: palette.surface, borderColor: palette.border }]}
            contentContainerStyle={styles.modalContent}
          >
            <Text style={[styles.modalTitle, textDirStyle, { color: palette.textPrimary }]}>
              {t('mobile.confirm_dispatch_title', 'Confirm emergency dispatch')} · {t(category.key, category.fallback)}
            </Text>
            <Text accessibilityLiveRegion="polite" style={[styles.modalBody, textDirStyle, { color: palette.textPrimary }]}>
              {!fix ? t('mobile.verifying_gps', 'Verifying GPS') : fix.coordinate.provider === 'MANUAL_PRESET'
                ? `${selectedPreset.name} · ${fix.coordinate.latitude.toFixed(5)}, ${fix.coordinate.longitude.toFixed(5)}`
                : (fix.lockState.isLocked ? t('mobile.verified', 'Verified') : t('mobile.awaiting_second_fix', 'Awaiting 2nd fix')) +
                  ' · ' + fix.coordinate.latitude.toFixed(5) + ', ' + fix.coordinate.longitude.toFixed(5)}
            </Text>
            <Text style={[styles.modalBody, textDirStyle, { color: palette.textSecondary }]}>
              {t(
                'mobile.confirm_dispatch_body',
                'RESQLINK will verify your 2-sample GPS lock, transmit your emergency alert to 108 CAD, and open your emergency dialer.'
              )}{' '}
              ({emergencyPhone})
            </Text>

            <View style={[styles.modalActions, { flexDirection: rowDir }]}>
              <Pressable
                onPress={dismiss}
                style={[styles.modalCancelBtn, { borderColor: palette.border, backgroundColor: palette.surfaceAlt }]}
              >
                <Text style={[styles.modalCancelText, textDirStyle, { color: palette.textSecondary }]}>
                  {t('common.close', 'Close')}
                </Text>
              </Pressable>

              <Pressable
                onPress={confirm}
                disabled={!fix}
                style={[styles.modalConfirmBtn, { backgroundColor: palette.accent, opacity: fix ? 1 : 0.55 }]}
              >
                <Text style={[styles.modalConfirmText, textDirStyle, { color: palette.accentText }]}>
                  {smsOnly ? t('mobile.sms_fallback_btn', '2G SMS fallback') : t('mobile.dispatch_sos_now', 'Dispatch SOS now')}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    padding: SPACE[4],
    gap: SPACE[4],
    paddingBottom: SPACE[8],
  },
  actionBar: {
    paddingHorizontal: SPACE[4],
    paddingVertical: SPACE[3],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  presetLabel: { fontSize: 13, fontWeight: '500', marginBottom: -SPACE[2] },
  topBar: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACE[3],
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  brandSub: {
    fontSize: 12,
  },
  topStatusGroup: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[2],
  },
  netRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
  },
  netText: {
    fontSize: 12,
    fontWeight: '500',
  },
  wsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE[1],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[2],
    paddingVertical: SPACE[1],
  },
  wsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  wsText: {
    fontSize: 11,
    fontWeight: '500',
  },
  presetRow: {
    gap: SPACE[2],
  },
  presetChip: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE[3],
    paddingVertical: SPACE[2],
  },
  presetText: {
    fontSize: 12,
    fontWeight: '500',
  },
  noticeCard: {
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 18,
  },
  sosPanel: {
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    padding: SPACE[4],
    gap: SPACE[4],
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE[2],
  },
  categoryCard: {
    width: '48%',
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: RADIUS.card,
    padding: SPACE[3],
    gap: SPACE[2],
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unitTag: {
    fontSize: 11,
    fontWeight: '500',
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  sosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[3],
    borderRadius: RADIUS.card,
    paddingVertical: SPACE[5],
  },
  sosButtonText: {
    flexShrink: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: SPACE[2],
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE[2],
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[3],
  },
  actionBtnText: {
    flexShrink: 1,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '500',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACE[5],
  },
  modalCard: {
    width: '100%',
    borderWidth: 1,
    borderRadius: RADIUS.panel,
    flexGrow: 0,
    maxHeight: '95%',
  },
  modalContent: {
    padding: SPACE[5],
    gap: SPACE[4],
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  modalBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE[3],
  },
  modalCancelBtn: {
    minWidth: 88,
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[3],
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalConfirmBtn: {
    minWidth: 132,
    flex: 1,
    borderRadius: RADIUS.control,
    paddingVertical: SPACE[3],
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
