import React, { useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import { EmergencyCategory } from '../../types';
import {
  EMERGENCY_CONTACT_NUMBER,
  formatEmergencyContact,
  getValidatedEmergencyContact,
  openEmergencyDialer,
} from '../../config/emergencyContact';
import { LocationLockIndicator } from './LocationLockIndicator';
import { LiveTrackingCard } from './LiveTrackingCard';
import { AIFirstAidGuidance } from './AIFirstAidGuidance';
import { audioService } from '../../services/audioService';
import { getAllTranslations, useTranslation } from '../../i18n';
import {
  HeartPulse,
  Car,
  Brain,
  Wind,
  UserCheck,
  Stethoscope,
  MapPin,
  Wifi,
  WifiOff,
  Signal,
  AlertCircle,
  Volume2,
  Phone,
  X,
} from 'lucide-react';

export const CitizenSOSView: React.FC = () => {
  const {
    activeAlert,
    currentLocation,
    selectedPreset,
    networkTier,
    language,
    assistiveHighContrast,
    isSimulating,
    triggerSOS,
    cancelSOS,
  } = useResqLink();
  const { t } = useTranslation();

  const [selectedCategory, setSelectedCategory] = useState<EmergencyCategory>('CARDIAC');
  const [isCallPromptOpen, setIsCallPromptOpen] = useState(false);
  const [callStatus, setCallStatus] = useState<string | null>(null);
  const [isCallInProgress, setIsCallInProgress] = useState(false);

  const categories: { id: EmergencyCategory; label: NonNullable<ReturnType<typeof getAllTranslations>>; icon: typeof HeartPulse; badge: string }[] = [
    {
      id: 'CARDIAC',
      label: getAllTranslations('sos.cardiac') ?? { en: t('sos.cardiac') },
      icon: HeartPulse,
      badge: 'ALS unit',
    },
    {
      id: 'TRAUMA_ACCIDENT',
      label: getAllTranslations('sos.trauma') ?? { en: t('sos.trauma') },
      icon: Car,
      badge: 'Trauma L1',
    },
    {
      id: 'STROKE',
      label: getAllTranslations('sos.stroke') ?? { en: t('sos.stroke') },
      icon: Brain,
      badge: 'Neuro',
    },
    {
      id: 'RESPIRATORY',
      label: getAllTranslations('sos.respiratory') ?? { en: t('sos.respiratory') },
      icon: Wind,
      badge: 'O₂ support',
    },
    {
      id: 'ELDERLY_FALL',
      label: getAllTranslations('sos.elderly_fall') ?? { en: t('sos.elderly_fall') },
      icon: UserCheck,
      badge: 'BLS unit',
    },
    {
      id: 'GENERAL_MEDICAL',
      label: getAllTranslations('sos.general') ?? { en: t('sos.general') },
      icon: Stethoscope,
      badge: 'Triage',
    },
  ];

  const handleSOSTrigger = () => {
    if (activeAlert || isSimulating || isCallInProgress) return;
    setCallStatus(null);
    setIsCallPromptOpen(true);
  };

  const handleConfirmedEmergency = async () => {
    if (activeAlert || isSimulating || isCallInProgress) return;
    const validatedContact = getValidatedEmergencyContact();
    if (!validatedContact) {
      setCallStatus('The configured emergency contact is invalid. Contact your administrator.');
      return;
    }

    setIsCallInProgress(true);
    setIsCallPromptOpen(false);

    // 1. Play alert chime and announce via AI Voice Agent immediately
    audioService.playEmergencyAlertTone();

    const categoryName = selectedCategory.replace(/_/g, ' ').toLowerCase();
    const locationName = selectedPreset.name || 'Bengaluru';
    const wardName = selectedPreset.ward ? `in ${selectedPreset.ward}` : '';

    let aiAnnouncement = `Emergency dispatch alert from RESQLINK. A patient has reported a critical ${categoryName} emergency in ${locationName} ${wardName}. Emergency coordinates transmitted to hospital trauma center. Inbound ambulance unit is dispatched. Please stay calm, medical assistance is on the way.`;

    if (language === 'kn') {
      aiAnnouncement = `ರೆಸ್ಕ್‌ಲಿಂಕ್ ತುರ್ತು ರವಾನೆ ಎಚ್ಚರಿಕೆ. ${locationName} ನಲ್ಲಿ ರೋಗಿಗೆ ತುರ್ತು ವೈದ್ಯಕೀಯ ನೆರವು ಬೇಕಾಗಿದೆ. ಆಸ್ಪತ್ರೆಗೆ ಸ್ಥಳ ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗಿದೆ. ಆಂಬ್ಯುಲೆನ್ಸ್ ರವಾನೆಯಾಗುತ್ತಿದೆ, ದಯವಿಟ್ಟು ಶಾಂತರಾಗಿರಿ.`;
    } else if (language === 'hi') {
      aiAnnouncement = `रेस्कलिंक आपातकालीन प्रेषण सूचना। ${locationName} में मरीज को गंभीर आपातकालीन सहायता की आवश्यकता है। अस्पताल को स्थान भेज दिया गया है। एम्बुलेंस भेजी जा रही है, कृपया शांत रहें।`;
    }

    audioService.speak(aiAnnouncement, language);

    // 2. Trigger dialer synchronously within the user click gesture before any async delays
    const dialer = openEmergencyDialer();

    try {
      // Dispatch emergency alert, GPS verification, audit logging, and responder allocation
      await triggerSOS(selectedCategory);
      if (!dialer.ok) {
        setCallStatus(`Alert dispatched. Dial directly using the button below.`);
      } else if (dialer.isLikelyMobile) {
        setCallStatus(`Alert dispatched. Opening dialer for ${formatEmergencyContact(EMERGENCY_CONTACT_NUMBER)}.`);
      } else {
        setCallStatus(`Alert dispatched. If your calling app did not open automatically, click Call below.`);
      }
    } catch {
      setCallStatus('The emergency request could not be created. Please call directly using the button below.');
    } finally {
      setIsCallInProgress(false);
    }
  };

  return (
    <div
      className={`citizen-surface space-y-3 transition-colors duration-200 ${
        assistiveHighContrast ? 'bg-black text-yellow-300' : ''
      }`}
    >

      <div className="panel">
        <div className="panel-body p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <MapPin className="size-4 shrink-0 text-muted-foreground" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  {t('sos.gps_telemetry', 'Location')}
                </span>
                <span className="text-xs text-ready font-semibold px-2 py-1 rounded bg-ready-soft border border-border">
                  {selectedPreset.isPeripheral ? t('sos.peripheral_ward', 'Outer ward') : t('sos.core_ward', 'Central ward')}
                </span>
              </div>
              <div className="text-sm font-semibold text-foreground">
                {selectedPreset.name} <span className="text-muted-foreground text-xs font-normal">({selectedPreset.ward})</span>
              </div>
            </div>
          </div>

          {/* Network Tier Pill */}
          <div className="flex items-center gap-2 text-xs font-medium">
            {networkTier === '5G_HIGH_SPEED' && (
              <>
                <Wifi className="w-4 h-4 text-ready" />
                <span className="text-ready">{t('sos.broadband_5g', '5G broadband')}</span>
              </>
            )}
            {networkTier === '3G_SPOTTY' && (
              <>
                <Signal className="w-4 h-4 text-attention" />
                <span className="text-attention">{t('sos.spotty_3g', '3G · weak signal')}</span>
              </>
            )}
            {networkTier === '2G_SMS_FALLBACK' && (
              <>
                <WifiOff className="w-4 h-4 text-critical" />
                <span className="text-critical">{t('sos.fallback_2g', '2G · SMS fallback')}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {callStatus && (
        <div role="status" className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-border bg-attention-soft p-4 text-xs text-attention">
          <div className="space-y-1">
            <strong className="block font-semibold">Emergency Call Status</strong>
            <span>{callStatus}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {getValidatedEmergencyContact() && (
              <a
                href={`tel:${getValidatedEmergencyContact()}`}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-critical text-white font-semibold text-xs hover:bg-red-800 transition-colors cursor-pointer"
                aria-label={`Call emergency contact ${formatEmergencyContact(EMERGENCY_CONTACT_NUMBER)}`}
              >
                <Phone className="w-4 h-4" />
                <span>Call {formatEmergencyContact(EMERGENCY_CONTACT_NUMBER)}</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setCallStatus(null)}
              className="rounded-lg p-1 hover:bg-muted text-attention"
              aria-label="Dismiss call status"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE EMERGENCY VIEW vs IDLE SOS TRIGGER */}
      {activeAlert ? (
        <div className="space-y-5 duration-200">
          {/* Location Lock Feedback */}
          {activeAlert.locationLockState && (
            <LocationLockIndicator
              lockState={activeAlert.locationLockState}
              location={activeAlert.location}
              language={language}
            />
          )}

          {/* Voice update Broadcast Card */}
          <div className="panel">
            <div className="panel-body p-4 sm:p-4 flex flex-wrap items-center justify-between gap-3 bg-muted border border-border rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-muted border border-border flex items-center justify-center text-muted-foreground shrink-0">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">Voice update</span>
                    <span className="text-xs font-semibold px-2 py-1 rounded bg-ready-soft text-ready border border-border">Automated broadcast</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Live voice report announced for <strong>{activeAlert.category.replace(/_/g, ' ')}</strong> emergency
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const categoryName = activeAlert.category.replace(/_/g, ' ').toLowerCase();
                  const loc = activeAlert.equityMetadata?.wardName || selectedPreset.name || 'Bengaluru';
                  const hosp = activeAlert.assignedHospital?.name || 'hospital trauma center';
                  const eta = activeAlert.estimatedArrivalMinutes || 4;
                  let speech = `Emergency dispatch alert from RESQLINK. Patient experiencing critical ${categoryName} emergency in ${loc}. Coordinates transmitted to ${hosp}. Ambulance dispatched, estimated arrival in ${eta} minutes.`;
                  if (language === 'kn') {
                    speech = `ರೆಸ್ಕ್‌ಲಿಂಕ್ ತುರ್ತು ರವಾನೆ ಎಚ್ಚರಿಕೆ. ${loc} ನಲ್ಲಿ ರೋಗಿಗೆ ತುರ್ತು ವೈದ್ಯಕೀಯ ನೆರವು ಬೇಕಾಗಿದೆ. ಆಸ್ಪತ್ರೆಗೆ ಸ್ಥಳ ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗಿದೆ. ಆಂಬ್ಯುಲೆನ್ಸ್ ರವಾನೆಯಾಗುತ್ತಿದೆ, ಆಗಮನ ಸಮಯ ${eta} ನಿಮಿಷಗಳು.`;
                  } else if (language === 'hi') {
                    speech = `रेस्कलिंक आपातकालीन प्रेषण सूचना। ${loc} में मरीज को गंभीर आपातकालीन सहायता की आवश्यकता है। अस्पताल को स्थान भेज दिया गया है। एम्बुलेंस भेजी जा रही है, आगमन समय ${eta} मिनट।`;
                  }
                  audioService.speak(speech, language);
                }}
                className="px-4 py-2 rounded-xl bg-foreground hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Replay announcement</span>
              </button>
            </div>
          </div>

          {/* Real-Time Tracking & Map */}
          <LiveTrackingCard
            alert={activeAlert}
            language={language}
            onCancel={cancelSOS}
          />

          {/* AI First-Aid Guidance (CPR / Bleeding) */}
          <AIFirstAidGuidance
            alert={activeAlert}
            language={language}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {isCallPromptOpen && (
            <div role="dialog" aria-modal="true" aria-labelledby="emergency-call-title" className="rounded-xl border-2 border-critical bg-critical-soft p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-critical text-white"><Phone className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <h2 id="emergency-call-title" className="font-semibold text-critical">Confirm call</h2>
                  <p className="mt-1 text-xs leading-relaxed text-critical">
                    Emergency Contact: <strong>{formatEmergencyContact(EMERGENCY_CONTACT_NUMBER)}</strong>. Dispatch is simulated. Your device will open the phone app for this number.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setIsCallPromptOpen(false)} className="rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer">Cancel</button>
                <a
                  href={`tel:${getValidatedEmergencyContact() || ''}`}
                  onClick={() => {
                    void handleConfirmedEmergency();
                  }}
                  className="rounded-xl bg-critical px-4 py-2 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer inline-flex items-center gap-2"
                  autoFocus
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {formatEmergencyContact(EMERGENCY_CONTACT_NUMBER)}</span>
                </a>
              </div>
            </div>
          )}

          {/* Emergency Category Selector */}
          <div className="care-panel space-y-2 p-3 sm:p-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-xs font-semibold text-foreground flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-muted-foreground" />
                <span>{t('sos.select_classification', 'Emergency type')}</span>
              </label>
              <span className="text-xs text-muted-foreground">
                {t('sos.optional_detail', 'Optional')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-14 rounded-lg border p-2 text-start transition-colors sm:p-4 ${
                      isSelected
                        ? 'bg-action-soft border-action ring-1 ring-action'
                        : 'bg-white border-border hover:bg-muted'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="hidden size-4 sm:block" />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium sm:text-sm">
                          {cat.label[language] || cat.label.en || cat.id}
                        </span>
                        <span className="block text-xs text-muted-foreground">{cat.badge}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleSOSTrigger}
              disabled={isSimulating || isCallInProgress}
              className="flex min-h-16 w-full items-center justify-center gap-4 rounded-xl bg-critical px-4 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-70"
            >
              <span className="text-2xl">SOS</span>
              <span className="border-s border-white/50 ps-4">{t('sos.activate')}</span>
            </button>
            <p className="text-center text-sm leading-5 text-muted-foreground">
              {t('sos.helper_note', 'This is a simulation. Confirming a call opens your device’s phone app with the configured number.')}
            </p>
          </div>

          {/* Quick Voice & Accessibility Help Banner */}
          <div className="care-panel p-4 rounded-xl border flex items-center justify-between text-xs text-foreground">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 shrink-0 rounded-xl bg-muted border border-border text-muted-foreground flex items-center justify-center">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-foreground block font-semibold text-xs">
                  {t('sos.voice_support_title', 'Voice and accessibility support')}
                </strong>
                <span className="text-xs text-muted-foreground">
                  {t('sos.voice_support_desc', 'Guidance is available in English, ಕನ್ನಡ, and हिन्दी during an active response.')}
                </span>
              </div>
            </div>
            <span className="text-xs bg-muted text-muted-foreground px-3 py-1 rounded-lg border border-border font-semibold">
              UN SDG 3 &bull; 11
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
