import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import { EquitySection } from './EquitySection';
import { EfficacySection } from './EfficacySection';
import { GovernanceSection } from './GovernanceSection';
import { AuditLogViewer } from './AuditLogViewer';
import {
  Scale,
  Zap,
  ShieldCheck,
  FileText,
} from 'lucide-react';

export const EEGDashboard: React.FC = () => {
  const { eegMetrics, auditLogs } = useResqLink();
  const [activeSubTab, setActiveSubTab] = useState<'equity' | 'efficacy' | 'governance' | 'logs'>('equity');

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Top EEG Framework Header */}
      <section className="space-y-2 pt-2">
        <h2 className="text-xl">Equity, efficacy and governance</h2>
        <p className="text-sm text-muted-foreground">Bengaluru Urban · KSSEM research, section 3.4 · UN SDG 3 and 11</p>
      </section>

      {/* Navigation Sub-Tabs */}
      <div className="portal-tabs">
        <button
          onClick={() => setActiveSubTab('equity')}
          aria-pressed={activeSubTab === 'equity'}
        >
          <Scale className="w-4 h-4" />
          <span>Equity</span>
        </button>

        <button
          onClick={() => setActiveSubTab('efficacy')}
          aria-pressed={activeSubTab === 'efficacy'}
        >
          <Zap className="w-4 h-4" />
          <span>Efficacy</span>
        </button>

        <button
          onClick={() => setActiveSubTab('governance')}
          aria-pressed={activeSubTab === 'governance'}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Governance</span>
        </button>

        <button
          onClick={() => setActiveSubTab('logs')}
          aria-pressed={activeSubTab === 'logs'}
        >
          <FileText className="w-4 h-4" />
          <span>Audit log ({auditLogs.length})</span>
        </button>
      </div>

      {/* Sub-tab Content */}
      <div className="duration-150">
        {activeSubTab === 'equity' && <EquitySection metrics={eegMetrics.equity} />}
        {activeSubTab === 'efficacy' && <EfficacySection metrics={eegMetrics.efficacy} />}
        {activeSubTab === 'governance' && <GovernanceSection metrics={eegMetrics.governance} />}
        {activeSubTab === 'logs' && <AuditLogViewer logs={auditLogs} />}
      </div>
    </div>
  );
};
