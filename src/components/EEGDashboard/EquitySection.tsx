import React from 'react';
import { EEGMetrics, LanguageCode } from '../../types';
import { LANGUAGE_MAP } from '../../i18n';
import {
  Users,
  Smartphone,
  Languages,
  MapPin,
  HeartHandshake,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';

interface EquitySectionProps {
  metrics: EEGMetrics['equity'];
}

export const EquitySection: React.FC<EquitySectionProps> = ({ metrics }) => {
  return (
    <div className="space-y-4">
      {/* Equity KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* 2G vs 5G Access Parity */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">2G/5G access parity</span>
              <Smartphone className="w-4 h-4 text-ready" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.accessParity2Gvs5G.rate2G}%</span>
              <span className="text-xs text-muted-foreground">2G success</span>
            </div>
            <p className="text-xs text-muted-foreground">
              5G: <strong className="text-foreground">{metrics.accessParity2Gvs5G.rate5G}%</strong> &bull; Parity Gap: &lt;2.6%
            </p>
          </div>
        </div>

        {/* Peripheral Ward Coverage */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">Outer ward coverage</span>
              <MapPin className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.peripheralWardCoverageRate}%</span>
              <span className="text-xs text-ready font-semibold">High equity</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Kanakapura Rd, Kengeri, Peri-urban
            </p>
          </div>
        </div>

        {/* Vulnerable Demographic Coverage */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">Vulnerable access</span>
              <HeartHandshake className="w-4 h-4 text-critical" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{metrics.vulnerableUserSuccessRate}%</span>
              <span className="text-xs text-muted-foreground">1-tap pass</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Elderly &amp; motor-impaired unassisted
            </p>
          </div>
        </div>

        {/* Affordability Burden */}
        <div className="panel">
          <div className="panel-body p-4 space-y-2 bg-card">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span className="font-semibold text-xs">Citizen cost burden</span>
              <TrendingUp className="w-4 h-4 text-attention" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ready">₹0.00</span>
              <span className="text-xs text-muted-foreground">Per SOS</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Toll-free 108 CAD sponsored gateway
            </p>
          </div>
        </div>
      </div>

      {/* Language Breakdown & Research Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Language Distribution */}
        <div className="panel">
          <div className="panel-body p-4 space-y-3 bg-card">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-foreground">
                  Language and literacy · Section 3.4.1
                </h3>
              </div>
              <span className="text-xs text-muted-foreground">Audio + icons</span>
            </div>

            <div className="space-y-3 text-xs">
              {Object.entries(metrics.multiLanguageUsagePct)
                .sort(([, a], [, b]) => (b ?? 0) - (a ?? 0))
                .map(([code, pct], idx) => {
                  const info = LANGUAGE_MAP[code as LanguageCode];
                  const barColor = idx === 0 ? 'bg-action' : 'bg-slate-500';
                  const displayName = info
                    ? `${info.nativeName} (${info.name})`
                    : code.toUpperCase();
                  return (
                    <div key={code}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground font-semibold">{displayName}</span>
                        <span className="font-medium">{pct}%</span>
                      </div>
                      <div className="w-full bg-muted h-2 rounded-full overflow-hidden border border-border">
                        <div
                          className={`${barColor} h-full rounded-full`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Digital Divide Mitigation */}
        <div className="panel">
          <div className="panel-body p-4 space-y-3 bg-card">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Users className="w-4 h-4 text-critical" />
              <h3 className="text-sm font-semibold text-foreground">
                Access on slower networks (Arora et al. 2026)
              </h3>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed font-sans">
              People using a feature phone or a weak data connection can use the SMS fallback.
            </p>

            <div className="space-y-2 text-xs font-sans">
              <div className="flex items-start gap-2 bg-muted p-3 rounded-xl border border-border">
                <CheckCircle className="w-4 h-4 text-ready shrink-0 mt-1" />
                <span><strong className="text-foreground">Twilio SMS</strong> carries the request when mobile data is unavailable.</span>
              </div>
              <div className="flex items-start gap-2 bg-muted p-3 rounded-xl border border-border">
                <CheckCircle className="w-4 h-4 text-ready shrink-0 mt-1" />
                <span><strong className="text-foreground">High contrast</strong> helps people with low vision find the SOS button.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
