import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  ALL_LANGUAGE_CODES,
  BENGALURU_HOSPITALS,
  BENGALURU_PRESET_LOCATIONS,
  INITIAL_RESPONDERS,
} from '@resqlink/shared';
import { isRtlLanguage } from '@resqlink/shared/i18n/languages';
import { t as translateKey } from '@resqlink/shared/i18n/translations';
import { ResqLinkWebSocket, updateAlertHistory } from '@resqlink/shared/services/wsClient';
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
import { getMobileApiBaseUrl, getMobileWsUrl, mobileApi } from '../services/api';
import { languagePreferenceStorage, secureAuthStorage } from '../services/secureAuthStorage';
import { acquireDualSampleLocationLock, type NativeLocationAcquisitionResult } from '../services/nativeLocation';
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
  isRtl: boolean;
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
  refreshLocationLock: () => Promise<NativeLocationAcquisitionResult | null>;
  triggerSOS: (category: EmergencyCategory, fix: NativeLocationAcquisitionResult, smsOnly: boolean) => Promise<void>;
  cancelSOS: (alertId: string) => Promise<void>;
}

const ResqLinkMobileContext = createContext<ResqLinkMobileContextValue | undefined>(undefined);

const emptyProfile: PatientMedicalProfile = {
  name: '', abhaId: '', age: null, gender: null, bloodGroup: '',
  allergies: [], chronicConditions: [], currentMedications: [], emergencyContacts: [], organDonor: false,
};

export const ResqLinkMobileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  const [alertHistory, setAlertHistory] = useState<EmergencyAlert[]>([]);
  const activeAlert = alertHistory.find((item) => item.status !== 'CANCELLED' && item.status !== 'RESOLVED') ?? null;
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
  const [patientProfile, setPatientProfile] = useState<PatientMedicalProfile>(emptyProfile);

  const [isDispatching, setIsDispatching] = useState(false);
  const [lastDispatchNotice, setLastDispatchNotice] = useState<string | null>(null);

  const session = useRef(0);
  const locationRequest = useRef(0);
  const historyRevision = useRef(0);
  const wsRef = useRef<ResqLinkWebSocket | null>(null);
  const networkTier = manualNetworkTier ?? detectedTier;
  const palette = assistiveHighContrast ? HIGH_CONTRAST_PALETTE : LIGHT_PALETTE;

  const setLanguage = useCallback((next: LanguageCode) => {
    const resolved = ALL_LANGUAGE_CODES.includes(next) ? next : 'en';
    setLanguageState(resolved);
    void languagePreferenceStorage.set(resolved);
  }, []);

  const isRtl = isRtlLanguage(language);

  const t = useCallback(
    (key: string, fallback?: string) => translateKey(key, language, fallback),
    [language]
  );

  const hydrate = useCallback(async () => {
    const currentSession = session.current;
    const revision = historyRevision.current;
    try {
      const data = await mobileApi.bootstrap();
      if (currentSession !== session.current) return;
      if (revision === historyRevision.current) setAlertHistory(data.alertHistory);
      if (data.hospitals?.length) setHospitals(data.hospitals);
      if (data.responders?.length) setResponders(data.responders);
      setPatientProfile({
        ...emptyProfile, ...data.patientProfile,
        bloodGroup: data.patientProfile?.bloodGroup ?? '',
      });
    } catch {
      // Keep local Bengaluru seed data when offline or before backend starts.
    }
  }, []);

  const refreshLocationLock = useCallback(async () => {
    const request = ++locationRequest.current;
    setIsAcquiringLocation(true);
    try {
      const result = await acquireDualSampleLocationLock(selectedPreset);
      if (request !== locationRequest.current) return null;
      setCurrentLocation(result.coordinate);
      setLocationLockState(result.lockState);
      if (result.lockState.isLocked) {
        void triggerSuccessHaptic();
      }
      return result;
    } finally {
      if (request === locationRequest.current) setIsAcquiringLocation(false);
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

  // Auth & persisted language restore on launch
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const savedLang = await languagePreferenceStorage.get();
        if (active && savedLang && ALL_LANGUAGE_CODES.includes(savedLang as LanguageCode)) {
          setLanguageState(savedLang as LanguageCode);
        }
        const hasToken = await secureAuthStorage.hasToken();
        if (!hasToken) {
          // Warm up the hosted backend while the user completes sign-in.
          void fetch(`${getMobileApiBaseUrl()}/health`).catch(() => undefined);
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
      getToken: () => secureAuthStorage.getToken(),
      onStatusChange: (connected) => {
        setWsConnected(connected);
        if (connected) void hydrate();
      },
      onEvent: (frame) => {
        if (frame.event === 'hospital_updated') {
          const updated = frame.data;
          setHospitals((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
        } else if (frame.event === 'responder_updated') {
          const updated = frame.data.responder;
          setResponders((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
          setAlertHistory((prev) => prev.map((item) => item.assignedResponder?.id === updated.id
            ? { ...item, assignedResponder: updated } : item));
        } else {
          historyRevision.current++;
          setAlertHistory((prev) => updateAlertHistory(prev, frame));
          setLastDispatchNotice(null);
        }
      },
    });

    client.connect();
    wsRef.current = client;
    return () => {
      client.disconnect();
      wsRef.current = null;
    };
  }, [authUser, hydrate]);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await mobileApi.login(username, password);
      session.current++;
      setAuthUser(response.user);
      await hydrate();
      void refreshLocationLock();
    },
    [hydrate, refreshLocationLock]
  );

  const signup = useCallback(
    async (payload: Omit<SignupPayload, 'role'>) => {
      const response = await mobileApi.signup({ ...payload, role: 'patient' });
      session.current++;
      setAuthUser(response.user);
      await hydrate();
      void refreshLocationLock();
    },
    [hydrate, refreshLocationLock]
  );

  const logout = useCallback(async () => {
    stopSpeaking();
    session.current++;
    locationRequest.current++;
    wsRef.current?.disconnect();
    setAlertHistory([]);
    setPatientProfile(emptyProfile);
    setResponders(INITIAL_RESPONDERS);
    setManualNetworkTier(null);
    setCurrentLocation(null);
    setLocationLockState(null);
    setIsAcquiringLocation(false);
    setIsDispatching(false);
    setSelectedPreset(BENGALURU_PRESET_LOCATIONS[0]);
    setLastDispatchNotice(null);
    try {
      await mobileApi.logout();
    } catch {
      // The API client clears local credentials even if the network is unavailable.
    } finally {
      setAuthUser(null);
    }
  }, []);

  const updatePatientProfile = useCallback(async (patch: Partial<PatientMedicalProfile>) => {
    const currentSession = session.current;
    const updated = await mobileApi.updatePatientProfile(patch);
    if (currentSession === session.current) setPatientProfile(updated);
  }, []);

  const triggerSOS = useCallback(
    async (category: EmergencyCategory, fix: NativeLocationAcquisitionResult, smsOnly: boolean) => {
      if (isDispatching || activeAlert) return;
      const currentSession = session.current;
      setIsDispatching(true);
      setLastDispatchNotice(null);
      const sendSms = async () => {
        const sms = await launchNativeSmsFallback({
          alertId: 'SMS-' + Date.now().toString().slice(-4),
          coordinate: fix.coordinate,
          category,
          userName: patientProfile.name,
        });
        if (session.current !== currentSession) return;
        setLastDispatchNotice({
          sent: 'SMS sent. Dispatch is unconfirmed.',
          cancelled: 'SMS cancelled. No message was sent.',
          unknown: 'Check your messages to confirm whether the SMS was sent.',
          unavailable: 'SMS unavailable. Use the call button to request help.',
        }[sms.result]);
      };

      try {
        void triggerEmergencyHaptic();
        if (smsOnly || !isOnline || networkTier === '2G_SMS_FALLBACK') {
          await sendSms();
          return;
        }
        const { samples, isLocked } = fix.lockState;
        let alert: EmergencyAlert;
        try {
          alert = await mobileApi.triggerSos({
            category, networkTier, language, selectedPreset,
            currentLocation: fix.coordinate,
            previousLocation: isLocked ? samples[samples.length - 2]?.coordinate : undefined,
          });
        } catch {
          if (session.current === currentSession) await sendSms();
          return;
        }
        if (session.current !== currentSession) return;
        historyRevision.current++;
        setAlertHistory((prev) => updateAlertHistory(prev, { event: 'alert_created', data: alert }));
        if (voiceGuidanceEnabled) speakGuidance(translateKey('sos.awaiting_dispatch', language), language);
        void triggerSuccessHaptic();
        void openNativeEmergencyDialer();
      } finally {
        if (session.current === currentSession) setIsDispatching(false);
      }
    },
    [activeAlert, isDispatching, isOnline, language, networkTier, patientProfile.name, selectedPreset, voiceGuidanceEnabled]
  );

  const cancelSOS = useCallback(
    async (alertId: string) => {
      stopSpeaking();
      const currentSession = session.current;
      try {
        await mobileApi.cancelSos(alertId);
        if (session.current !== currentSession) return;
        historyRevision.current++;
        setAlertHistory((prev) => updateAlertHistory(prev, {
          event: 'alert_status_updated', data: { alertId, status: 'CANCELLED' },
        }));
        setLastDispatchNotice('SOS request cancelled.');
        await hydrate();
      } catch {
        if (session.current === currentSession) setLastDispatchNotice('Could not confirm cancellation. Please retry.');
      }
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
      isRtl,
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
      isRtl,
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
