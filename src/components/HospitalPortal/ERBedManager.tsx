import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import {
  Bed,
  Wind,
  AlertOctagon,
  Plus,
  Minus,
  CheckCircle2,
  Flame,
} from 'lucide-react';

export const ERBedManager: React.FC = () => {
  const {
    selectedHospitalId,
    hospitals,
    hospitalStatuses,
    updateHospitalBeds,
    toggleHospitalOxygen,
    toggleTraumaTeamStandby,
    toggleEmergencyDivert,
  } = useResqLink();

  const hospital = hospitals.find((h) => h.id === selectedHospitalId) || hospitals[0];
  const status = hospitalStatuses[hospital.id] || {
    hospitalId: hospital.id,
    emergencyDepartmentOpen: true,
    traumaTeamStandby: true,
    otReady: true,
    divertStatus: false,
    activeAdmissionsCount: 4,
  };

  const [capacityFilter, setCapacityFilter] = useState<'all' | 'ready' | 'attention'>('all');
  const resourceStatus = {
    beds: hospital.icuBedsAvailable <= 2 ? 'attention' : 'ready',
    oxygen: hospital.oxygenAvailable ? 'ready' : 'attention',
    trauma: status.traumaTeamStandby ? 'ready' : 'attention',
    intake: status.divertStatus ? 'attention' : 'ready',
  } as const;
  const showResource = (resource: keyof typeof resourceStatus) =>
    capacityFilter === 'all' || capacityFilter === resourceStatus[resource];

  return (
    <div className="panel">
      <div className="panel-body p-4 sm:p-5 space-y-4 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Bed className="w-4 h-4 text-muted-foreground" />
              <span>Beds and ER resources</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Changes update the capacity shown to dispatchers.
            </p>
          </div>

          <div>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                status.divertStatus
                  ? 'bg-critical-soft border border-border text-critical'
                  : 'bg-ready-soft border border-border text-ready'
              }`}
            >
              {status.divertStatus ? (
                <>
                  <AlertOctagon className="w-4 h-4 text-critical" />
                  <span>Diverting patients</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-ready" />
                  <span>Accepting patients</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Capacity filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted p-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-semibold text-foreground">Capacity watch</div>
            <p className="mt-1 text-xs text-muted-foreground">Filter resources that need attention before the next inbound patient.</p>
          </div>
          <div className="flex gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Filter hospital capacity resources">
            {(['all', 'ready', 'attention'] as const).map((filter) => (
              <button
                key={filter}
                aria-pressed={capacityFilter === filter}
                onClick={() => setCapacityFilter(filter)}
                className={`rounded-md px-3 py-2 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  capacityFilter === filter
                    ? filter === 'attention'
                      ? 'bg-attention-soft text-attention'
                      : 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Capacity controllers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {/* 1. ICU Beds Controller */}
          <div className={`${showResource('beds') ? '' : 'hidden'} bg-muted border border-border p-4 rounded-xl space-y-3  flex flex-col justify-between`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">
                Live ICU beds
              </span>
              <div className="flex items-center gap-2">
                <span className={`rounded px-2 py-1 text-xs font-semibold ${resourceStatus.beds === 'attention' ? 'bg-attention-soft text-attention' : 'bg-ready-soft text-ready'}`}>
                  {resourceStatus.beds === 'attention' ? 'Attention' : 'Ready'}
                </span>
                <Bed className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                aria-label="Decrease ICU beds"
                onClick={() => updateHospitalBeds(hospital.id, -1)}
                disabled={hospital.icuBedsAvailable <= 0}
                className="w-8 h-8 shrink-0 rounded-lg bg-white hover:bg-muted disabled:opacity-30 flex items-center justify-center text-foreground transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span className="text-2xl font-semibold text-foreground">
                {hospital.icuBedsAvailable}
              </span>

              <button
                aria-label="Increase ICU beds"
                onClick={() => updateHospitalBeds(hospital.id, 1)}
                className="w-8 h-8 shrink-0 rounded-lg bg-foreground hover:bg-slate-700 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              {hospital.icuBedsAvailable <= 2 ? 'Low capacity' : 'Capacity available'}
            </p>
          </div>

          {/* 2. Liquid Oxygen Supply Toggle */}
          <div className={`${showResource('oxygen') ? '' : 'hidden'} bg-muted border border-border p-4 rounded-xl space-y-3  flex flex-col justify-between`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">
                Oxygen plant
              </span>
              <div className="flex items-center gap-2">
                <span className={`rounded px-2 py-1 text-xs font-semibold ${resourceStatus.oxygen === 'attention' ? 'bg-attention-soft text-attention' : 'bg-ready-soft text-ready'}`}>
                  {resourceStatus.oxygen === 'attention' ? 'Attention' : 'Ready'}
                </span>
                <Wind className="w-4 h-4 text-ready" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span
                className={`text-xs font-semibold ${
                  hospital.oxygenAvailable ? 'text-ready' : 'text-critical'
                }`}
              >
                {hospital.oxygenAvailable ? '99.5% pure' : 'Refill needed'}
              </span>

              <button
                onClick={() => toggleHospitalOxygen(hospital.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  hospital.oxygenAvailable
                    ? 'bg-ready text-white'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {hospital.oxygenAvailable ? 'Active' : 'Offline'}
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Manifold pressure nominal
            </p>
          </div>

          {/* 3. Trauma Team Standby Toggle */}
          <div className={`${showResource('trauma') ? '' : 'hidden'} bg-muted border border-border p-4 rounded-xl space-y-3  flex flex-col justify-between`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">
                Trauma team standby
              </span>
              <div className="flex items-center gap-2">
                <span className={`rounded px-2 py-1 text-xs font-semibold ${resourceStatus.trauma === 'attention' ? 'bg-attention-soft text-attention' : 'bg-ready-soft text-ready'}`}>
                  {resourceStatus.trauma === 'attention' ? 'Attention' : 'Ready'}
                </span>
                <Flame className="w-4 h-4 text-attention" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span
                className={`text-xs font-semibold ${
                  status.traumaTeamStandby ? 'text-attention' : 'text-muted-foreground'
                }`}
              >
                {status.traumaTeamStandby ? 'Bay 1 ready' : 'Routine'}
              </span>

              <button
                onClick={() => toggleTraumaTeamStandby(hospital.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  status.traumaTeamStandby
                    ? 'bg-attention text-white'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {status.traumaTeamStandby ? 'Standby' : 'Down'}
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Trauma Lead on call
            </p>
          </div>

          {/* 4. Overload Diversion Toggle */}
          <div className={`${showResource('intake') ? '' : 'hidden'} bg-muted border border-border p-4 rounded-xl space-y-3  flex flex-col justify-between`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">
                Overload divert
              </span>
              <div className="flex items-center gap-2">
                <span className={`rounded px-2 py-1 text-xs font-semibold ${resourceStatus.intake === 'attention' ? 'bg-attention-soft text-attention' : 'bg-ready-soft text-ready'}`}>
                  {resourceStatus.intake === 'attention' ? 'Attention' : 'Ready'}
                </span>
                <AlertOctagon className="w-4 h-4 text-critical" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span
                className={`text-xs font-semibold ${
                  status.divertStatus ? 'text-critical' : 'text-muted-foreground'
                }`}
              >
                {status.divertStatus ? 'Diverting' : 'Open'}
              </span>

              <button
                onClick={() => toggleEmergencyDivert(hospital.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  status.divertStatus
                    ? 'bg-critical text-white'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {status.divertStatus ? 'Active' : 'Off'}
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Reroutes non-critical CAD
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
