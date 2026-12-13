import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import { useTranslation } from '../../i18n';
import { CitizenSOSView } from '../CitizenApp/CitizenSOSView';
import { DigitalHealthCard } from './DigitalHealthCard';
import { NearbyHospitalDirectory } from './NearbyHospitalDirectory';
import { PatientHistoryView } from './PatientHistoryView';
import {
  AlertOctagon,
  CreditCard,
  Building2,
  Clock,
  HeartPulse,
} from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const { activeAlert, patientProfile } = useResqLink();
  const { t } = useTranslation();
  const [patientTab, setPatientTab] = useState<'sos' | 'healthCard' | 'hospitals' | 'history'>('sos');

  const tabs = [
    {
      id: 'sos' as const,
      label: t('patient.tab_sos', 'Emergency SOS'),
      icon: AlertOctagon,
      badge: activeAlert ? 'Active' : undefined,
    },
    {
      id: 'healthCard' as const,
      label: t('patient.tab_health_card', 'Health card'),
      icon: CreditCard,
    },
    {
      id: 'hospitals' as const,
      label: t('patient.tab_hospitals', 'Nearby ER and ICU beds'),
      icon: Building2,
    },
    {
      id: 'history' as const,
      label: t('patient.tab_history', 'Emergency history'),
      icon: Clock,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-3">
      <section className="panel flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <HeartPulse className="size-5 text-muted-foreground" />
          <div>
            <h2 className="text-base">{patientProfile.name || t('patient.hero_title', 'Patient details')}</h2>
            <p className="text-sm text-muted-foreground">ABHA ID · <bdi>{patientProfile.abhaId}</bdi></p>
          </div>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:block">Demo patient · 108 CAD</span>
      </section>

      <div className="portal-tabs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = patientTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setPatientTab(tab.id)}
              aria-pressed={isActive}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-2 py-1 bg-attention-soft text-foreground text-xs font-semibold rounded">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Tab Surface */}
      <div className="min-w-0">
        {patientTab === 'sos' && <CitizenSOSView />}
        {patientTab === 'healthCard' && <DigitalHealthCard />}
        {patientTab === 'hospitals' && <NearbyHospitalDirectory />}
        {patientTab === 'history' && <PatientHistoryView />}
      </div>
    </div>
  );
};
