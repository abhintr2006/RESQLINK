import React from 'react';
import {
  FileText,
  GraduationCap,
  Layers,
  BookOpen,
} from 'lucide-react';

export const AboutPaperView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Paper Header */}
      <div className="panel">
        <div className="panel-body p-5 sm:p-6 space-y-4 bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2 text-critical font-semibold text-sm">
              <GraduationCap className="w-4 h-4" />
              <span>KS School of Engineering and Management (KSSEM), Bengaluru</span>
            </div>
            <span className="text-sm text-muted-foreground">
              Contact · abhintr13@gmail.com
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-foreground leading-tight">
              RESQLINK: An AI-Powered Citizen-Centric Emergency Assistance and Dispatch System &ndash; Evaluating Equity, Efficacy and Governance in Urban India
            </h1>
            <p className="text-sm text-muted-foreground mt-2 font-sans leading-relaxed">
              <strong className="text-foreground">Authors:</strong> G Pavan Kumar¹, Ajith G², Amir Rasheed³, Pavan M J⁴ <br />
              <strong className="text-foreground">Faculty Guide:</strong> Nayana H P, MBA (Ph.D), Department of Computer Science and Business Systems, KSSEM Kanakapura Road, Bengaluru 560109 India
            </p>
          </div>

          {/* Abstract Box */}
          <div className="bg-muted p-4 rounded-xl border border-border space-y-2">
            <div className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>Abstract summary</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed font-sans">
              Bengaluru’s emergency-response network struggles with traffic congestion and connectivity dead zones. RESQLINK bridges this gap through an AI-powered mobile web application that captures exact citizen GPS locations, stabilizes coordinates with a dual-reading Location-Lock Safety Protocol, routes to nearest responders, updates a real-time CAD dashboard, and falls back to Twilio SMS when broadband data is unavailable. The paper formalizes the <strong className="text-foreground">Equity, Efficacy, and Governance (EEG)</strong> framework to evaluate emergency AI for urban India in alignment with UN SDG 3, SDG 11, and MeitY AI Guidelines.
            </p>
          </div>
        </div>
      </div>

      {/* 6 Architectural Components (Section 3.3) */}
      <div className="panel">
        <div className="panel-body p-5 space-y-3 bg-card">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <Layers className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">
              System architecture · Sections 3.3 and 4.1
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="bg-muted p-3 rounded-xl border border-border">
              <strong className="text-critical block mb-1">1. Client Application Layer</strong>
              <p className="text-muted-foreground font-sans text-sm">
                Zero-learning-curve 1-tap SOS trigger with high-contrast UI, multilingual voice prompts (Kannada, Hindi, English), and DPDP Act 2023 compliance.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border">
              <strong className="text-muted-foreground block mb-1">2. Geolocation Engine</strong>
              <p className="text-muted-foreground font-sans text-sm">
                Acquires phone GPS hardware coordinates with automatic fallback to cellular tower triangulation and WiFi network estimation when GPS is weak.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border">
              <strong className="text-attention block mb-1">3. Location-Lock Safety Protocol</strong>
              <p className="text-muted-foreground font-sans text-sm">
                Samples multiple consecutive GPS fixes within a strict delta threshold (&lt;15m) before locking, rejecting false triggers from signal jitter.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border">
              <strong className="text-ready block mb-1">4. AI-Assisted Dispatch Engine</strong>
              <p className="text-muted-foreground font-sans text-sm">
                Matches nearest available ALS/BLS ambulances based on distance, traffic speed, trauma center ICU capacity, and peripheral ward equity weighting.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border">
              <strong className="text-muted-foreground block mb-1">5. Real-Time Status Layer</strong>
              <p className="text-muted-foreground font-sans text-sm">
                4-stage status progression (Alerting &rarr; Confirmed &rarr; Dispatched &rarr; En Route) synchronized over WebSocket to citizen and CAD dashboard.
              </p>
            </div>

            <div className="bg-muted p-3 rounded-xl border border-border">
              <strong className="text-muted-foreground block mb-1">6. Twilio SMS Fallback Channel</strong>
              <p className="text-muted-foreground font-sans text-sm">
                Transmits compressed 160-char SMS payloads over GSM 2G towers when mobile data fails, guaranteeing zero-broadband emergency reach.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Citations & Governance References */}
      <div className="panel">
        <div className="panel-body p-5 space-y-3 bg-card">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <FileText className="w-4 h-4 text-ready" />
            <h2 className="text-sm font-semibold text-foreground">
              Research and governance references
            </h2>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground divide-y divide-slate-800/80 font-sans">
            <p className="pt-2">
              <strong className="text-foreground">Jesus et al. (2024):</strong> <em>Detectability of emergency management systems in smart cities under common cause failures.</em> Sensors 24(9). Grounding for dual-channel (Data + SMS) redundancy.
            </p>
            <p className="pt-2">
              <strong className="text-foreground">Assoul et al. (2024):</strong> <em>A comprehensive system architecture using field gate arrays technology and edge computing.</em> ParadigmPlus 5(2).
            </p>
            <p className="pt-2">
              <strong className="text-foreground">Arora et al. (2026):</strong> <em>Rural–urban digital divide: Evidence from states.</em> Int. J. Finance &amp; Economics. Grounding for 2G SMS accessibility in urban fringe zones.
            </p>
            <p className="pt-2">
              <strong className="text-foreground">MeitY Government of India (2025):</strong> <em>India AI governance guidelines: Enabling trusted AI innovation.</em> Grounding for 'Understandable by Design', 'People First', and audit traceability.
            </p>
            <p className="pt-2">
              <strong className="text-foreground">DPDP Act (2023):</strong> <em>Digital Personal Data Protection Act, 2023.</em> Grounding for data minimization and ephemeral emergency location tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
