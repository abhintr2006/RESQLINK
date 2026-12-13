import React from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import { useTranslation } from '../../i18n';
import { InboundAmbulanceRadar } from './InboundAmbulanceRadar';
import { ERBedManager } from './ERBedManager';
import { PreArrivalTriageCard } from './PreArrivalTriageCard';
import {
  Building2,
} from 'lucide-react';

export const HospitalDashboard: React.FC = () => {
  const {
    hospitals,
    selectedHospitalId,
    setSelectedHospitalId,
    hospitalStatuses,
    activeAlert,
  } = useResqLink();
  const { t } = useTranslation();

  const currentHospital =
    hospitals.find((h) => h.id === selectedHospitalId) || hospitals[0];
  const currentStatus = hospitalStatuses[currentHospital.id];

  const totalInbound =
    activeAlert &&
    (activeAlert.status === 'AWAITING_DISPATCH' ||
      activeAlert.status === 'DISPATCHED' ||
      activeAlert.status === 'EN_ROUTE' ||
      activeAlert.status === 'ON_SCENE')
      ? 1
      : 0;

  return (
    <div className="hospital-surface max-w-7xl mx-auto space-y-5">

      <div className="panel">
        <div className="panel-body p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-xl bg-muted border border-border items-center justify-center text-muted-foreground">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-foreground">{currentHospital.name}</h2>
                <span className="text-xs font-semibold px-2 py-1 rounded bg-muted text-muted-foreground border border-border">
                  {t('hospital.trauma_level', 'Trauma level')} {currentHospital.traumaLevel}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t('hospital.er_department', 'Emergency Department')} &bull; {currentHospital.area} &bull; {t('hospital.hotline', 'Hotline')}: <span className="text-foreground font-semibold">{currentHospital.contactNumber}</span>
              </p>
            </div>
          </div>

          {/* Hospital Switcher Selector Box */}
          <div className="flex w-full sm:w-auto items-center gap-3 bg-muted border border-border rounded-xl px-3 py-2">
            <Building2 className="size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">
                {t('hospital.select_facility', 'Select hospital')}
              </div>
              <select
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(e.target.value)}
                aria-label={t('hospital.select_facility', 'Select hospital')}
                className="w-full max-w-72 bg-transparent text-foreground text-xs font-semibold focus-visible:outline-action cursor-pointer"
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id} className="bg-muted text-foreground">
                    {h.name} ({h.area})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="panel">
          <div className="panel-body p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-muted-foreground">
                {t('hospital.inbound_transports', 'Inbound ambulances')}
              </div>
              <div className="text-xl font-semibold text-foreground mt-1">{totalInbound}</div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-body p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-muted-foreground">
                {t('hospital.available_icu_beds', 'ICU beds available')}
              </div>
              <div className="text-xl font-semibold text-foreground mt-1">
                {currentHospital.icuBedsAvailable}
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-body p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-muted-foreground">
                {t('hospital.trauma_bay_status', 'Trauma bay')}
              </div>
              <div className="text-xl font-semibold text-foreground mt-1">
                {currentStatus?.traumaTeamStandby
                  ? t('hospital.standby', 'Standby')
                  : t('hospital.general', 'General')}
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-body p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-muted-foreground">
                {t('hospital.er_intake_gate', 'ER intake')}
              </div>
              <div className="text-xl font-semibold text-ready mt-1">
                {currentStatus?.divertStatus
                  ? t('hospital.diverting', 'Diverting')
                  : t('hospital.open', 'Open')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inbound Radar & Telemetry Stream */}
      <InboundAmbulanceRadar />

      {/* Bed & Emergency Resources Controller */}
      <ERBedManager />

      {/* Pre-Arrival Triage Card & Admission Logs */}
      <PreArrivalTriageCard />
    </div>
  );
};
