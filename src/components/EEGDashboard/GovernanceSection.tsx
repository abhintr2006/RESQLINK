import React from 'react';
import { EEGMetrics } from '../../types';
import {
  ShieldCheck,
  FileCheck,
  Scale,
  Building,
} from 'lucide-react';

interface GovernanceSectionProps {
  metrics: EEGMetrics['governance'];
}

export const GovernanceSection: React.FC<GovernanceSectionProps> = ({ metrics }) => {
  return (
    <div className="space-y-4">
      {/* Governance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* DPDP Act Compliance */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">DPDP act 2023 compliance</span>
              <ShieldCheck className="w-4 h-4 text-ready" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ready">{metrics.dpdpConsentCompliancePct}%</span>
              <span className="text-xs text-muted-foreground">Data minimized</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Ephemeral location retention; zero citizen profiling
            </p>
          </div>
        </div>

        {/* Audit Trail Completeness */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">Audit trail completeness</span>
              <FileCheck className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-muted-foreground">{metrics.auditTrailCompletenessPct}%</span>
              <span className="text-xs text-muted-foreground">Hashed ledger</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Every trigger &amp; dispatch is cryptographically chained
            </p>
          </div>
        </div>

        {/* Algorithmic Bias Audit Score */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">Algorithmic bias audit</span>
              <Scale className="w-4 h-4 text-attention" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.algorithmicBiasAuditScorePct}%</span>
              <span className="text-xs text-ready font-semibold">Fair allocation</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Ward parity weighting mitigates spatial neglect
            </p>
          </div>
        </div>
      </div>

      {/* Institutional Accountability Mapping Matrix (Section 3.4.3) */}
      <div className="panel">
        <div className="panel-body p-4 space-y-3 bg-card">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-ready" />
              <h3 className="text-sm font-semibold text-foreground">
                Institutional accountability mapping (MeitY AI governance 2025)
              </h3>
            </div>
            <span className="text-xs text-muted-foreground">Sections 3.4.3 and 5.3</span>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed font-sans">
            To prevent opaque liability diffusion in AI emergency systems, responsibilities are mapped across 4 operational tiers:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-muted p-3 rounded-xl border border-border space-y-1">
              <div className="flex items-center justify-between">
                <strong className="text-foreground text-xs">1. Client Application &amp; UI Layer</strong>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded border border-border">
                  RESQLINK team
                </span>
              </div>
              <p className="text-muted-foreground text-xs font-sans">
                Accessible zero-barrier SOS triggers, offline caching, high-contrast usability, and DPDP consent telemetry.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border space-y-1">
              <div className="flex items-center justify-between">
                <strong className="text-foreground text-xs">2. AI Dispatch &amp; Geolocation Engine</strong>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded border border-border">
                  Algorithm and MeitY
                </span>
              </div>
              <p className="text-muted-foreground text-xs font-sans">
                Location-Lock dual verification, ward equity weighting, bias mitigation across BBMP wards, and triage scoring.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border space-y-1">
              <div className="flex items-center justify-between">
                <strong className="text-foreground text-xs">3. Third-Party Telecom &amp; Maps Gateway</strong>
                <span className="text-xs text-attention bg-attention-soft px-2 py-1 rounded border border-border">
                  Carrier sla (Twilio)
                </span>
              </div>
              <p className="text-muted-foreground text-xs font-sans">
                Contractual carrier uptime for 2G SMS delivery and GNSS geocoding resolution with automatic network fallback.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border space-y-1">
              <div className="flex items-center justify-between">
                <strong className="text-foreground text-xs">4. First Responders &amp; Hospital Trauma</strong>
                <span className="text-xs text-ready bg-ready-soft px-2 py-1 rounded border border-border">
                  108 fleet and ER
                </span>
              </div>
              <p className="text-muted-foreground text-xs font-sans">
                Physical ambulance navigation, ALS paramedic clinical protocols on-scene, and ER trauma bed admissions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
