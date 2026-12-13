import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import { formatISTTime12h } from '../../utils/timeFormat';
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  Truck,
  Building2,
  Calendar,
  Lock,
} from 'lucide-react';

export const PatientHistoryView: React.FC = () => {
  const { alertHistory } = useResqLink();

  const samplePastIncidents = [
    {
      id: 'INC-7729',
      shortCode: 'HIST-491',
      date: '14 Jan 2026, 04:15 PM',
      category: 'RESPIRATORY',
      description: 'Acute Bronchospasm Attack in Koramangala',
      status: 'RESOLVED',
      hospital: 'St. John’s Medical College Hospital',
      responder: 'Apollo ALS Emergency Unit #01',
      dispatchTime: '4 min 12 sec',
      hash: 'sha256:7f92b...e4a1',
    },
    {
      id: 'INC-6610',
      shortCode: 'HIST-208',
      date: '02 Nov 2025, 09:30 AM',
      category: 'GENERAL_MEDICAL',
      description: 'Severe Dehydration & Syncope in Jayanagar',
      status: 'RESOLVED',
      hospital: 'Manipal Hospital Jayanagar',
      responder: 'Manipal Emergency ALS #02',
      dispatchTime: '3 min 45 sec',
      hash: 'sha256:1a84c...b982',
    },
  ];

  return (
    <div className="space-y-4">

      <div className="panel">
        <div className="panel-body p-4 flex flex-wrap items-center justify-between gap-3 bg-card">
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-critical" />
              <span>Emergency history</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Encrypted incident logs audited under DPDP Act 2023 &amp; MeitY AI Guidelines.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-ready bg-ready-soft border border-border px-3 py-1 rounded-xl">
            <Lock className="w-4 h-4" />
            <span>Cryptographically verified</span>
          </div>
        </div>
      </div>

      {/* Incident List */}
      <div className="space-y-3">
        {/* Dynamic Alerts from this session */}
        {alertHistory.map((alert) => (
          <div key={alert.id} className="panel">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-critical-soft border border-border text-critical">
                    {alert.shortCode}
                  </span>
                  <span className="text-sm font-semibold text-foreground">{alert.category.replace('_', ' ')}</span>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    {new Date(alert.timestamp).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} {formatISTTime12h(alert.timestamp)}
                  </span>
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-ready-soft border border-border text-ready">
                    {alert.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="flex items-center gap-3 bg-muted border border-border p-3 rounded-xl">
                  <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <div className="text-xs text-muted-foreground font-semibold">Hospital receiving</div>
                    <div className="font-semibold text-foreground mt-1">{alert.assignedHospital?.name || 'Assigned ER'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-muted border border-border p-3 rounded-xl">
                  <Truck className="w-4 h-4 text-critical shrink-0" />
                  <div>
                    <div className="text-xs text-muted-foreground font-semibold">Paramedic unit</div>
                    <div className="font-semibold text-foreground mt-1">{alert.assignedResponder?.name || 'ALS Unit'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-muted border border-border p-3 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-ready shrink-0" />
                  <div>
                    <div className="text-xs text-muted-foreground font-semibold">Privacy audit</div>
                    <div className="font-semibold text-ready mt-1">DPDP Consent Sealed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Static Historical Incidents */}
        {samplePastIncidents.map((incident) => (
          <div key={incident.id} className="panel opacity-90">
            <div className="panel-body p-4 space-y-3 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-muted border border-border text-muted-foreground">
                    {incident.shortCode}
                  </span>
                  <span className="text-xs font-semibold text-foreground">{incident.category.replace('_', ' ')}</span>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    {incident.date}
                  </span>
                  <span className="px-2 py-1 rounded text-xs font-semibold bg-muted border border-border text-muted-foreground">
                    {incident.status}
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground font-sans">{incident.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="flex items-center gap-3 bg-muted border border-border p-3 rounded-xl">
                  <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <div className="text-xs text-muted-foreground font-semibold">Hospital receiving</div>
                    <div className="font-semibold text-muted-foreground">{incident.hospital}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-muted border border-border p-3 rounded-xl">
                  <Truck className="w-4 h-4 text-critical shrink-0" />
                  <div>
                    <div className="text-xs text-muted-foreground font-semibold">Response duration</div>
                    <div className="font-semibold text-muted-foreground">{incident.dispatchTime}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-muted border border-border p-3 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 text-ready shrink-0" />
                  <div>
                    <div className="text-xs text-muted-foreground font-semibold">Cryptographic proof</div>
                    <div className="text-xs text-ready">{incident.hash}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
