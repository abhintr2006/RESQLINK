import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  ALL_LANGUAGE_CODES,
  BENGALURU_HOSPITALS,
  BENGALURU_PRESET_LOCATIONS,
  INITIAL_PATIENT_PROFILE,
  INITIAL_RESPONDERS,
} from '@resqlink/shared';
import { t as translateKey } from '@resqlink/shared/i18n/translations';
import { ResqLinkWebSocket } from '@resqlink/shared/services/wsClient';
import type { AuthUser, SignupPayload } from '@resqlink/shared/services/apiClient';
import type {
  EmergencyAlert,
  EmergencyCategory,
  GeoCoordinate,
  Hospital,
  LanguageCode,
  LocationLockState,
  NetworkTier,
  PatientMedicalProfile,
  PresetLocation,
  Responder,
} from '@resqlink/shared/types';
import { getMobileWsUrl, mobileApi } from '../services/api';
import { secureAuthStorage } from '../services/secureAuthStorage';
import { acquireDualSampleLocationLock } from '../services/nativeLocation';
import { launchNativeSmsFallback, openNativeEmergencyDialer } from '../services/nativeSmsFallback';
import { speakGuidance, stopSpeaking, triggerEmergencyHaptic, triggerSuccessHaptic } from '../services/nativeAudio';
import { HIGH_CONTRAST_PALETTE, LIGHT_PALETTE, type ThemePalette } from '../theme/tokens';

interface ResqLinkMobileContextValue {
  authUser: AuthUser | null;
  authLoading: boolean;
  isAuthenticated: boolean;
  wsConnected: boolean;
  palette: ThemePalette;

  login: (username: string, password: string) => Promise<void>;
  signup: (payload: Omit<SignupPayload, 'role'>) => Promise<void>;
  logout: () => Promise<void>;
  refreshBootstrap: () => Promise<void>;

  activeAlert: EmergencyAlert | null;
  alertHistory: EmergencyAlert[];
  currentLocation: GeoCoordinate | null;
  locationLockState: LocationLockState | null;
  isAcquiringLocation: boolean;
  selectedPreset: PresetLocation;
  setSelectedPreset: (preset: PresetLocation) => void;

  networkTier: NetworkTier;
  setManualNetworkTier: (tier: NetworkTier | null) => void;
  isOnline: boolean;

  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;

  assistiveHighContrast: boolean;
  toggleHighContrast: () => void;
  voiceGuidanceEnabled: boolean;
  toggleVoiceGuidance: () => void;

  hospitals: Hospital[];
  responders: Responder[];
  patientProfile: PatientMedicalProfile;
  updatePatientProfile: (patch: Partial<PatientMedicalProfile>) => Promise<void>;

  isDispatching: boolean;
  lastDispatchNotice: string | null;
  refreshLocationLock: () => Promise<LocationLockState | null>;
  triggerSOS: (category: EmergencyCategory) => Promise<void>;
  triggerSmsFallbackNow: (category: EmergencyCategory) => Promise<void>;
  cancelSOS: (alertId: string) => Promise<void>;
}

const ResqLinkMobileContext = createContext<ResqLinkMobileContextValue | undefined>(undefined);

function buildAnnouncement(category: EmergencyCategory, locationName: string, language: LanguageCode): string {
  const categoryName = category.replace(/_/g, ' ').toLowerCase();
  if (language === 'kn') {
    return `ರೆಸ್ಕ್‌ಲಿಂಕ್ ತುರ್ತು ರವಾನೆ ಎಚ್ಚರಿಕೆ. ${locationName} ನಲ್ಲಿ ತುರ್ತು ವೈದ್ಯಕೀಯ ನೆರವು ಕೋರಲಾಗಿದೆ. ಆಂಬ್ಯುಲೆನ್ಸ್ ರವಾನೆಯಾಗುತ್ತಿದೆ, ದಯವಿಟ್ಟು ಶಾಂತರಾಗಿರಿ.`;
  }
  if (language === 'hi') {
    return `रेस्कलिंक आपातकालीन सूचना। ${locationName} में चिकित्सा सहायता भेजी जा रही है। कृपया शांत रहें।`;
  }
  return `RESQLINK emergency alert active for ${categoryName} near ${locationName}. Sending verified coordinates to dispatch now.`;
}

export const ResqLinkMobileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  const [activeAlert, setActiveAlert] = useState<EmergencyAlert | null>(null);
  const [alertHistory, setAlertHistory] = useState<EmergencyAlert[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<PresetLocation>(BENGALURU_PRESET_LOCATIONS[0]);
  const [currentLocation, setCurrentLocation] = useState<GeoCoordinate | null>(null);
  const [locationLockState, setLocationLockState] = useState<LocationLockState | null>(null);
  const [isAcquiringLocation, setIsAcquiringLocation] = useState(false);

  const [isOnline, setIsOnline] = useState(true);
  const [detectedTier, setDetectedTier] = useState<NetworkTier>('5G_HIGH_SPEED');
  const [manualNetworkTier, setManualNetworkTier] = useState<NetworkTier | null>(null);

  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [assistiveHighContrast, setAssistiveHighContrast] = useState(false);
  const [voiceGuidanceEnabled, setVoiceGuidanceEnabled] = useState(true);

  const [hospitals, setHospitals] = useState<Hospital[]>(BENGALURU_HOSPITALS);
  const [responders, setResponders] = useState<Responder[]>(INITIAL_RESPONDERS);
  const [patientProfile, setPatientProfile] = useState<PatientMedicalProfile>(INITIAL_PATIENT_PROFILE);

  const [isDispatching, setIsDispatching] = useState(false);
  const [lastDispatchNotice, setLastDispatchNotice] = useState<string | null>(null);

  const wsRef = useRef<ResqLinkWebSocket | null>(null);
  const networkTier = manualNetworkTier ?? detectedTier;
  const palette = assistiveHighContrast ? HIGH_CONTRAST_PALETTE : LIGHT_PALETTE;

  const setLanguage = useCallback((next: LanguageCode) => {
    setLanguageState(ALL_LANGUAGE_CODES.includes(next) ? next : 'en');
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => translateKey(key, language, fallback),
    [language]
  );

  const hydrate = useCallback(async () => {
    try {
      const data = await mobileApi.bootstrap();
      setActiveAlert(data.activeAlert);
      setAlertHistory(data.alertHistory);
      if (data.currentLocation) setCurrentLocation(data.currentLocation);
      if (data.selectedPreset) setSelectedPreset(data.selectedPreset);
      if (data.hospitals?.length) setHospitals(data.hospitals);
      if (data.responders?.length) setResponders(data.responders);
      if (data.patientProfile) setPatientProfile(data.patientProfile);
    } catch {
      // Keep local Bengaluru seed data when offline or before backend starts.
    }
  }, []);

  const refreshLocationLock = useCallback(async (): Promise<LocationLockState | null> => {
    setIsAcquiringLocation(true);
    try {
      const result = await acquireDualSampleLocationLock(selectedPreset);
      setCurrentLocation(result.coordinate);
      setLocationLockState(result.lockState);
      if (result.lockState.isLocked) {
        void triggerSuccessHaptic();
      }
      return result.lockState;
    } finally {
      setIsAcquiringLocation(false);
    }
  }, [selectedPreset]);

  // Network telemetry listener
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(connected);
      if (!connected) {
        setDetectedTier('2G_SMS_FALLBACK');
        return;
      }
      if (state.type === 'cellular') {
        const gen = state.details?.cellularGeneration;
        if (gen === '2g') setDetectedTier('2G_SMS_FALLBACK');
        else if (gen === '3g') setDetectedTier('3G_SPOTTY');
        else setDetectedTier('5G_HIGH_SPEED');
      } else {
        setDetectedTier('5G_HIGH_SPEED');
      }
    });
    return () => unsubscribe();
  }, []);

  // Auth restore on launch
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const hasToken = await secureAuthStorage.hasToken();
        if (!hasToken) {
          if (active) setAuthLoading(false);
          return;
        }
        const user = await mobileApi.me();
        if (active) {
          setAuthUser(user);
          await hydrate();
        }
      } catch {
        await secureAuthStorage.clear();
        if (active) setAuthUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [hydrate]);

  // WebSocket real-time synchronization when authenticated
  useEffect(() => {
    if (!authUser) {
      wsRef.current?.disconnect();
      wsRef.current = null;
      return;
    }

    const client = new ResqLinkWebSocket({
      wsUrl: getMobileWsUrl(),
      onStatusChange: setWsConnected,
      onEvent: (frame) => {
        if (frame.event === 'alert_created') {
          const incoming = frame.data.alert;
          setAlertHistory((prev) => [incoming, ...prev.filter((a) => a.id !== incoming.id)]);
          setActiveAlert((prev) => (prev?.id === incoming.id ? incoming : prev));
        } else if (frame.event === 'alert_status_updated') {
          const { alertId, status } = frame.data;
          setActiveAlert((prev) => {
            if (!prev || prev.id !== alertId) return prev;
            if (status === 'CANCELLED' || status === 'RESOLVED') return null;
            return { ...prev, status };
          });
          setAlertHistory((prev) =>
            prev.map((item) => (item.id === alertId ? { ...item, status } : item))
          );
        } else if (frame.event === 'responder_updated') {
          const updated = frame.data.responder;
          setResponders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
          setActiveAlert((prev) =>
            prev?.assignedResponder?.id === updated.id
              ? { ...prev, assignedResponder: updated }
              : prev
          );
        } else if (frame.event === 'hospital_updated') {
          const updated = frame.data.hospital;
          setHospitals((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
        }
      },
    });

    client.connect();
    wsRef.current = client;
    return () => {
      client.disconnect();
      wsRef.current = null;
    };
  }, [authUser]);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await mobileApi.login(username, password);
      setAuthUser(response.user);
      await hydrate();
      void refreshLocationLock();
    },
    [hydrate, refreshLocationLock]
  );

  const signup = useCallback(
    async (payload: Omit<SignupPayload, 'role'>) => {
      const response = await mobileApi.signup({ ...payload, role: 'patient' });
      setAuthUser(response.user);
      await hydrate();
      void refreshLocationLock();
    },
    [hydrate, refreshLocationLock]
  );

  const logout = useCallback(async () => {
    stopSpeaking();
    await mobileApi.logout();
    setAuthUser(null);
    setActiveAlert(null);
    setLastDispatchNotice(null);
  }, []);

  const updatePatientProfile = useCallback(async (patch: Partial<PatientMedicalProfile>) => {
    setPatientProfile((prev) => ({ ...prev, ...patch }));
    const updated = await mobileApi.updatePatientProfile(patch);
    setPatientProfile(updated);
  }, []);

  const triggerSmsFallbackNow = useCallback(
    async (category: EmergencyCategory) => {
      const coord = currentLocation ?? {
        latitude: selectedPreset.latitude,
        longitude: selectedPreset.longitude,
        accuracy: 25,
        timestamp: Date.now(),
        provider: 'MANUAL_PRESET',
      };
      const sms = await launchNativeSmsFallback({
        alertId: activeAlert?.shortCode || `M-${Date.now().toString().slice(-4)}`,
        coordinate: coord,
        category,
        userName: patientProfile.name,
      });
      setLastDispatchNotice(
        sms.launched
          ? 'GSM SMS composer opened with compressed RESQ emergency payload.'
          : `SMS unavailable on this device. Payload ready: ${sms.payload}`
      );
    },
    [activeAlert?.shortCode, currentLocation, patientProfile.name, selectedPreset]
  );

  const triggerSOS = useCallback(
    async (category: EmergencyCategory) => {
      if (isDispatching) return;
      setIsDispatching(true);
      setLastDispatchNotice(null);

      try {
        await triggerEmergencyHaptic();
        if (voiceGuidanceEnabled) {
          speakGuidance(buildAnnouncement(category, selectedPreset.name, language), language);
        }

        const lockResult = await acquireDualSampleLocationLock(selectedPreset);
        setCurrentLocation(lockResult.coordinate);
        setLocationLockState(lockResult.lockState);

        // Open emergency dialer if supported on the device
        void openNativeEmergencyDialer();

        if (!isOnline || networkTier === '2G_SMS_FALLBACK') {
          const sms = await launchNativeSmsFallback({
            alertId: `SMS-${Date.now().toString().slice(-4)}`,
            coordinate: lockResult.coordinate,
            category,
            userName: patientProfile.name,
          });
          setLastDispatchNotice(
            sms.launched
              ? 'Low-connectivity fallback: GSM SMS composer opened.'
              : `Offline fallback payload generated: ${sms.payload}`
          );
        }

        try {
          const alert = await mobileApi.triggerSos({
            category,
            networkTier,
            language,
            selectedPreset,
            currentLocation: lockResult.coordinate,
          });
          setActiveAlert(alert);
          setAlertHistory((prev) => [alert, ...prev.filter((item) => item.id !== alert.id)]);
          setLastDispatchNotice(
            alert.assignedResponder
              ? `Unit ${alert.assignedResponder.vehicleNumber} assigned. ETA ${alert.estimatedArrivalMinutes} min.`
              : 'SOS dispatched to 108 Command Center.'
          );
          void triggerSuccessHaptic();
        } catch {
          if (isOnline && networkTier !== '2G_SMS_FALLBACK') {
            const sms = await launchNativeSmsFallback({
              alertId: `OFF-${Date.now().toString().slice(-4)}`,
              coordinate: lockResult.coordinate,
              category,
              userName: patientProfile.name,
            });
            setLastDispatchNotice(
              sms.launched
                ? 'Backend unreachable; opened GSM SMS emergency fallback.'
                : 'Backend unreachable. Use the Call 108 button directly.'
            );
          }
        }
      } finally {
        setIsDispatching(false);
      }
    },
    [
      isDispatching,
      isOnline,
      language,
      networkTier,
      patientProfile.name,
      selectedPreset,
      voiceGuidanceEnabled,
    ]
  );

  const cancelSOS = useCallback(
    async (alertId: string) => {
      stopSpeaking();
      await mobileApi.cancelSos(alertId);
      setActiveAlert(null);
      setLastDispatchNotice('SOS request cancelled.');
      await hydrate();
    },
    [hydrate]
  );

  const value = useMemo<ResqLinkMobileContextValue>(
    () => ({
      authUser,
      authLoading,
      isAuthenticated: Boolean(authUser),
      wsConnected,
      palette,
      login,
      signup,
      logout,
      refreshBootstrap: hydrate,
      activeAlert,
      alertHistory,
      currentLocation,
      locationLockState,
      isAcquiringLocation,
      selectedPreset,
      setSelectedPreset,
      networkTier,
      setManualNetworkTier,
      isOnline,
      language,
      setLanguage,
      t,
      assistiveHighContrast,
      toggleHighContrast: () => setAssistiveHighContrast((prev) => !prev),
      voiceGuidanceEnabled,
      toggleVoiceGuidance: () => setVoiceGuidanceEnabled((prev) => !prev),
      hospitals,
      responders,
      patientProfile,
      updatePatientProfile,
      isDispatching,
      lastDispatchNotice,
      refreshLocationLock,
      triggerSOS,
      triggerSmsFallbackNow,
      cancelSOS,
    }),
    [
      activeAlert,
      alertHistory,
      assistiveHighContrast,
      authLoading,
      authUser,
      cancelSOS,
      currentLocation,
      hospitals,
      hydrate,
      isAcquiringLocation,
      isDispatching,
      isOnline,
      language,
      lastDispatchNotice,
      locationLockState,
      login,
      logout,
      networkTier,
      palette,
      patientProfile,
      refreshLocationLock,
      responders,
      selectedPreset,
      setLanguage,
      signup,
      t,
      triggerSOS,
      triggerSmsFallbackNow,
      updatePatientProfile,
      voiceGuidanceEnabled,
      wsConnected,
    ]
  );

  return <ResqLinkMobileContext.Provider value={value}>{children}</ResqLinkMobileContext.Provider>;
};

export function useResqLinkMobile(): ResqLinkMobileContextValue {
  const ctx = useContext(ResqLinkMobileContext);
  if (!ctx) {
    throw new Error('useResqLinkMobile must be used within ResqLinkMobileProvider');
  }
  return ctx;
}
