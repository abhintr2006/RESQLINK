import React from 'react';
import { EEGMetrics } from '../../types';
import {
  Timer,
  Crosshair,
  ShieldAlert,
  Radio,
  Table as TableIcon,
} from 'lucide-react';

interface EfficacySectionProps {
  metrics: EEGMetrics['efficacy'];
}

export const EfficacySection: React.FC<EfficacySectionProps> = ({ metrics }) => {
  return (
    <div className="space-y-4">
      {/* Efficacy KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* SOS-to-Confirmation Latency */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">SOS-to-confirm latency</span>
              <Timer className="w-4 h-4 text-ready" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ready">{metrics.avgSosToConfirmSeconds}s</span>
              <span className="text-xs text-critical line-through">vs 195s (Voice 108)</span>
            </div>
            <p className="text-xs text-muted-foreground">
              <strong className="text-ready">23x faster</strong> dispatch confirmation than verbal 108 CAD
            </p>
          </div>
        </div>

        {/* GPS Acquisition Mean */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">GNSS acquisition mean</span>
              <Crosshair className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.gpsAcquisitionMeanSeconds}s</span>
              <span className="text-xs text-muted-foreground">Accuracy &lt;15m</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Dual-lock temporal GNSS stabilization
            </p>
          </div>
        </div>

        {/* False Dispatch Rejection Rate */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">False alarm rejection</span>
              <ShieldAlert className="w-4 h-4 text-attention" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.falseDispatchRejectionRatePct}%</span>
              <span className="text-xs text-ready font-semibold">Protected</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Rejects accidental taps &amp; coordinate jitter
            </p>
          </div>
        </div>

        {/* SMS Fallback Reliability */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">2G SMS reliability</span>
              <Radio className="w-4 h-4 text-critical" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.smsFallbackDeliverySuccessPct}%</span>
              <span className="text-xs text-muted-foreground">Twilio gateway</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Tested under simulated 2G conditions
            </p>
          </div>
        </div>
      </div>

      {/* TABLE 1 BENCHMARK COMPARISON from Research Paper */}
      <div className="panel">
        <div className="panel-body p-4 space-y-3 bg-card">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <TableIcon className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">
                Table 1: qualitative comparison of RESQLINK vs traditional CAD platforms
              </h3>
            </div>
            <span className="text-xs text-muted-foreground">Paper section 5.1</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-muted border-b border-border text-muted-foreground text-xs">
                  <th className="p-3">Dimension</th>
                  <th className="p-3">Dispatcher-facing CAD (traditional 108)</th>
                  <th className="p-3 text-ready font-semibold">RESQLINK (proposed AI system)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-muted-foreground text-xs">
                <tr className="hover:bg-muted">
                  <td className="p-3 font-semibold text-foreground">Trigger Point</td>
                  <td className="p-3 text-muted-foreground">Requires voice call to operator; prone to panic delay</td>
                  <td className="p-3 text-ready font-medium bg-ready-soft">Single-tap citizen-initiated SOS from mobile / web</td>
                </tr>
                <tr className="hover:bg-muted">
                  <td className="p-3 font-semibold text-foreground">Location Capture</td>
                  <td className="p-3 text-muted-foreground">Verbal address description; inaccurate in unfamiliar/stressful zones</td>
                  <td className="p-3 text-ready font-medium bg-ready-soft">Automated GPS capture with fallback and location-lock verification</td>
                </tr>
                <tr className="hover:bg-muted">
                  <td className="p-3 font-semibold text-foreground">Low-Connectivity Behaviour</td>
                  <td className="p-3 text-muted-foreground">Not addressed at citizen app layer; relies on active voice channel</td>
                  <td className="p-3 text-ready font-medium bg-ready-soft">SMS-based fallback dispatch via Twilio Gateway</td>
                </tr>
                <tr className="hover:bg-muted">
                  <td className="p-3 font-semibold text-foreground">Accessibility Focus</td>
                  <td className="p-3 text-muted-foreground">General public dispatcher-mediated; difficult for speech/hearing-impaired</td>
                  <td className="p-3 text-ready font-medium bg-ready-soft">Zero-learning-curve interface with multilingual voice guidance (EN/KN/HI)</td>
                </tr>
                <tr className="hover:bg-muted">
                  <td className="p-3 font-semibold text-foreground">Accountability &amp; Traceability</td>
                  <td className="p-3 text-muted-foreground">Varies by vendor; fragmented voice logs</td>
                  <td className="p-3 text-ready font-medium bg-ready-soft">Built-in cryptographically hashed timestamped audit trail</td>
                </tr>
                <tr className="hover:bg-muted">
                  <td className="p-3 font-semibold text-foreground">Equity &amp; Governance Evaluation</td>
                  <td className="p-3 text-muted-foreground">Not formalized; no digital divide tracking</td>
                  <td className="p-3 text-ready font-medium bg-ready-soft">Structured EEG Framework aligned with MeitY AI Guidelines &amp; DPDP 2023</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
