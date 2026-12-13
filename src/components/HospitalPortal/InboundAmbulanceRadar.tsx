import React from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import {
  Truck,
  Phone,
  AlertTriangle,
  HeartPulse,
  Activity,
  CheckCircle2,
  Clock,
  Flame,
  Radio,
  Siren,
} from 'lucide-react';

export const InboundAmbulanceRadar: React.FC = () => {
  const {
    activeAlert,
    selectedHospitalId,
    hospitals,
    acknowledgeHospitalInbound,
    prepareTraumaBay,
    acceptAndDispatch,
  } = useResqLink();

  const currentHospital = hospitals.find((h) => h.id === selectedHospitalId) || hospitals[0];

  const isAwaitingDispatch = activeAlert?.status === 'AWAITING_DISPATCH';

  const isInbound =
    activeAlert &&
    (activeAlert.status === 'DISPATCHED' ||
      activeAlert.status === 'EN_ROUTE' ||
      activeAlert.status === 'ON_SCENE');

  return (
    <div className="panel">
      <div className="panel-body p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-3">
            <div className="text-muted-foreground">
              <Radio className="w-4 h-4" />

            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">Inbound ambulances</h2>
                {isAwaitingDispatch && (
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-attention text-white">
                    Awaiting dispatch
                  </span>
                )}
                {isInbound && (
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-critical text-white">
                    Incoming transport
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Simulated arrivals at <strong className="text-foreground">{currentHospital.name}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground bg-muted border border-border px-3 py-1 rounded-xl">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span>Demo data</span>
          </div>
        </div>

        {/* ── Phase 1: Incident awaiting hospital acceptance ── */}
        {isAwaitingDispatch && activeAlert ? (
          <div className="bg-muted border border-border rounded-xl p-4 sm:p-5 space-y-4 relative overflow-hidden">


            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-attention text-white">
                    {activeAlert.shortCode}
                  </span>
                  <h3 className="text-base font-semibold text-foreground">
                    {activeAlert.category.replace('_', ' ')}
                  </h3>
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-attention-soft text-attention border border-border">
                    {activeAlert.aiTriage.urgencyLevel.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Citizen: <strong className="text-foreground">{activeAlert.citizenName || 'Verified Bengaluru Citizen'}</strong> &bull; Ward: <strong className="text-attention">{activeAlert.equityMetadata.wardName}</strong>
                </p>
                <p className="text-xs text-attention font-semibold flex items-center gap-2 mt-1">
                  <AlertTriangle className="w-4 h-4" />
                  Ambulance staged and ready — awaiting your confirmation to dispatch
                </p>
              </div>

              <div className="bg-attention-soft border border-attention px-4 py-2 rounded-xl text-center">
                <div className="text-xs font-semibold text-attention">Pre-staged ETA</div>
                <div className="text-2xl font-semibold text-foreground mt-1">
                  ~{activeAlert.estimatedArrivalMinutes} MIN
                </div>
              </div>
            </div>

            {/* Telemetry 3-Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-muted border border-border p-3 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Truck className="w-4 h-4 text-attention" /> Staged unit
                </span>
                <p className="font-semibold text-foreground text-xs">{activeAlert.assignedResponder?.name || 'ALS Mobile ICU'}</p>
                <p className="text-xs text-muted-foreground">
                  Veh: {activeAlert.assignedResponder?.vehicleNumber} &bull; Driver: {activeAlert.assignedResponder?.driverName}
                </p>
                <a
                  href={`tel:${activeAlert.assignedResponder?.contactNumber}`}
                  className="inline-flex items-center gap-1 text-xs text-ready font-semibold hover:underline pt-1"
                >
                  <Phone className="w-4 h-4" /> Call Paramedic Crew
                </a>
              </div>

              <div className="bg-muted border border-border p-3 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-attention" /> Pre-hospital AI triage
                </span>
                <p className="font-semibold text-attention text-xs">
                  Severity Score: {activeAlert.aiTriage.triageScore} / 100
                </p>
                <p className="text-xs text-muted-foreground">
                  Protocol: {activeAlert.aiTriage.suggestedALS ? 'ALS Mandated (Defib+O2)' : 'BLS Unit Sufficient'}
                </p>
              </div>

              <div className="bg-muted border border-border p-3 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-ready" /> On-scene protocol
                </span>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-sans">
                  {activeAlert.aiTriage.firstAidInstructions[0] || 'Airway secured; continuous cardiac telemetry enabled.'}
                </p>
              </div>
            </div>

            {/* Primary Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-3 flex-wrap">
                {/* PRIMARY — dispatches the ambulance */}
                <button
                  onClick={() => acceptAndDispatch(activeAlert.id)}
                  className="flex items-center gap-2 px-5 py-3 bg-attention hover:bg-foreground text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Siren className="w-4 h-4" />
                  <span>Accept and dispatch ambulance</span>
                </button>

                <button
                  onClick={() => acknowledgeHospitalInbound(activeAlert.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-ready hover:bg-foreground text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Acknowledge intake</span>
                </button>

                <button
                  onClick={() => prepareTraumaBay(activeAlert.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-critical hover:bg-foreground text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  <span>Pre-activate trauma bay</span>
                </button>
              </div>

              <span className="text-xs text-attention">
                Citizen is waiting — dispatch confirms ambulance en route
              </span>
            </div>
          </div>

        ) : isInbound && activeAlert ? (
          /* ── Phase 2: Ambulance dispatched / en route ── */
          <div className="bg-muted border border-border rounded-xl p-4 sm:p-5 space-y-4 relative overflow-hidden">


            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-critical text-white">
                    {activeAlert.shortCode}
                  </span>
                  <h3 className="text-base font-semibold text-foreground">
                    {activeAlert.category.replace('_', ' ')}
                  </h3>
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-critical-soft text-critical border border-border">
                    {activeAlert.aiTriage.urgencyLevel.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Citizen: <strong className="text-foreground">{activeAlert.citizenName || 'Verified Bengaluru Citizen'}</strong> &bull; Ward: <strong className="text-critical">{activeAlert.equityMetadata.wardName}</strong>
                </p>
              </div>

              <div className="bg-critical-soft border border-critical px-4 py-2 rounded-xl text-center">
                <div className="text-xs font-semibold text-critical">Estimated arrival</div>
                <div className="text-2xl font-semibold text-foreground mt-1">
                  ~{activeAlert.estimatedArrivalMinutes} MIN
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-muted border border-border p-3 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Truck className="w-4 h-4 text-critical" /> Assigned unit
                </span>
                <p className="font-semibold text-foreground text-xs">{activeAlert.assignedResponder?.name || 'ALS Mobile ICU'}</p>
                <p className="text-xs text-muted-foreground">
                  Veh: {activeAlert.assignedResponder?.vehicleNumber} &bull; Driver: {activeAlert.assignedResponder?.driverName}
                </p>
                <a
                  href={`tel:${activeAlert.assignedResponder?.contactNumber}`}
                  className="inline-flex items-center gap-1 text-xs text-ready font-semibold hover:underline pt-1"
                >
                  <Phone className="w-4 h-4" /> Call Paramedic Crew
                </a>
              </div>

              <div className="bg-muted border border-border p-3 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-attention" /> Pre-hospital AI triage
                </span>
                <p className="font-semibold text-attention text-xs">
                  Severity Score: {activeAlert.aiTriage.triageScore} / 100
                </p>
                <p className="text-xs text-muted-foreground">
                  Protocol: {activeAlert.aiTriage.suggestedALS ? 'ALS Mandated (Defib+O2)' : 'BLS Unit Sufficient'}
                </p>
              </div>

              <div className="bg-muted border border-border p-3 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-ready" /> On-scene protocol
                </span>
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-sans">
                  {activeAlert.aiTriage.firstAidInstructions[0] || 'Airway secured; continuous cardiac telemetry enabled.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => acknowledgeHospitalInbound(activeAlert.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-ready hover:bg-foreground text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Acknowledge intake</span>
                </button>

                <button
                  onClick={() => prepareTraumaBay(activeAlert.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-critical hover:bg-foreground text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  <span>Pre-activate trauma bay</span>
                </button>
              </div>

              <span className="text-xs text-muted-foreground">
                Auto-synchronized with Bengaluru Metro CAD
              </span>
            </div>
          </div>

        ) : (
          /* ── Idle state ── */
          <div className="py-4 text-center">
            <h3 className="text-sm">No ambulances en route</h3>
            <p className="mt-1 text-sm text-muted-foreground">Arrivals will appear here when dispatch assigns an ambulance to this hospital.</p>
          </div>
        )}
      </div>
    </div>
  );
};
