import React, { useEffect, useState } from 'react';
import { useResqLink } from '../../context/ResqLinkContext';
import { UserRole } from '../../types';
import {
  ArrowRight,
  Building2,
  Clock3,
  Eye,
  EyeOff,
  LifeBuoy,
  Mail,
  Phone,
  Radio,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BENGALURU_HOSPITALS } from '../../data/bengaluruData';
import { SUPPORT_CONTACT } from '../../config/supportContact';
import { COOKIE_INVENTORY, LEGAL_EFFECTIVE_DATE, PRIVACY_SECTIONS, TERMS_SECTIONS } from '../../config/legalContent';
import { ResponseMap } from '../ResponseMap';
import { CookieConsentManager } from '../CookieConsentManager';
import { LanguageSelector } from '../LanguageSelector';

interface AuthGatewayScreenProps {
  onOpenDPDPModal: () => void;
}

export const AuthGatewayScreen: React.FC<AuthGatewayScreenProps> = ({ onOpenDPDPModal }) => {
  const { login, signup, gatewayTab, setGatewayTab } = useResqLink();

  // Login form state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Signup form state
  const [signupDisplayName, setSignupDisplayName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupRole, setSignupRole] = useState<UserRole>('patient');
  const [signupHospitalId, setSignupHospitalId] = useState('HOSP-01');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);

  const [legalPanel, setLegalPanel] = useState<'terms' | 'privacy' | 'cookies' | null>(null);
  const [currentTime, setCurrentTime] = useState(() => new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false }));

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false })), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCredentialSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');
    setIsSubmitting(true);
    try {
      await login(username, password);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSignupError('');

    const cleanUsername = signupUsername.trim().toLowerCase();
    const cleanDisplayName = signupDisplayName.trim();

    if (!cleanDisplayName) {
      setSignupError('Please enter your full name.');
      return;
    }
    if (!cleanUsername || cleanUsername.length < 3) {
      setSignupError('Username must be at least 3 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
      setSignupError('Username can only contain letters, numbers, dots, hyphens, and underscores.');
      return;
    }
    if (signupPassword.length < 6) {
      setSignupError('Password must be at least 6 characters.');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setSignupError('Passwords do not match. Please verify and try again.');
      return;
    }

    setIsSigningUp(true);
    try {
      await signup({
        username: cleanUsername,
        password: signupPassword,
        displayName: cleanDisplayName,
        role: signupRole,
        hospitalId: signupRole === 'hospital' ? signupHospitalId : null,
      });
    } catch (error) {
      setSignupError(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setIsSigningUp(false);
    }
  };

  return (
    <div className="gateway bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-2">
            <LifeBuoy className="size-7 text-action" strokeWidth={2} />
            <span className="text-lg font-semibold">RESQLINK</span>
            <span className="border-s border-border ps-3 text-xs text-muted-foreground">Demo</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <Clock3 className="size-4" /> {currentTime} IST
            </div>
            <LanguageSelector compact />
            <button onClick={onOpenDPDPModal} className="hidden items-center gap-2 text-sm text-muted-foreground hover:text-foreground md:flex">
              <ShieldCheck className="size-4" /> DPDP notice
            </button>
          </div>
        </div>
      </header>

      <main className="gateway-layout">
        <section className="gateway-intro">
          <h1 className="text-balance">Bengaluru emergency response</h1>
          <p className="mt-4 max-w-lg leading-6 text-muted-foreground">
            Follow a simulated SOS request from the first call to the hospital handover.
          </p>
          <figure className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
            <ResponseMap />
            <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-3 text-xs">
              <span className="font-medium">HSR Layout</span>
              <span className="route-link">AMB-07</span>
              <span>Sakra World Hospital</span>
            </figcaption>
          </figure>
          <div className="mt-5 grid gap-2">
            <GatewayPrinciple icon={<Radio />} title="Dispatch" detail="Assign an ambulance and track its route" />
            <GatewayPrinciple icon={<Building2 />} title="Hospital" detail="Check arrivals and update bed availability" />
            <GatewayPrinciple icon={<Users />} title="Citizen" detail="Request help and follow the ambulance" />
          </div>
        </section>

        <section className="gateway-form">
          <div className="flex items-baseline justify-between gap-3 pb-6">
            <h2 className="text-2xl font-semibold">
              {gatewayTab === 'credentials' ? 'Sign in' : 'Create account'}
            </h2>
            <button type="button" className="text-sm font-medium text-action hover:underline"
              onClick={() => setGatewayTab(gatewayTab === 'credentials' ? 'signup' : 'credentials')}>
              {gatewayTab === 'credentials' ? 'Create account' : 'Sign in'}
            </button>
          </div>

          {gatewayTab === 'credentials' && (
            <div>
              {authError && (
                <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                  {authError}
                </div>
              )}

              <form onSubmit={handleCredentialSubmit} className="space-y-4">
                <div>
                  <label htmlFor="gateway-username" className="mb-1.5 block text-xs font-medium text-slate-700">Username</label>
                  <input
                    id="gateway-username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    required
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                  />
                </div>
                <div>
                  <label htmlFor="gateway-password" className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
                  <div className="relative">
                    <input
                      id="gateway-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
                >
                  {isSubmitting ? 'Signing in…' : 'Sign in'}
                  <ArrowRight className="size-4" />
                </button>
              </form>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <div className="text-xs font-medium text-slate-500">Use a demo account</div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    ['admin', 'admin123'],
                    ['hospital', 'hospital123'],
                    ['patient', 'patient123'],
                  ].map(([demoUser, demoPassword]) => (
                    <button
                      key={demoUser}
                      aria-pressed={username === demoUser && password === demoPassword}
                      type="button"
                      onClick={() => {
                        setUsername(demoUser);
                        setPassword(demoPassword);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-start text-xs font-semibold text-slate-700 hover:border-slate-400 cursor-pointer transition"
                    >
                      <div className="capitalize">{demoUser}</div>
                      <div className="mt-0.5 font-mono text-xs text-slate-500">{demoPassword}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {gatewayTab === 'signup' && (
            <div>
              {signupError && (
                <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                  {signupError}
                </div>
              )}

              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div>
                  <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={signupDisplayName}
                    onChange={(event) => setSignupDisplayName(event.target.value)}
                    placeholder="Name for this demo"
                    required
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label htmlFor="signup-username" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Username
                  </label>
                  <input
                    id="signup-username"
                    type="text"
                    value={signupUsername}
                    onChange={(event) => setSignupUsername(event.target.value)}
                    placeholder="e.g. ramesh_k"
                    autoComplete="username"
                    required
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">At least 3 characters. Letters, numbers, dots, and hyphens.</p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Account Role
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { role: 'patient' as const, label: 'Citizen', desc: 'Emergency SOS' },
                      { role: 'hospital' as const, label: 'Hospital', desc: 'ER & Beds' },
                      { role: 'admin' as const, label: 'Dispatcher', desc: 'CAD Terminal' },
                    ].map((item) => (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => setSignupRole(item.role)}
                        className={`rounded-lg border p-2 text-start transition cursor-pointer ${
                          signupRole === item.role
                            ? 'border-orange-600 bg-orange-50/60 ring-1 ring-orange-600'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-xs font-medium text-slate-900">{item.label}</div>
                        <div className="text-xs text-slate-500">{item.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {signupRole === 'hospital' && (
                  <div>
                    <label htmlFor="signup-hospital" className="mb-1.5 block text-xs font-medium text-slate-700">
                      Assigned Hospital Facility
                    </label>
                    <select
                      id="signup-hospital"
                      value={signupHospitalId}
                      onChange={(event) => setSignupHospitalId(event.target.value)}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                    >
                      {BENGALURU_HOSPITALS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.area})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showSignupPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(event) => setSignupPassword(event.target.value)}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      required
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((visible) => !visible)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                      aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                    >
                      {showSignupPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm-password" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Confirm Password
                  </label>
                  <input
                    id="signup-confirm-password"
                    type={showSignupPassword ? 'text' : 'password'}
                    value={signupConfirmPassword}
                    onChange={(event) => setSignupConfirmPassword(event.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    required
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSigningUp}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
                >
                  {isSigningUp ? 'Creating account…' : 'Create account'}
                  <ArrowRight className="size-4" />
                </button>
              </form>

            </div>
          )}
        </section>
      </main>

      <CookieConsentManager onOpenLegal={setLegalPanel} />
      <footer className="border-t border-slate-200 bg-white px-4 py-8 text-sm text-slate-600 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1136px] gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2 text-slate-950"><LifeBuoy className="size-5 text-action" /><span className="font-display font-medium">RESQLINK</span></div>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500">A demonstration emergency response network connecting citizens, dispatch teams and hospitals across Bengaluru.</p>
            <p className="mt-4 text-xs text-muted-foreground">© 2026 KS School of Engineering and Management</p>
          </div>
          <div><h2 className="text-xs font-medium text-slate-900">Legal</h2><div className="mt-3 space-y-2"><button onClick={() => setLegalPanel('terms')} className="block text-start text-xs hover:text-orange-700 hover:underline cursor-pointer">Terms and conditions</button><button onClick={() => setLegalPanel('privacy')} className="block text-start text-xs hover:text-orange-700 hover:underline cursor-pointer">Privacy policy</button><button onClick={() => setLegalPanel('cookies')} className="block text-start text-xs hover:text-orange-700 hover:underline cursor-pointer">Cookie policy</button></div></div>
          <div><h2 className="text-xs font-medium text-slate-900">Data and trust</h2><div className="mt-3 space-y-2"><button onClick={onOpenDPDPModal} className="block text-start text-xs hover:text-orange-700 hover:underline cursor-pointer">DPDP Act 2023 notice</button><button onClick={() => window.dispatchEvent(new Event('resqlink:open-cookie-settings'))} className="block text-start text-xs hover:text-orange-700 hover:underline cursor-pointer">Privacy preferences</button><span className="block text-xs text-slate-500">Demo environment</span><span className="block text-xs text-slate-500">Simulated Bengaluru data</span></div></div>
          <div><h2 className="text-xs font-medium text-slate-900">RESQLINK Support</h2><p className="mt-3 text-xs leading-relaxed text-slate-500">Questions about this demonstration or the project?</p><div className="mt-2 space-y-2"><a href={SUPPORT_CONTACT.emailUri} className="flex items-center gap-1.5 text-xs font-medium text-orange-700 hover:text-orange-800 hover:underline"><Mail className="size-4" /><span>{SUPPORT_CONTACT.email}</span></a><a href={SUPPORT_CONTACT.phoneUri} className="flex items-center gap-1.5 text-xs font-medium text-orange-700 hover:text-orange-800 hover:underline"><Phone className="size-4" /><span>{SUPPORT_CONTACT.phoneDisplay}</span></a></div></div>
        </div>
      </footer>

      {legalPanel && <LegalNoticePanel kind={legalPanel} onClose={() => setLegalPanel(null)} />}
    </div>
  );
};

export function LegalNoticePanel({ kind, onClose }: { kind: 'terms' | 'privacy' | 'cookies'; onClose: () => void }) {
  const title = kind === 'terms' ? 'Terms and conditions' : kind === 'privacy' ? 'Privacy policy' : 'Cookie policy';
  const sections = kind === 'terms' ? TERMS_SECTIONS : kind === 'privacy' ? PRIVACY_SECTIONS : COOKIE_INVENTORY;

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="legal-notice-title" onClick={onClose}>
    <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6" onClick={(event) => event.stopPropagation()}>
      <div className="flex items-start justify-between gap-4"><div><div className="text-xs font-medium text-orange-700">RESQLINK notice · effective {LEGAL_EFFECTIVE_DATE}</div><h2 id="legal-notice-title" className="mt-1 text-xl font-medium text-slate-950">{title}</h2></div><button onClick={onClose} className="rounded-md px-2 py-1 text-xl leading-none text-muted-foreground hover:bg-slate-100 hover:text-slate-900 cursor-pointer" aria-label="Close notice">×</button></div>
      {kind === 'terms' && <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">RESQLINK is presented as a demonstration platform. The workflows, records and operational figures shown here are simulated and must not be used to make real emergency, clinical or dispatch decisions.</p>}
      {kind === 'privacy' && <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">This demonstration uses simulated data in several areas. Do not enter real patient identifiers, medical records, location details, or other sensitive personal information into this environment.</p>}
      {kind === 'cookies' && <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">RESQLINK does not use application-set browser cookies in the inspected code. It uses limited local storage and a static PWA cache described below; no analytics or advertising trackers were found.</p>}
      <div className="mt-5 space-y-4">{sections.map(([heading, body]) => <section key={heading} className="border-b border-slate-100 pb-4 last:border-0"><h3 className="text-sm font-medium text-slate-950">{heading}</h3><p className="mt-1 text-xs leading-relaxed text-slate-600">{body}</p></section>)}</div>
      {(kind === 'terms' || kind === 'privacy') && <section className="mt-2 rounded-xl border border-orange-200 bg-orange-50 p-4" aria-labelledby="support-heading"><h3 id="support-heading" className="text-sm font-medium text-slate-950">Contact &amp; Support</h3><p className="mt-1 text-xs leading-relaxed text-slate-600">For support or privacy-related requests, contact RESQLINK Support:</p><div className="mt-3 grid gap-2 sm:grid-cols-2"><a href={SUPPORT_CONTACT.emailUri} className="inline-flex min-w-0 items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-orange-700 ring-1 ring-orange-200 hover:bg-orange-100 hover:underline"><Mail className="size-4 shrink-0" /><span className="truncate">{SUPPORT_CONTACT.email}</span></a><a href={SUPPORT_CONTACT.phoneUri} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-orange-700 ring-1 ring-orange-200 hover:bg-orange-100 hover:underline"><Phone className="size-4 shrink-0" /><span>{SUPPORT_CONTACT.phoneDisplay}</span></a></div></section>}
      <button onClick={onClose} className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer">Close notice</button>
    </div>
  </div>;
}

function GatewayPrinciple({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <div className="grid grid-cols-[16px_72px_1fr] items-center gap-2 text-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className="font-medium">{title}</span>
      <span className="text-muted-foreground">{detail}</span>
    </div>
  );
}
