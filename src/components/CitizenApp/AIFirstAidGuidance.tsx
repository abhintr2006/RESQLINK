import React, { useState } from 'react';
import { EmergencyAlert, LanguageCode } from '../../types';
import { audioService } from '../../services/audioService';
import { useTranslation } from '../../i18n';
import {
  HeartPulse,
  Volume2,
  VolumeX,
  AlertTriangle,
  Activity,
} from 'lucide-react';

interface AIFirstAidGuidanceProps {
  alert: EmergencyAlert;
  language: LanguageCode;
}

export const AIFirstAidGuidance: React.FC<AIFirstAidGuidanceProps> = ({ alert, language }) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const { aiTriage, category } = alert;
  const { t: tr } = useTranslation();

  const handleToggleVoice = () => {
    if (isPlayingAudio) {
      audioService.stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      const textToSpeak =
        aiTriage.speechSummary[language] || aiTriage.speechSummary.en;
      audioService.speak(textToSpeak, language);
    }
  };

  return (
    <div className="panel">
      <div className="panel-body p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 shrink-0 rounded-xl bg-muted border border-border flex items-center justify-center text-muted-foreground">
              <HeartPulse className="w-4 h-4 text-critical" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-semibold text-xs text-foreground">
                <span>{tr('aid.header')}</span>
                <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground border border-border">Voice guidance</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Triage: <strong className="text-foreground">{category.replace('_', ' ')}</strong> &bull; URGENCY: <strong className="text-critical">{aiTriage.urgencyLevel}</strong>
              </p>
            </div>
          </div>

          {/* Audio Speech Readout Button */}
          <button
            onClick={handleToggleVoice}
            className="px-3 py-2 bg-white hover:bg-muted border border-border text-foreground rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-4 h-4 text-critical" />
                <span>Mute TTS</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-muted-foreground" />
                <span>Listen TTS</span>
              </>
            )}
          </button>
        </div>

        {/* Immediate Instruction Steps */}
        <div className="bg-muted rounded-xl p-3 border border-border">
          <div className="flex items-center gap-2 text-xs font-semibold text-attention mb-3">
            <AlertTriangle className="w-4 h-4 text-attention" />
            <span>{tr('aid.emergency_banner')}</span>
          </div>

          <ul className="space-y-2">
            {aiTriage.firstAidInstructions.map((instruction, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs text-foreground leading-relaxed bg-muted p-2 rounded-lg border border-border">
                <span className="flex-shrink-0 w-5 h-5 rounded-md bg-muted border border-border text-muted-foreground text-xs font-semibold flex items-center justify-center mt-1">
                  {idx + 1}
                </span>
                <span>{instruction}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ALS Ambulance Capability Notification */}
        {aiTriage.suggestedALS && (
          <div className="flex items-center gap-2 text-xs bg-critical-soft border border-border text-critical px-3 py-2 rounded-xl">
            <Activity className="w-4 h-4 text-critical shrink-0" />
            <span>
              Advanced Life Support (ALS) with Defibrillator, Multipara Monitor &amp; Ventilator en route.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
