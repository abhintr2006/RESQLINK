import React from 'react';
import {
  ShieldCheck,
  Lock,
  Trash2,
  Check,
  X,
  FileCheck2,
} from 'lucide-react';
import { useTranslation } from '../../i18n';

interface DPDPNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DPDPNoticeModal: React.FC<DPDPNoticeModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 duration-200">
      <div role="dialog" aria-modal="true" aria-labelledby="dpdp-heading" className="panel max-w-lg w-full max-h-[90dvh] overflow-y-auto">
        <div className="panel-body overflow-hidden">
          {/* Modal Header */}
          <div className="bg-card p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 shrink-0 rounded-xl bg-ready-soft border border-border flex items-center justify-center text-ready">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 id="dpdp-heading" className="font-semibold text-base">
                  {t('dpdp.title', 'DPDP Act 2023 notice')}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {t('dpdp.subtitle', 'MeitY ‘Understandable by Design’ Statutory Notice')}
                </p>
              </div>
            </div>

            <button
              aria-label="Close privacy notice"
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-white hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="p-5 space-y-4 text-xs text-muted-foreground">
            <p className="leading-relaxed font-sans text-muted-foreground">
              {t('dpdp.intro', 'In strict adherence to the Digital Personal Data Protection (DPDP) Act, 2023 and the MeitY National AI Governance Guidelines (2025), RESQLINK protects citizen privacy in emergency situations:')}
            </p>

            <div className="space-y-2">
              <div className="flex items-start gap-3 bg-muted p-3 rounded-xl border border-border">
                <Lock className="w-4 h-4 text-ready shrink-0 mt-1" />
                <div>
                  <strong className="text-foreground block text-xs mb-1">
                    {t('dpdp.item1_title', '1. Data minimization')}
                  </strong>
                  <span className="text-xs text-muted-foreground">
                    {t('dpdp.item1_desc', 'Only real-time GPS coordinates and chosen emergency type are processed. Zero background telemetry or contact harvesting.')}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-muted p-3 rounded-xl border border-border">
                <Trash2 className="w-4 h-4 text-critical shrink-0 mt-1" />
                <div>
                  <strong className="text-foreground block text-xs mb-1">
                    {t('dpdp.item2_title', '2. Data retention and deletion')}
                  </strong>
                  <span className="text-xs text-muted-foreground">
                    {t('dpdp.item2_desc', 'Live GPS tracking stream is active strictly during dispatch, then cryptographically archived into an anonymized ledger.')}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-muted p-3 rounded-xl border border-border">
                <FileCheck2 className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                <div>
                  <strong className="text-foreground block text-xs mb-1">
                    {t('dpdp.item3_title', '3. SHA-256 audit log')}
                  </strong>
                  <span className="text-xs text-muted-foreground">
                    {t('dpdp.item3_desc', 'Every dispatch score and responder assignment is sealed with SHA-256 hashes for equity audits without exposing PII.')}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-ready-soft border border-border p-3 rounded-xl flex items-center gap-2 text-ready text-xs">
              <Check className="w-4 h-4 text-ready shrink-0" />
              <span>{t('dpdp.zero_barrier', 'Zero-barrier access: No multi-page legal roadblocks during emergency crisis.')}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-card p-3 border-t border-border flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-foreground hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
            >
              {t('dpdp.acknowledge', 'Acknowledge and continue')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
