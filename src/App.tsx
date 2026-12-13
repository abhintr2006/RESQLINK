import React, { useMemo, useState, useEffect } from 'react';
import { ResqLinkProvider, useResqLink } from './context/ResqLinkContext';
import { HospitalDashboard } from './components/HospitalPortal/HospitalDashboard';
import { PatientDashboard } from './components/PatientPortal/PatientDashboard';
import { EEGDashboard } from './components/EEGDashboard/EEGDashboard';
import { AboutPaperView } from './components/AboutPaper/AboutPaperView';
import { DPDPNoticeModal } from './components/CitizenApp/DPDPNoticeModal';
import { AuthGatewayScreen, LegalNoticePanel } from './components/Auth/AuthGatewayScreen';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { ResponseMap } from './components/ResponseMap';
import { CookieConsentManager } from './components/CookieConsentManager';
import { LanguageCode } from './types';
import { useTranslation, INDIAN_LANGUAGES, getLanguageLabel } from './i18n';
import { formatISTTime12h } from './utils/timeFormat';
import {
  Activity,
  Ambulance,
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  Crosshair,
  FileClock,
  FileText,
  Languages,
  Layers3,
  LifeBuoy,
  LogOut,
  MapPin,
  Menu,
  Radio,
  ShieldCheck,
  Siren,
  Users,
  X,
  Zap,
} from 'lucide-react';

type Priority = 'Critical' | 'Moderate' | 'Minor';

type Incident = {
  id: string;
  type: string;
  location: string;
  time: string;
  distance: string;
  priority: Priority;
  patient: string;
  detail: string;
  unit: string;
  eta: string;
  hospital: string;
  coordinates: string;
};

const initialIncidents: [Incident, ...Incident[]] = [
  {
    id: 'RSQ-2841',
    type: 'Road traffic collision',
    location: 'Outer Ring Road · HSR Layout',
    time: 'Just now',
    distance: '2.4 km',
    priority: 'Critical',
    patient: '2 patients · adult',
    detail: 'Possible entrapment reported. Bystander video attached.',
    unit: 'AMB-07',
    eta: '04:20',
    hospital: 'Sakra World Hospital',
    coordinates: '12.9116° N, 77.6474° E',
  },
  {
    id: 'RSQ-2839',
    type: 'Cardiac emergency',
    location: 'Indiranagar · 12th Main',
    time: '3 min ago',
    distance: '5.1 km',
    priority: 'Critical',
    patient: '1 patient · 64 yrs',
    detail: 'Chest pain and shortness of breath. Caller has medical ID.',
    unit: 'AMB-12',
    eta: '06:10',
    hospital: 'Manipal Hospital',
    coordinates: '12.9784° N, 77.6408° E',
  },
  {
    id: 'RSQ-2837',
    type: 'Fall injury',
    location: 'Koramangala · 5th Block',
    time: '8 min ago',
    distance: '3.8 km',
    priority: 'Moderate',
    patient: '1 patient · adult',
    detail: 'Conscious and stable. Possible wrist fracture.',
    unit: 'AMB-04',
    eta: '08:45',
    hospital: 'St. John’s Medical College',
    coordinates: '12.9352° N, 77.6245° E',
  },
  {
    id: 'RSQ-2834',
    type: 'Breathing difficulty',
    location: 'Jayanagar · 4th Block',
    time: '12 min ago',
    distance: '7.2 km',
    priority: 'Moderate',
    patient: '1 patient · 42 yrs',
    detail: 'Asthma attack. Oxygen support requested.',
    unit: 'AMB-09',
    eta: '11:30',
    hospital: 'BGS Gleneagles Global',
    coordinates: '12.9250° N, 77.5938° E',
  },
  {
    id: 'RSQ-2828',
    type: 'Minor laceration',
    location: 'Whitefield · ITPL Main Road',
    time: '18 min ago',
    distance: '12.6 km',
    priority: 'Minor',
    patient: '1 patient · adult',
    detail: 'Bleeding controlled. Non-urgent transport requested.',
    unit: 'AMB-15',
    eta: '15:00',
    hospital: 'Columbia Asia Hospital',
    coordinates: '12.9869° N, 77.7491° E',
  },
];

const navItems = [
  { id: 'Live operations', label: 'Live operations', labelKey: 'nav.live_ops', icon: Radio },
  { id: 'Incident queue', label: 'Incident queue', labelKey: 'nav.incident_queue', showCount: true, icon: Siren },
  { id: 'Fleet control', label: 'Fleet control', labelKey: 'nav.fleet_control', icon: Ambulance },
  { id: 'Hospital ER', label: 'Hospital ER', labelKey: 'nav.hospital_er', icon: Building2 },
  { id: 'Citizen Lifeline', label: 'Citizen Lifeline', labelKey: 'nav.citizen_lifeline', icon: Users },
  { id: 'Governance', label: 'Governance', labelKey: 'nav.governance', icon: FileClock },
  { id: 'Research Paper', label: 'Research Paper', labelKey: 'nav.research_paper', icon: FileText },
];

const activities = [
  { icon: ShieldCheck, text: 'AMB-12 accepted dispatch', time: '09:42' },
  { icon: Building2, text: 'Manipal Hospital confirmed bed', time: '09:40' },
  { icon: Activity, text: 'Traffic factor updated · ORR', time: '09:38' },
  { icon: FileClock, text: 'Audit chain synced successfully', time: '09:36' },
];

export const MainLayout: React.FC = () => {
  const {
    authUser,
    userRole,
    activeAlert,
    triggerSOS,
    language,
    setLanguage,
    isGatewayActive,
    exitToGateway,
    logout,
  } = useResqLink();
  const { t } = useTranslation();

  const [policy, setPolicy] = useState<'privacy' | 'cookies' | null>(null);
  const [activeNav, setActiveNav] = useState('Live operations');
  const [activeFilter, setActiveFilter] = useState<Priority | 'All'>('All');
  const [selectedId, setSelectedId] = useState(initialIncidents[0].id);
  const [layersOpen, setLayersOpen] = useState(false);
  const [dispatchedUnits, setDispatchedUnits] = useState<Record<string, boolean>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isDPDPOpen, setIsDPDPOpen] = useState(false);
  const [notice, setNotice] = useState('Simulated Bengaluru data');

  const [currentTime, setCurrentTime] = useState(() => formatISTTime12h());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(formatISTTime12h());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (userRole === 'hospital') {
      setActiveNav('Hospital ER');
    } else if (userRole === 'patient') {
      setActiveNav('Citizen Lifeline');
    } else {
      setActiveNav('Live operations');
    }
  }, [userRole]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeNav, isGatewayActive]);

  const incidents = useMemo(() => {
    if (activeAlert) {
      const activeItem: Incident = {
        id: activeAlert.shortCode || 'RSQ-LIVE',
        type: activeAlert.category.replace('_', ' '),
        location: activeAlert.equityMetadata?.wardName || 'Bengaluru Central',
        time: 'Just now',
        distance: '1.4 km',
        priority: 'Critical',
        patient: activeAlert.citizenName || '1 patient',
        detail: activeAlert.description || 'Emergency SOS triggered via CAD network.',
        unit: activeAlert.assignedResponder?.name || 'AMB-01',
        eta: `${activeAlert.estimatedArrivalMinutes || 4}:00`,
        hospital: activeAlert.assignedHospital?.name || 'Manipal Hospital',
        coordinates: `${activeAlert.location.latitude.toFixed(4)}° N, ${activeAlert.location.longitude.toFixed(4)}° E`,
      };
      return [activeItem, ...initialIncidents];
    }
    return initialIncidents;
  }, [activeAlert]);

  const filteredIncidents = useMemo(
    () =>
      activeFilter === 'All'
        ? incidents
        : incidents.filter((incident) => incident.priority === activeFilter),
    [activeFilter, incidents],
  );

  const selectedIncident = incidents.find((incident) => incident.id === selectedId) ?? incidents[0];

  const handleFilter = (filter: Priority | 'All') => {
    setActiveFilter(filter);
    if (filter !== 'All' && selectedIncident.priority !== filter) {
      const nextIncident = incidents.find((incident) => incident.priority === filter);
      if (nextIncident) setSelectedId(nextIncident.id);
    }
  };

  const handleDispatch = () => {
    setDispatchedUnits((prev) => ({ ...prev, [selectedIncident.id]: true }));
    setNotice(`${selectedIncident.unit} dispatched to ${selectedIncident.id} · ETA ${selectedIncident.eta}`);
  };

  const handleInjectEmergency = () => {
    void triggerSOS('TRAUMA_ACCIDENT');
    setNotice('Emergency incident simulated in Bengaluru CAD network');
  };

  const roleProfiles = {
    admin: { name: 'Arjun Rao', title: 'Senior dispatcher', initials: 'AR' },
    hospital: { name: 'Dr. Priya Shenoy', title: 'ER Trauma Chief', initials: 'PS' },
    patient: { name: 'Ramesh Kumar', title: 'Citizen (ABHA Sync)', initials: 'RK' },
  };

  const currentProfile = roleProfiles[userRole] || roleProfiles.admin;

  const visibleNavItems = useMemo(() => {
    if (userRole === 'hospital') {
      return navItems.filter((item) => item.label === 'Hospital ER');
    }
    if (userRole === 'patient') {
      return navItems.filter((item) => item.label === 'Citizen Lifeline');
    }
    return navItems.filter((item) =>
      ['Live operations', 'Incident queue', 'Fleet control', 'Governance', 'Research Paper'].includes(item.label)
    );
  }, [userRole]);

  const workspaceLabel = userRole === 'admin'
    ? t('nav.command_workspace', 'Command workspace')
    : userRole === 'hospital'
    ? t('nav.clinical_workspace', 'Clinical workspace')
    : t('nav.citizen_workspace', 'Citizen workspace');

  if (isGatewayActive) {
    return (
      <>
        <AuthGatewayScreen onOpenDPDPModal={() => setIsDPDPOpen(true)} />
        <DPDPNoticeModal isOpen={isDPDPOpen} onClose={() => setIsDPDPOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="product-shell flex min-h-screen flex-col lg:flex-row">
        {/* Left Sidebar */}
        <aside
          className={`product-shell-sidebar fixed inset-y-0 start-0 z-40 flex w-[min(88vw,320px)] -translate-x-full rtl:translate-x-full flex-col shadow-2xl transition-transform lg:static lg:w-[248px] lg:translate-x-0 rtl:lg:translate-x-0 lg:shadow-none border-e border-border ${
            isSidebarOpen ? 'translate-x-0! rtl:translate-x-0!' : 'invisible lg:visible'
          }`}
        >
          {/* Logo Header */}
          <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
            <div className="flex items-center gap-3">
              <LifeBuoy className="size-7 text-action" strokeWidth={2} />
              <div>
                <div className="font-display text-[17px] font-semibold text-sidebar-primary-foreground">
                  RESQLINK
                </div>
                <div className="mt-1 text-xs font-semibold text-sidebar-muted">
                  Emergency network
                </div>
              </div>
            </div>
            <button
              className="text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-primary-foreground p-2 rounded-lg lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="px-3 pt-6 flex-1 overflow-y-auto">
            <p className="px-3 pb-2 text-xs font-semibold text-sidebar-muted">
              {workspaceLabel}
            </p>
            <nav className="space-y-1" aria-label="Main navigation">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.label;
                return (
                  <button
                    key={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-9 w-full flex items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors cursor-pointer text-start ${
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-primary-foreground shadow-[inset_3px_0_0_var(--color-safety-orange)] font-semibold'
                        : 'text-sidebar-muted hover:bg-sidebar-accent/70 hover:text-sidebar-primary-foreground'
                    }`}
                    onClick={() => {
                      setActiveNav(item.label);
                      setNotice('Simulated Bengaluru data');
                      setIsSidebarOpen(false);
                    }}
                  >
                    <Icon className={`size-4 ${isActive ? 'text-safety-orange' : ''}`} />
                    <span>{t(item.labelKey, item.label)}</span>
                    {item.showCount && (
                      <span className="ms-auto rounded bg-sidebar-badge px-2 py-1 text-xs font-semibold text-sidebar-muted">
                        {incidents.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Authenticated User Profile at Bottom (No role switching permitted) */}
          <div className="mt-auto px-4 pb-5">
            <div className="mb-4 border-t border-sidebar-border" />
            <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3 space-y-3">
              <div className="flex items-center gap-3">
                <div className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-badge text-xs font-semibold text-foreground">
                  {authUser?.displayName
                    ? authUser.displayName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                    : currentProfile.initials}
                  <span className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full border-2 border-sidebar bg-status-green" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-sidebar-primary-foreground">
                    {authUser?.displayName || currentProfile.name}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-sidebar-muted">
                    <span className="font-mono lowercase">@{authUser?.username || 'user'}</span>
                    <span>·</span>
                    <span className="truncate">{currentProfile.title}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  exitToGateway();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/80 py-2 text-xs font-medium text-sidebar-muted hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                title="Sign out and return to sign in"
              >
                <LogOut className="size-4" />
                <span>Sign out</span>
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 px-1 text-xs text-sidebar-muted">
              <span className="size-1.5 rounded-full bg-status-green" /> Bengaluru region · Active session
            </div>
          </div>
        </aside>

        {/* Mobile backdrop */}
        {isSidebarOpen && (
          <button
            aria-label="Close navigation overlay"
            className="fixed inset-0 z-30 bg-foreground/30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 bg-background flex flex-col">
          {/* Header */}
          <header className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border bg-card px-3 sm:min-h-16 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                className="p-2 rounded-lg text-muted-foreground hover:bg-muted lg:hidden cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open navigation" aria-expanded={isSidebarOpen}
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-semibold sm:mt-1 sm:text-xl">
                  {navItems.find((n) => n.label === activeNav) ? t(navItems.find((n) => n.label === activeNav)!.labelKey, activeNav) : activeNav}
                </h1>
                <span className="block text-xs text-muted-foreground">
                  Bengaluru · {t('nav.demo_env', 'Demo environment')}
                </span>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* IST Clock */}
              <div className="hidden items-center gap-2 border-r border-border pr-3 text-xs text-muted-foreground md:flex">
                <Clock3 className="size-4 text-muted-foreground" />
                <span className="font-semibold text-foreground">{currentTime}</span>
                <span>IST</span>
              </div>

              {/* Simulation controls are dispatcher-only. */}
              {userRole === 'admin' && !['Live operations', 'Fleet control'].includes(activeNav) && (
                <button
                  onClick={handleInjectEmergency}
                  className="hidden lg:inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer shadow-sm"
                  title="Simulate incoming emergency incident"
                >
                  <Zap className="size-4 text-safety-orange" />
                  <span className="hidden sm:inline">{t('nav.new_intake', 'New intake')}</span>
                </button>
              )}

              {/* Multilingual Selector */}
              <div className="relative flex items-center gap-1">
                <div className="flex items-center rounded-lg border border-border bg-card p-1 text-xs font-mono font-semibold">
                  {(['en', 'kn', 'hi'] as LanguageCode[]).map((lang) => (
                    <button
                      key={lang}
                      aria-pressed={language === lang}
                      onClick={() => setLanguage(lang)}
                      className={`hidden sm:block px-2 py-1 rounded-md transition-colors cursor-pointer ${
                        language === lang
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                      title={getLanguageLabel(lang)}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <button
                    onClick={() => setIsLangDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-1 px-2 py-2 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer shadow-sm"
                    title="All 23 Indian Languages"
                    aria-label="Select Indian Language" aria-expanded={isLangDropdownOpen}
                  >
                    <Languages className="size-4 text-primary" />
                    <span className="hidden sm:inline font-mono text-xs">{language.toUpperCase()}</span>
                    <ChevronDown className="size-3 text-muted-foreground" />
                  </button>

                  {isLangDropdownOpen && (
                    <>
                      {/* Fixed backdrop to close dropdown on outside click */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsLangDropdownOpen(false)}
                      />
                      <div className="absolute -end-16 sm:end-0 mt-2 w-60 max-h-72 overflow-y-auto rounded-xl border border-border bg-white text-foreground shadow-md p-1 z-50 duration-100 ring-1 ring-white/10">
                        <div className="px-2 py-1 text-xs font-mono font-semibold text-muted-foreground border-b border-border mb-1 flex items-center justify-between">
                          <span>Pan-India Languages (23)</span>
                          <Languages className="size-3 text-primary" />
                        </div>
                        {INDIAN_LANGUAGES.map((lang) => (
                          <button
                            key={lang.code}
                            onClick={() => {
                              setLanguage(lang.code);
                              setIsLangDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2 py-2 rounded-lg text-xs font-medium text-start transition-colors cursor-pointer ${
                              language === lang.code
                                ? 'bg-action-soft text-primary font-semibold border border-primary/30'
                                : 'hover:bg-muted text-foreground'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-muted-foreground w-6">{lang.code.toUpperCase()}</span>
                              <div>
                                <span className="font-semibold text-foreground">{lang.nativeName}</span>
                                <span className="ml-1 text-xs text-muted-foreground">({lang.name})</span>
                              </div>
                            </div>
                            {language === lang.code && <Check className="size-4 text-primary" />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>


              {/* DPDP Pill */}
              <button
                onClick={() => setIsDPDPOpen(true)}
                className="hidden lg:inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-white text-xs font-mono font-semibold text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <ShieldCheck className="size-4" />
                <span>{t('nav.dpdp_2023', 'DPDP 2023')}</span>
              </button>

              {/* Notifications */}
              <button
                className="relative p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                aria-label="Notifications"
                title="Notifications"
                onClick={() => setNotice('No critical alert backlogs')}
              >
                <Bell className="size-[18px]" />
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-safety-orange" />
              </button>

              {/* Sign out / Lock Station */}
              <button
                onClick={async () => {
                  await logout();
                  exitToGateway();
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shadow-sm"
                title="Sign out and return to login"
              >
                <LogOut className="size-4" />
                <span className="hidden xl:inline">{t('nav.sign_out', 'Sign out')}</span>
              </button>
            </div>
          </header>

          {/* Body Content - Strictly isolated to userRole */}
          <div className="mx-auto w-full max-w-[1520px] flex-1 p-4 sm:p-6">
            {userRole === 'hospital' ? (
              <HospitalDashboard />
            ) : userRole === 'patient' ? (
              <PatientDashboard />
            ) : activeNav === 'Incident queue' ? (
              <IncidentQueueWorkspace
                incidents={filteredIncidents}
                totalIncidents={incidents.length}
                selectedId={selectedId}
                selectedIncident={selectedIncident}
                activeFilter={activeFilter}
                dispatchedUnits={dispatchedUnits}
                onSelect={setSelectedId}
                onFilter={handleFilter}
                dispatched={Boolean(dispatchedUnits[selectedIncident.id])}
                onDispatch={handleDispatch}
              />
            ) : activeNav === 'Governance' ? (
              <EEGDashboard />
            ) : activeNav === 'Research Paper' ? (
              <AboutPaperView />
            ) : (
              <LiveOperationsWorkspace
                fleetView={activeNav === 'Fleet control'}
                incidents={incidents}
                filteredIncidents={filteredIncidents}
                selectedIncident={selectedIncident}
                layersOpen={layersOpen}
                notice={notice}
                dispatchedUnits={dispatchedUnits}
                onSelect={(id) => { setSelectedId(id); setActiveFilter('All'); }}
                onToggleLayers={() => setLayersOpen((open) => !open)}
                onNotice={setNotice}
                onNewIntake={handleInjectEmergency}
                onFleet={() => setActiveNav('Fleet control')}
                onPrivacy={() => setIsDPDPOpen(true)}
              />
            )}
          </div>
          <CookieConsentManager onOpenLegal={setPolicy} />
          {policy && <LegalNoticePanel kind={policy} onClose={() => setPolicy(null)} />}
        </main>
      </div>

      {/* DPDP Privacy & Consent Modal */}
      <DPDPNoticeModal isOpen={isDPDPOpen} onClose={() => setIsDPDPOpen(false)} />
    </div>
  );
};

function LiveOperationsWorkspace({
  fleetView,
  incidents,
  filteredIncidents,
  selectedIncident,
  layersOpen,
  notice,
  dispatchedUnits,
  onSelect,
  onToggleLayers,
  onNotice,
  onNewIntake,
  onFleet,
  onPrivacy,
}: {
  fleetView: boolean;
  incidents: Incident[];
  filteredIncidents: Incident[];
  selectedIncident: Incident;
  layersOpen: boolean;
  notice: string;
  dispatchedUnits: Record<string, boolean>;
  onSelect: (id: string) => void;
  onToggleLayers: () => void;
  onNotice: (message: string) => void;
  onNewIntake: () => void;
  onFleet: () => void;
  onPrivacy: () => void;
}) {
  const { responders, hospitals } = useResqLink();
  const availableUnits = responders.filter(unit => unit.isAvailable).length;
  const totalBeds = hospitals.reduce((sum, hospital) => sum + hospital.icuBedsAvailable, 0);
  const fleetGroups = [
    ['ALS_AMBULANCE', 'ALS ambulances'],
    ['BLS_AMBULANCE', 'BLS ambulances'],
    ['FIRST_RESPONDER_BIKE', 'Rapid response bikes'],
    ['TRAUMA_MOBILE_ICU', 'Mobile ICU'],
  ] as const;
  const criticalCount = incidents.filter((incident) => incident.priority === 'Critical').length;
  const dispatchedCount = Object.values(dispatchedUnits).filter(Boolean).length;

  const [showUnits, setShowUnits] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);
  const [showTraffic, setShowTraffic] = useState(true);

  return (
    <div className="space-y-5">
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <p role="status" className="text-sm text-muted-foreground">{notice}</p>
          <button onClick={onNewIntake} className="flex items-center gap-2 rounded-lg bg-action px-4 py-2 text-sm font-medium text-white hover:bg-orange-900">
            <Zap className="size-4" /> Simulate intake
          </button>
        </div>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-b-xl bg-border sm:grid-cols-4">
          <OpsMetric label="Critical incidents" value={String(criticalCount)} detail="Need triage" />
          <OpsMetric label="Fleet ready" value={availableUnits + ' / ' + responders.length} detail="Available units" />
          <OpsMetric label="ICU beds" value={String(totalBeds)} detail="Across hospitals" />
          <OpsMetric label="Dispatches today" value={String(dispatchedCount + 18)} detail="Since 06:00 IST" />
        </div>
      </section>

      <div className="grid items-start gap-5 min-[1160px]:grid-cols-[minmax(0,1fr)_324px]">
        <section className="panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
            <div>
              <h3>Response map</h3>
              <p className="text-xs text-muted-foreground">Illustrative routes · {incidents.length} incidents</p>
            </div>
            <div className="relative flex items-center gap-2">
              <button aria-expanded={layersOpen} onClick={onToggleLayers} className="flex items-center gap-2 rounded-lg border border-border p-2 text-xs hover:bg-muted">
                <Layers3 className="size-4" /> Layers
              </button>
              {layersOpen && <div className="absolute end-0 top-10 z-20 w-48 space-y-3 rounded-lg border border-border bg-white p-4 text-sm shadow-md">
                <label className="flex gap-2"><input type="checkbox" checked={showTraffic} onChange={() => setShowTraffic(!showTraffic)} />Traffic</label>
                <label className="flex gap-2"><input type="checkbox" checked={showHospitals} onChange={() => setShowHospitals(!showHospitals)} />Receiving hospital</label>
                <label className="flex gap-2"><input type="checkbox" checked={showUnits} onChange={() => setShowUnits(!showUnits)} />Response unit</label>
              </div>}
              <button onClick={() => { onSelect(initialIncidents[0].id); onNotice('Showing HSR Layout'); }} className="rounded-lg border border-border p-2 hover:bg-muted" aria-label="Reset map selection"><Crosshair className="size-4" /></button>
            </div>
          </div>
          <ResponseMap selectedId={selectedIncident.id} onSelect={onSelect} showUnits={showUnits} showHospitals={showHospitals} />
          <div className="flex flex-wrap justify-between gap-2 border-y border-border p-3 text-xs text-muted-foreground">
            <span>Select an incident to see its route</span>
            {showTraffic && <span>Moderate traffic · 96% coverage</span>}
          </div>
          <div className="space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3>{selectedIncident.type}</h3>
              <span className="font-mono text-xs">{selectedIncident.id} · ETA {selectedIncident.eta}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{selectedIncident.location}</span>
              <span className="route-link">{selectedIncident.unit}</span>
              <span>{selectedIncident.hospital}</span>
            </div>
          </div>
        </section>

        <aside className={fleetView ? 'space-y-5 max-[1159px]:order-first' : 'space-y-5'}>
          <section className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <div><h3 className="font-display text-sm font-semibold">Network readiness</h3><p className="mt-1 text-xs text-muted-foreground">Available units</p></div>
              {!fleetView && <button onClick={onFleet} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline">Fleet control <ArrowUpRight className="inline size-4" /></button>}
            </div>
            <div className="space-y-4 p-4">
              {fleetGroups.map(([type, label]) => {
                const group = responders.filter(unit => unit.type === type);
                const ready = group.filter(unit => unit.isAvailable).length;
                return <ReadinessBar key={type} label={label} ready={ready} total={group.length} />;
              })}
              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs"><InfoCell label="Dispatch latency" value="420 ms" /><InfoCell label="CAD coverage" value="96%" /></div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-4"><h3 className="font-display text-sm font-semibold">Dispatch activity</h3><p className="mt-1 text-xs text-muted-foreground">Recent dispatch and hospital updates</p></div>
            <div className="divide-y divide-border">{activities.slice(0, 4).map((activity) => { const Icon = activity.icon; return <div key={activity.text} className="flex items-center gap-3 px-4 py-3"><Icon className="size-4 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 text-xs text-muted-foreground">{activity.text}</span><span className="text-xs text-muted-foreground">{activity.time}</span></div>; })}</div>
            <button onClick={onPrivacy} className="w-full border-t border-border px-4 py-3 text-start text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer">View privacy notice <ArrowUpRight className="inline size-4" /></button>
          </section>
        </aside>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground"><span>Demo operations feed · simulated Bengaluru data</span><span>{filteredIncidents.length} incidents currently visible in triage filters</span></footer>
    </div>
  );
}

function OpsMetric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="bg-white p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="my-1 text-2xl font-medium">{value}</div>
      <div className="text-xs text-muted-foreground">{detail}</div>
    </div>
  );
}

function ReadinessBar({ label, ready, total }: { label: string; ready: number; total: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-muted-foreground">{ready} / {total}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded bg-muted">
        <div className="h-full bg-slate-600" style={{ width: (total ? 100 * ready / total : 0) + '%' }} />
      </div>
    </div>
  );
}

function IncidentQueueWorkspace({
  incidents,
  totalIncidents,
  selectedId,
  selectedIncident,
  activeFilter,
  dispatchedUnits,
  onSelect,
  onFilter,
  dispatched,
  onDispatch,
}: {
  incidents: Incident[];
  totalIncidents: number;
  selectedId: string;
  selectedIncident: Incident;
  activeFilter: Priority | 'All';
  dispatchedUnits: Record<string, boolean>;
  onSelect: (id: string) => void;
  onFilter: (filter: Priority | 'All') => void;
  dispatched: boolean;
  onDispatch: () => void;
}) {
  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Select an incident to review the details and assign a unit.
            </p>
          </div>
          <div className="rounded-md bg-muted px-3 py-2 text-right">
            <div className="text-2xl font-semibold leading-none">{totalIncidents}</div>
            <div className="mt-1 text-xs font-semibold text-muted-foreground">active requests</div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border pt-4 sm:grid-cols-4">
          <QueueSignal label="Needs triage" value={`${incidents.filter((incident) => incident.priority === 'Critical').length}`} tone="status-critical" />
          <QueueSignal label="Awaiting unit" value={`${incidents.filter((incident) => !dispatchedUnits[incident.id]).length}`} tone="status-attention" />
          <QueueSignal label="Units committed" value={`${Object.values(dispatchedUnits).filter(Boolean).length}`} tone="status-ready" />
          <QueueSignal label="Oldest request" value={incidents[incidents.length - 1]?.time || '—'} tone="bg-muted text-foreground" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter incidents by priority">
          {(['All', 'Critical', 'Moderate', 'Minor'] as const).map((filter) => (
            <button
              key={filter}
              aria-pressed={activeFilter === filter}
              onClick={() => onFilter(filter)}
              className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeFilter === filter
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <section className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-4">
            <h3 className="font-display text-sm font-semibold">Requests awaiting action</h3>
            <p className="mt-1 text-xs text-muted-foreground">Sorted by triage priority and arrival time</p>
          </div>
          <div className="divide-y divide-border">
            {incidents.length ? incidents.map((incident) => (
              <IncidentRow
                key={incident.id}
                incident={incident}
                selected={incident.id === selectedId}
                onClick={() => onSelect(incident.id)}
              />
            )) : (
              <div className="p-8 text-center text-sm text-muted-foreground">No incidents match this priority.</div>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold">Selected request</h3>
                <p className="mt-1 text-xs text-muted-foreground">{selectedIncident.id} · {selectedIncident.time}</p>
              </div>
              <span className={`rounded px-2 py-1 text-xs font-semibold  ${priorityClass(selectedIncident.priority)}`}>
                {selectedIncident.priority}
              </span>
            </div>
          </div>
          <div className="space-y-4 p-4">
            <div>
              <h4 className="text-base font-semibold">{selectedIncident.type}</h4>
              <p className="mt-1 flex items-start gap-2 text-xs text-muted-foreground">
                <MapPin className="mt-1 size-4 shrink-0 text-safety-orange" />
                {selectedIncident.location}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <InfoCell label="Patients" value={selectedIncident.patient} />
              <InfoCell label="Distance" value={selectedIncident.distance} />
              <InfoCell label="Location lock" value="Verified" icon={<Check className="size-3 text-status-green" />} />
              <InfoCell label="ETA" value={selectedIncident.eta} />
            </div>
            <div className="rounded-md bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Dispatch note: </span>{selectedIncident.detail}
            </div>
            <div className="flex items-center justify-between border-y border-border py-3">
              <div className="flex items-center gap-2">
                <Ambulance className="size-4 text-primary" />
                <div>
                  <div className="route-link text-xs font-semibold">{selectedIncident.unit}</div>
                  <div className="text-xs text-muted-foreground">Assigned response unit</div>
                </div>
              </div>
              <div className="text-right text-xs text-muted-foreground">{selectedIncident.hospital}</div>
            </div>
            <button
              onClick={onDispatch}
              disabled={dispatched}
              className={`h-10 w-full rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                dispatched ? 'bg-status-green text-white' : 'bg-safety-orange text-safety-orange-foreground hover:bg-safety-orange/90'
              }`}
            >
              {dispatched ? <><Check className="size-4" /> Unit dispatched</> : <><Siren className="size-4" /> Authorize dispatch</>}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function QueueSignal({ label, value, tone }: { label: string; value: string; tone: string }) {
  return <div className={`rounded-md px-3 py-2 ${tone}`}><div className="text-lg font-semibold leading-none">{value}</div><div className="mt-1 text-xs font-semibold opacity-75">{label}</div></div>;
}

export default function App() {
  return (
    <ResqLinkProvider>
      <PWAInstallPrompt />
      <MainLayout />
    </ResqLinkProvider>
  );
}

function IncidentRow({
  incident,
  selected,
  onClick,
}: {
  incident: Incident;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`w-full border-b border-border px-4 py-3 text-start transition-colors last:border-b-0 hover:bg-muted/60 cursor-pointer ${
        selected ? 'bg-primary/5 shadow-[inset_3px_0_0_var(--color-primary)]' : ''
      }`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-2 size-2 shrink-0 rounded-full ${
            incident.priority === 'Critical'
              ? 'bg-safety-orange'
              : incident.priority === 'Moderate'
              ? 'bg-chart-yellow'
              : 'bg-status-green'
          }`}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold">{incident.type}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{incident.time}</span>
          </div>
          <div className="mt-1 truncate text-xs text-muted-foreground">{incident.location}</div>
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{incident.id}</span>
            <span>·</span>
            <span>{incident.distance}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

function InfoCell({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-md border border-border p-3">
      <div className="text-xs font-semibold text-muted-foreground">{label}</div>
      <div className="mt-1 flex min-w-0 items-center gap-1 break-words text-xs font-semibold">
        {icon}
        {value}
      </div>
    </div>
  );
}

function priorityClass(priority: Priority) {
  return priority === 'Critical'
    ? 'bg-safety-orange-soft text-safety-orange'
    : priority === 'Moderate'
    ? 'bg-chart-yellow-soft text-chart-yellow-foreground'
    : 'bg-status-green-soft text-status-green';
}
