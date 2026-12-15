import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  EmergencyAlert,
  EmergencyCategory,
  GeoCoordinate,
  NetworkTier,
  LanguageCode,
  Responder,
  Hospital,
  AuditLogEntry,
  EEGMetrics,
  LocationLockState,
  AlertStatus,
  UserRole,
  PatientMedicalProfile,
  HospitalEmergencyStatus,
  HospitalAdmissionRecord,
  PresetLocation,
  ThemeMode,
} from '../types';
import {
  BENGALURU_HOSPITALS,
  INITIAL_RESPONDERS,
  BENGALURU_PRESET_LOCATIONS,
  INITIAL_EEG_DATA,
  INITIAL_PATIENT_PROFILE,
  INITIAL_ADMISSION_RECORDS,
} from '../data/bengaluruData';
import { LocationLockService } from '../services/locationLockService';
import { AIDispatchEngine } from '../services/aiDispatchEngine';
import { TwilioSmsService } from '../services/twilioSmsService';
import { AuditLogger } from '../services/auditLogger';
import { audioService } from '../services/audioService';
import { secureRandomInt, secureRandomFloat } from '../utils/secureRandom';

import { buildWsUrlFromApiBase, ResqLinkWebSocket, updateAlertHistory } from '@resqlink/shared/services/wsClient';
import { api, authStorage, AuthUser, getApiBaseUrl, SignupPayload } from '../services/api';
import { ALL_LANGUAGE_CODES, LANGUAGE_MAP } from '../i18n/languages';

interface ResqLinkContextType {
  authUser: AuthUser | null;
  authLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => Promise<void>;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  adminViewTab: 'admin' | 'hospital' | 'patient';
  setAdminViewTab: (tab: 'admin' | 'hospital' | 'patient') => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (id: string) => void;
  activeAppTab: 'dashboard' | 'homepage';
  setActiveAppTab: (tab: 'dashboard' | 'homepage') => void;
  isGatewayActive: boolean;
  exitToGateway: () => void;
  gatewayTab: 'credentials' | 'signup';
  setGatewayTab: (tab: 'credentials' | 'signup') => void;
  openGatewayWithTab: (tab: 'credentials' | 'signup') => void;

  activeAlert: EmergencyAlert | null;
  alertHistory: EmergencyAlert[];
  currentLocation: GeoCoordinate | null;
  selectedPreset: PresetLocation;
  networkTier: NetworkTier;
  language: LanguageCode;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  assistiveHighContrast: boolean;
  voiceGuidanceEnabled: boolean;
  responders: Responder[];
  hospitals: Hospital[];
  auditLogs: AuditLogEntry[];
  eegMetrics: EEGMetrics;
  isSimulating: boolean;

  hospitalStatuses: Record<string, HospitalEmergencyStatus>;
  hospitalAdmissions: HospitalAdmissionRecord[];
  updateHospitalBeds: (hospitalId: string, delta: number) => void;
  toggleHospitalOxygen: (hospitalId: string) => void;
  toggleTraumaTeamStandby: (hospitalId: string) => void;
  toggleEmergencyDivert: (hospitalId: string) => void;
  acknowledgeHospitalInbound: (alertId: string) => void;
  prepareTraumaBay: (alertId: string) => void;
  acceptAndDispatch: (alertId: string) => void;

  patientProfile: PatientMedicalProfile;
  updatePatientProfile: (profile: Partial<PatientMedicalProfile>) => void;

  triggerSOS: (category?: EmergencyCategory) => Promise<void>;
  cancelSOS: (alertId: string) => void;
  updateAlertStatus: (alertId: string, status: AlertStatus) => void;
  setNetworkTier: (tier: NetworkTier) => void;
  setLanguage: (lang: LanguageCode) => void;
  setSelectedPreset: (preset: PresetLocation) => void;
  toggleHighContrast: () => void;
  toggleVoiceGuidance: () => void;
  simulateExternalIncident: () => void;
  resetAllData: () => void;
}

const ResqLinkContext = createContext<ResqLinkContextType | undefined>(undefined);

const initialStatuses = (): Record<string, HospitalEmergencyStatus> => {
  const statuses: Record<string, HospitalEmergencyStatus> = {};
  BENGALURU_HOSPITALS.forEach((hospital) => {
    statuses[hospital.id] = {
      hospitalId: hospital.id,
      emergencyDepartmentOpen: true,
      traumaTeamStandby: true,
      otReady: true,
      divertStatus: false,
      activeAdmissionsCount: 4,
    };
  });
  return statuses;
};

const DEFAULT_AUTH_USERS: Record<UserRole, AuthUser> = {
  admin: { username: 'admin', role: 'admin', displayName: 'Admin Dispatcher' },
  hospital: { username: 'hospital', role: 'hospital', displayName: 'ER Medical Staff', hospitalId: 'HOSP-01' },
  patient: { username: 'patient', role: 'patient', displayName: 'Citizen Lifeline' },
};

const LANGUAGE_STORAGE_KEY = 'resqlink_language';

function getInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
    if (saved && ALL_LANGUAGE_CODES.includes(saved)) return saved;
    const deviceLanguage = navigator.language.split('-')[0] as LanguageCode;
    if (ALL_LANGUAGE_CODES.includes(deviceLanguage)) return deviceLanguage;
  } catch {
    // Browser storage and navigator access may be restricted.
  }
  return 'en';
}

export const ResqLinkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(DEFAULT_AUTH_USERS.admin);
  const [authLoading, setAuthLoading] = useState(false);
  const [userRole, setUserRoleState] = useState<UserRole>('admin');
  const [adminViewTab, setAdminViewTab] = useState<'admin' | 'hospital' | 'patient'>('admin');
  const [selectedHospitalId, setSelectedHospitalId] = useState('HOSP-01');
  const [activeAppTab, setActiveAppTab] = useState<'dashboard' | 'homepage'>('dashboard');
  const [isGatewayActive, setIsGatewayActive] = useState<boolean>(true);
  const [gatewayTab, setGatewayTab] = useState<'credentials' | 'signup'>('credentials');

  const openGatewayWithTab = useCallback((tab: 'credentials' | 'signup') => {
    setGatewayTab(tab);
    setIsGatewayActive(true);
  }, []);

  const exitToGateway = useCallback(() => {
    setGatewayTab('credentials');
    setIsGatewayActive(true);
  }, []);

  const setUserRole = useCallback((role: UserRole) => {
    setUserRoleState(role);
    setAuthUser(DEFAULT_AUTH_USERS[role]);
    if (role === 'admin') {
      setAdminViewTab('admin');
    }
  }, []);

  const [activeAlert, setActiveAlert] = useState<EmergencyAlert | null>(null);
  const [alertHistory, setAlertHistory] = useState<EmergencyAlert[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<PresetLocation>(BENGALURU_PRESET_LOCATIONS[0]);
  const [currentLocation, setCurrentLocation] = useState<GeoCoordinate | null>(null);
  const [networkTier, setNetworkTier] = useState<NetworkTier>('5G_HIGH_SPEED');
  const [language, setLanguageState] = useState<LanguageCode>(getInitialLanguage);

  const theme: ThemeMode = 'light';

  const setTheme = useCallback((_newTheme: ThemeMode) => {}, []);
  const toggleTheme = useCallback(() => {}, []);
  const [assistiveHighContrast, setAssistiveHighContrast] = useState(false);
  const [voiceGuidanceEnabled, setVoiceGuidanceEnabled] = useState(true);
  const [responders, setResponders] = useState<Responder[]>(INITIAL_RESPONDERS);
  const [hospitals, setHospitals] = useState<Hospital[]>(BENGALURU_HOSPITALS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [eegMetrics, setEegMetrics] = useState<EEGMetrics>(INITIAL_EEG_DATA);
  const [isSimulating, setIsSimulating] = useState(false);
  const [hospitalStatuses, setHospitalStatuses] = useState<Record<string, HospitalEmergencyStatus>>(initialStatuses);
  const [hospitalAdmissions, setHospitalAdmissions] = useState<HospitalAdmissionRecord[]>(INITIAL_ADMISSION_RECORDS);
  const [patientProfile, setPatientProfile] = useState<PatientMedicalProfile>(INITIAL_PATIENT_PROFILE);

  const setLanguage = useCallback((nextLanguage: LanguageCode) => {
    const next = ALL_LANGUAGE_CODES.includes(nextLanguage) ? nextLanguage : 'en';
    setLanguageState(next);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Continue with in-memory language switching when storage is unavailable.
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = LANGUAGE_MAP[next].bcp47;
      document.documentElement.dir = ['ur', 'sd', 'ks'].includes(next) ? 'rtl' : 'ltr';
    }
  }, []);

  useEffect(() => {
    setLanguage(language);
  }, [language, setLanguage]);

  const refreshAuditLogs = useCallback(async (alertId?: string) => {
    try {
      const token = authStorage.getToken();
      const logs = await api.auditLogs(alertId);
      if (authStorage.getToken() === token) setAuditLogs(logs);
    } catch (error) {
      console.error('Unable to refresh RESQLINK audit logs', error);
    }
  }, []);

  const hydrate = useCallback(async () => {
    try {
      const token = authStorage.getToken();
      if (!token) return;
      const data = await api.bootstrap();
      if (authStorage.getToken() !== token) return;
      setActiveAlert(data.activeAlert);
      setAlertHistory(data.alertHistory);
      setCurrentLocation(data.currentLocation);
      setSelectedPreset(data.selectedPreset);
      setResponders(data.responders);
      setHospitals(data.hospitals);
      setAuditLogs(data.auditLogs);
      setEegMetrics(data.eegMetrics);
      setHospitalStatuses(data.hospitalStatuses);
      setHospitalAdmissions(data.hospitalAdmissions);
      setPatientProfile(data.patientProfile);
      setUserRoleState(data.userRole);
      setAdminViewTab(data.adminViewTab);
      setSelectedHospitalId(data.selectedHospitalId);
    } catch (error) {
      console.error('RESQLINK backend is unavailable; using local seed data until it starts', error);
    }
  }, []);

  useEffect(() => {
    if (!authStorage.hasToken()) {
      setAuthUser(DEFAULT_AUTH_USERS[userRole]);
      setAuthLoading(false);
      void hydrate();
      return;
    }

    void api.me().then((user) => {
      setAuthUser(user);
      setUserRoleState(user.role);
      return hydrate();
    }).catch(() => {
      authStorage.clear();
      setAuthUser(DEFAULT_AUTH_USERS[userRole]);
    }).finally(() => setAuthLoading(false));
  }, [hydrate, userRole]);

  useEffect(() => {
    if (!currentLocation) {
      setCurrentLocation({
        latitude: selectedPreset.latitude,
        longitude: selectedPreset.longitude,
        accuracy: 15,
        timestamp: Date.now(),
        provider: 'MANUAL_PRESET',
      });
    }
  }, [currentLocation, selectedPreset]);

  useEffect(() => {
    if (isGatewayActive || !authStorage.hasToken()) return;
    const client = new ResqLinkWebSocket({
      wsUrl: buildWsUrlFromApiBase(getApiBaseUrl()),
      getToken: authStorage.getToken,
      onStatusChange: (connected) => {
        if (connected) void hydrate();
      },
      onEvent: (frame) => {
        if (frame.event === 'hospital_updated') {
          setHospitals((prev) => prev.map((h) => h.id === frame.data.id ? frame.data : h));
          return;
        }
        setAlertHistory((prev) => updateAlertHistory(prev, frame));
        setActiveAlert((prev) => {
          if (frame.event === 'alert_created') return frame.data;
          if (!prev) return null;
          const [updated] = updateAlertHistory([prev], frame);
          return updated.status === 'CANCELLED' || updated.status === 'RESOLVED' ? null : updated;
        });
      },
    });
    client.connect();
    return () => client.disconnect();
  }, [authUser?.username, hydrate, isGatewayActive]);

  const clearPatientData = () => {
    setActiveAlert(null);
    setAlertHistory([]);
    setCurrentLocation(null);
    setSelectedPreset(BENGALURU_PRESET_LOCATIONS[0]);
    setAuditLogs([]);
    setHospitalAdmissions([]);
    setPatientProfile({
      name: '', abhaId: '', age: null, gender: null, bloodGroup: '',
      allergies: [], chronicConditions: [], currentMedications: [], emergencyContacts: [], organDonor: false,
    });
  };

  const login = async (username: string, password: string) => {
    const response = await api.login(username, password);
    clearPatientData();
    setAuthUser(response.user);
    setUserRoleState(response.user.role);
    setAdminViewTab(response.user.role === 'admin' ? 'admin' : response.user.role);
    setSelectedHospitalId(response.user.hospitalId || 'HOSP-01');
    setIsGatewayActive(false);
    await hydrate();
  };

  const signup = async (payload: SignupPayload) => {
    const response = await api.signup(payload);
    clearPatientData();
    setAuthUser(response.user);
    setUserRoleState(response.user.role);
    setAdminViewTab(response.user.role === 'admin' ? 'admin' : response.user.role);
    setSelectedHospitalId(response.user.hospitalId || 'HOSP-01');
    setIsGatewayActive(false);
    await hydrate();
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      authStorage.clear();
    }
    clearPatientData();
    setAuthUser(DEFAULT_AUTH_USERS.admin);
    setUserRoleState('admin');
    setAdminViewTab('admin');
    setIsGatewayActive(true);
  };

  const triggerSOS = async (category: EmergencyCategory = 'CARDIAC') => {
    setIsSimulating(true);
    try {
      const alert = await api.triggerSos({
        category,
        networkTier,
        language,
        selectedPreset,
        currentLocation: {
          latitude: selectedPreset.latitude, longitude: selectedPreset.longitude,
          accuracy: -1, timestamp: Date.now(), provider: 'MANUAL_PRESET',
        },
      });
      setActiveAlert(alert);
      setAlertHistory((previous) => [alert, ...previous.filter((item) => item.id !== alert.id)]);
      setResponders((previous) => previous.map((responder) => responder.id === alert.assignedResponder?.id ? { ...responder, ...alert.assignedResponder, isAvailable: false, assignedIncidentId: alert.id } : responder));
      await refreshAuditLogs(alert.id);
    } finally {
      setIsSimulating(false);
    }
  };

  const cancelSOS = (alertId: string) => {
    void api.cancelSos(alertId).then(async () => {
      setActiveAlert(null);
      await hydrate();
    }).catch((error) => console.error('Unable to cancel SOS', error));
  };

  const updateAlertStatus = (alertId: string, status: AlertStatus) => {
    void api.updateAlertStatus(alertId, status).then(async (updated) => {
      setActiveAlert(updated);
      setAlertHistory((previous) => previous.map((item) => item.id === alertId ? updated : item));
      await refreshAuditLogs(alertId);
    }).catch((error) => console.error('Unable to update alert status', error));
  };

  const simulateExternalIncident = () => {
    const randomPreset =
      BENGALURU_PRESET_LOCATIONS[
        Math.floor(Math.random() * BENGALURU_PRESET_LOCATIONS.length)
      ];
    const categories: EmergencyCategory[] = [
      'TRAUMA_ACCIDENT',
      'CARDIAC',
      'STROKE',
      'RESPIRATORY',
      'ELDERLY_FALL',
    ];
    // Use bias-free CSPRNG helpers (rejection sampling for int, 53-bit mantissa for float)
    const category = categories[secureRandomInt(categories.length)];
    const alertId = `EXT-${2000 + secureRandomInt(8000)}`;

    const coord: GeoCoordinate = {
      latitude: randomPreset.latitude + (secureRandomFloat() - 0.5) * 0.01,
      longitude: randomPreset.longitude + (secureRandomFloat() - 0.5) * 0.01,
      accuracy: 10,
      timestamp: Date.now(),
      provider: 'GPS_HARDWARE',
    };

    const decision = AIDispatchEngine.computeOptimalDispatch(
      coord,
      category,
      randomPreset.isPeripheral,
      responders
    );

    const newAlert: EmergencyAlert = {
      id: alertId,
      shortCode: `EXT-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      category,
      description: `Emergency reported in ${randomPreset.ward}`,
      citizenName: 'Bengaluru Citizen',
      citizenPhone: '+91 99887 66554',
      location: coord,
      locationLockState: {
        isLocked: true,
        samples: [],
        finalCoordinate: coord,
        confidenceScore: 94,
        lockDurationMs: 1200,
        attemptCount: 2,
      },
      status: 'CONFIRMED',
      statusTimestamps: {
        triggeredAt: new Date().toISOString(),
        confirmedAt: new Date().toISOString(),
      },
      networkUsed: Math.random() > 0.3 ? '5G_HIGH_SPEED' : '2G_SMS_FALLBACK',
      fallbackSMSUsed: Math.random() > 0.7,
      assignedResponder: decision.matchedResponder,
      assignedHospital: decision.matchedHospital,
      estimatedArrivalMinutes: decision.estimatedArrivalMinutes,
      aiTriage: AIDispatchEngine.getAIFirstAidGuidance(category),
      equityMetadata: {
        deviceTier: 'SMARTPHONE',
        wardName: randomPreset.ward,
        isPeripheralWard: randomPreset.isPeripheral,
        userDemographic: 'GENERAL',
      },
    };

    setAlertHistory((prev) => [newAlert, ...prev]);
    AuditLogger.logEvent(alertId, 'SOS_TRIGGERED', 'CITIZEN', {
      simulated: true,
      ward: randomPreset.ward,
      category,
    });
    refreshAuditLogs();
    void api.simulateExternalIncident().then(async (alert) => {
      setAlertHistory((previous) => updateAlertHistory(previous, { event: 'alert_created', data: alert }));
      await refreshAuditLogs(alert.id);
    }).catch((error) => console.error('Unable to simulate external incident', error));
  };

  const updateHospitalBeds = (hospitalId: string, delta: number) => {
    void api.updateHospitalBeds(hospitalId, delta).then((updated) => {
      setHospitals((previous) => previous.map((hospital) => hospital.id === updated.id ? updated : hospital));
    }).catch((error) => console.error('Unable to update hospital beds', error));
  };

  const toggleHospitalOxygen = (hospitalId: string) => {
    void api.toggleHospitalOxygen(hospitalId).then((updated) => {
      setHospitals((previous) => previous.map((hospital) => hospital.id === updated.id ? updated : hospital));
    }).catch((error) => console.error('Unable to update hospital oxygen', error));
  };

  const toggleTraumaTeamStandby = (hospitalId: string) => {
    void api.toggleTraumaTeam(hospitalId).then((updated) => {
      setHospitalStatuses((previous) => ({ ...previous, [hospitalId]: updated }));
    }).catch((error) => console.error('Unable to update trauma team status', error));
  };

  const toggleEmergencyDivert = (hospitalId: string) => {
    void api.toggleEmergencyDivert(hospitalId).then((updated) => {
      setHospitalStatuses((previous) => ({ ...previous, [hospitalId]: updated }));
    }).catch((error) => console.error('Unable to update hospital divert status', error));
  };

  const acknowledgeHospitalInbound = (alertId: string) => {
    void api.acknowledgeHospitalInbound(alertId).then(() => refreshAuditLogs(alertId)).catch((error) => console.error('Unable to acknowledge inbound alert', error));
  };

  const prepareTraumaBay = (alertId: string) => {
    void api.prepareTraumaBay(alertId).then(() => refreshAuditLogs(alertId)).catch((error) => console.error('Unable to prepare trauma bay', error));
  };

  const acceptAndDispatch = (alertId: string) => {
    void api.acceptAndDispatch(alertId).then(async () => {
      // Optimistically update local alert state so the UI reacts immediately
      setActiveAlert((prev) =>
        prev && prev.id === alertId
          ? { ...prev, status: 'DISPATCHED', statusTimestamps: { ...prev.statusTimestamps, dispatchedAt: new Date().toISOString() } }
          : prev
      );
      setAlertHistory((prev) =>
        prev.map((item) =>
          item.id === alertId
            ? { ...item, status: 'DISPATCHED', statusTimestamps: { ...item.statusTimestamps, dispatchedAt: new Date().toISOString() } }
            : item
        )
      );
      await refreshAuditLogs(alertId);
    }).catch((error) => console.error('Unable to accept and dispatch alert', error));
  };

  const updatePatientProfile = (updates: Partial<PatientMedicalProfile>) => {
    const token = authStorage.getToken();
    void api.updatePatientProfile(updates).then((profile) => {
      if (authStorage.getToken() === token) setPatientProfile(profile);
    }).catch((error) => console.error('Unable to update patient profile', error));
  };

  const resetAllData = () => {
    void api.reset().then(hydrate).catch((error) => console.error('Unable to reset RESQLINK data', error));
  };

  return (
    <ResqLinkContext.Provider value={{
      authUser,
      authLoading,
      login,
      signup,
      logout,
      userRole,
      setUserRole,
      adminViewTab,
      setAdminViewTab,
      selectedHospitalId,
      setSelectedHospitalId,
      activeAppTab,
      setActiveAppTab,
      isGatewayActive,
      exitToGateway,
      gatewayTab,
      setGatewayTab,
      openGatewayWithTab,
      activeAlert,
      alertHistory,
      currentLocation,
      selectedPreset,
      networkTier,
      language,
      assistiveHighContrast,
      voiceGuidanceEnabled,
      responders,
      hospitals,
      auditLogs,
      eegMetrics,
      isSimulating,
      hospitalStatuses,
      hospitalAdmissions,
      updateHospitalBeds,
      toggleHospitalOxygen,
      toggleTraumaTeamStandby,
      toggleEmergencyDivert,
      acknowledgeHospitalInbound,
      prepareTraumaBay,
      acceptAndDispatch,
      patientProfile,
      updatePatientProfile,
      triggerSOS,
      cancelSOS,
      updateAlertStatus,
      setNetworkTier,
      setLanguage,
      theme,
      setTheme,
      toggleTheme,
      setSelectedPreset,
      toggleHighContrast: () => setAssistiveHighContrast((previous) => !previous),
      toggleVoiceGuidance: () => setVoiceGuidanceEnabled((previous) => !previous),
      simulateExternalIncident,
      resetAllData,
    }}>
      {children}
    </ResqLinkContext.Provider>
  );
};

export const useResqLink = () => {
  const context = useContext(ResqLinkContext);
  if (!context) {
    throw new Error('useResqLink must be used within a ResqLinkProvider');
  }
  return context;
};
