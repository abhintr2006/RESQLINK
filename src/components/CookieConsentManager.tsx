import React, { useEffect, useState } from 'react';
import { Settings2, X } from 'lucide-react';
import { clearOptionalConsent, readConsent, saveConsent, type ConsentPreferences } from '../services/consent';

interface CookieConsentProps {
  onOpenLegal: (kind: 'privacy' | 'cookies') => void;
}

export const CookieConsentManager: React.FC<CookieConsentProps> = ({ onOpenLegal }) => {
  const [preferences, setPreferences] = useState<ConsentPreferences | null>(() => readConsent());
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [functional, setFunctional] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOpenSettings = () => {
      const current = readConsent();
      setPreferences(current);
      setFunctional(current?.functional ?? false);
      setIsCustomizing(true);
      requestAnimationFrame(() => document.getElementById('cookie-consent-title')?.scrollIntoView({ block: 'center' }));
    };
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('resqlink:open-cookie-settings', handleOpenSettings);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('resqlink:open-cookie-settings', handleOpenSettings);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const save = (next: Pick<ConsentPreferences, 'functional' | 'analytics' | 'advertising'>) => {
    setPreferences(saveConsent(next));
    setIsCustomizing(false);
  };

  const acceptAll = () => save({ functional: true, analytics: false, advertising: false });
  const rejectOptional = () => {
    const next = clearOptionalConsent();
    setPreferences(next);
    setFunctional(false);
    setIsCustomizing(false);
  };

  const hasChoice = Boolean(preferences);
  const showPanel = !hasChoice || isCustomizing;

  return <>
    {showPanel && <div role="dialog" aria-modal="false" aria-labelledby="cookie-consent-title" className="preferences">
      <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><div><h2 id="cookie-consent-title" className="text-sm font-medium sm:text-base">Privacy preferences</h2><p className="mt-1 text-xs leading-relaxed text-slate-600">Essential storage keeps you signed in. Optional storage remembers your preferences. We use no analytics or advertising trackers.</p></div>{isCustomizing && <button type="button" onClick={() => setIsCustomizing(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" aria-label="Close cookie preferences"><X className="h-4 w-4" /></button>}</div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs"><button type="button" onClick={() => onOpenLegal('privacy')} className="font-medium text-orange-700 underline">Privacy policy</button><button type="button" onClick={() => onOpenLegal('cookies')} className="font-medium text-orange-700 underline">Cookie policy</button></div>
        {isCustomizing && <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"><div className="flex items-start justify-between gap-3"><div><strong className="block text-xs">Strictly necessary</strong><span className="text-xs text-slate-600">Required for authentication, security, consent status, and core application behavior.</span></div><span className="text-xs font-medium text-slate-500">Always on</span></div><label className="flex cursor-pointer items-start justify-between gap-3 border-t border-slate-200 pt-2"><span><strong className="block text-xs">Functional</strong><span className="text-xs text-slate-600">Optional interface preferences such as dismissing the install prompt.</span></span><input type="checkbox" checked={functional} onChange={(event) => setFunctional(event.target.checked)} className="mt-1 h-4 w-4 accent-orange-600" /></label><div className="border-t border-slate-200 pt-2 text-xs text-slate-500"><strong className="text-slate-700">Analytics and advertising</strong> remain disabled.</div></div>}
        <div className="mt-4 flex flex-wrap items-center gap-2"><button type="button" onClick={acceptAll} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-orange-700">Accept all</button><button type="button" onClick={rejectOptional} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">Reject optional</button><button type="button" onClick={() => setIsCustomizing(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"><Settings2 className="h-3.5 w-3.5" />Customize</button>{isCustomizing && <button type="button" onClick={() => save({ functional, analytics: false, advertising: false })} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800">Save preferences</button>}</div>
      </div></div>
    </div>}
    {isOffline && <div role="status" className="fixed bottom-4 left-4 z-[65] max-w-xs rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950 shadow-lg">Offline mode: emergency APIs, GPS sync, and dispatch may be unavailable.</div>}
  </>;
};
