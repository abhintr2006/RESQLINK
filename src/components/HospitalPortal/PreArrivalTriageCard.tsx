import React from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import {
  FileText,
  HeartPulse,
  AlertTriangle,
  Activity,
} from 'lucide-react';

export const PreArrivalTriageCard: React.FC = () => {
  const { activeAlert, hospitalAdmissions, patientProfile } = useResqLink();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left: Pre-Arrival Telemetry & Patient Profile Brief */}
      <div className="panel">
        <div className="panel-body p-4 sm:p-5 space-y-4 bg-card">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-3">
              <HeartPulse className="w-4 h-4 text-critical" />
              <h3 className="text-xs font-semibold text-foreground">
                Pre-arrival biometrics (DPDP-decrypted)
              </h3>
            </div>
            <span className="text-xs font-semibold text-ready bg-ready-soft border border-border px-2 py-1 rounded">
              ABHA synced
            </span>
          </div>

          {activeAlert ? (
            <div className="space-y-4">
              {/* Vitals Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-muted border border-border p-3 rounded-xl">
                  <span className="text-xs font-semibold text-muted-foreground">Blood group</span>
                  <p className="text-base font-semibold text-critical mt-1">{patientProfile.bloodGroup}</p>
                </div>

                <div className="bg-muted border border-border p-3 rounded-xl">
                  <span className="text-xs font-semibold text-muted-foreground">Triage priority</span>
                  <p className="text-base font-semibold text-attention mt-1">
                    {activeAlert.aiTriage.urgencyLevel.split('_')[0]}
                  </p>
                </div>

                <div className="bg-muted border border-border p-3 rounded-xl">
                  <span className="text-xs font-semibold text-muted-foreground">Organ donor</span>
                  <p className="text-base font-semibold text-ready mt-1">
                    {patientProfile.organDonor ? 'Registered' : 'No'}
                  </p>
                </div>
              </div>

              {/* Critical Red Flag Allergies */}
              <div className="bg-critical-soft border border-border p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-critical text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-critical" />
                  <span>Critical ER warning: known allergies</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {patientProfile.allergies.map((allergy) => (
                    <span
                      key={allergy}
                      className="px-3 py-1 rounded-lg bg-critical-soft border border-border text-critical text-xs font-semibold"
                    >
                      {allergy}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pre-Hospital Care Protocols */}
              <div className="bg-muted border border-border p-4 rounded-xl space-y-2 text-xs">
                <div className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-muted-foreground" />
                  <span>Active on-scene first-aid protocols</span>
                </div>
                <ul className="space-y-2 text-muted-foreground font-sans">
                  {activeAlert.aiTriage.firstAidInstructions.map((inst, i) => (
                    <li key={i} className="flex items-start gap-2 bg-muted p-2 rounded-lg border border-border">
                      <span className="w-4 h-4 rounded bg-muted text-critical text-xs flex items-center justify-center font-semibold mt-1 shrink-0 border border-border">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed text-xs">{inst}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Awaiting inbound emergency transfer to stream telemetry
            </div>
          )}
        </div>
      </div>

      {/* Right: Hospital ER Admission Log */}
      <div className="panel">
        <div className="panel-body p-4 sm:p-5 space-y-4 bg-card">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-xs font-semibold text-foreground">
                ER admission log
              </h3>
            </div>
            <span className="text-xs text-muted-foreground font-semibold">Past 24h audit</span>
          </div>

          <div className="space-y-3">
            {hospitalAdmissions.map((record) => (
              <div
                key={record.id}
                className="bg-muted border border-border p-3 rounded-xl flex items-center justify-between gap-3 text-xs hover:border-border transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground text-xs">{record.patientName}</span>
                    <span className="px-2 py-1 rounded text-xs font-semibold bg-muted border border-border text-muted-foreground">
                      {record.category.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="text-muted-foreground font-medium">{record.bedAssigned}</span>
                    <span>&bull;</span>
                    <span>{record.doctorInCharge}</span>
                  </div>
                </div>

                <div className="text-end shrink-0">
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-ready-soft border border-border text-ready">
                    {record.status}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">{record.arrivedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
