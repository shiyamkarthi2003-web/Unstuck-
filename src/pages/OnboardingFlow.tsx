import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { triggerWinConfetti, UNSTUCK_EASE, UNSTUCK_SPRING } from '../components/ui/MotionPrimitives';
import { useApp } from '../context/AppContext';

export interface OnboardingDraft {
  step: number;
  fullName: string;
  workEmail: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
  orgName: string;
  orgLogoDataUrl: string | null;
  industry: string;
  companySize: string;
  country: string;
  timezone: string;
  currency: string;
  modules: {
    hrms: boolean;
    crm: boolean;
  };
  primaryFocus: 'HR & People Management' | 'Sales & Customer Management' | 'Both equally';
  invites: { id: string; email: string; role: string; department: string }[];
  confirmed: boolean;
}

const DRAFT_KEY = 'unstuck_onboarding_draft_v1';

const INDUSTRIES = [
  'Digital Agency',
  'IT & Software',
  'Marketing & Advertising',
  'Design & Creative Studio',
  'Consulting',
  'Education',
  'Healthcare',
  'Retail & E-commerce',
  'Other',
];

const COMPANY_SIZES = [
  '1–10 employees',
  '11–50 employees',
  '51–100 employees',
  '101–250 employees',
  '251–500 employees',
  '500+ employees',
];

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Singapore', 'United Arab Emirates', 'Australia', 'Canada'];

const TIMEZONES = [
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'Asia/Dubai',
  'Australia/Sydney',
];

const CURRENCIES = ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)', 'SGD (S$)', 'AED (د.إ)'];

const INVITE_ROLES = [
  'HR Admin',
  'HR Manager',
  'Sales Manager',
  'Sales Executive',
  'Team Manager',
  'Employee',
];

const DEPARTMENTS = ['Design', 'Development', 'Marketing', 'Sales', 'Human Resources', 'Finance', 'Operations'];

const HRMS_FEATURES = [
  'Employee Management',
  'Attendance & Check-in',
  'Leave Management',
  'Shifts & Schedules',
  'Employee Documents',
  'Performance Records',
];

const CRM_FEATURES = [
  'Leads',
  'Contacts',
  'Companies',
  'Sales Pipeline',
  'Tasks & Activities',
  'Follow-ups & Automation',
];

const DEFAULT_DRAFT: OnboardingDraft = {
  step: 1,
  fullName: '',
  workEmail: '',
  password: '',
  confirmPassword: '',
  termsAccepted: false,
  orgName: '',
  orgLogoDataUrl: null,
  industry: 'Design & Creative Studio',
  companySize: '11–50 employees',
  country: 'India',
  timezone: 'Asia/Kolkata',
  currency: 'INR (₹)',
  modules: { hrms: true, crm: true },
  primaryFocus: 'Both equally',
  invites: [
    { id: 'inv-1', email: '', role: 'HR Manager', department: 'Human Resources' },
    { id: 'inv-2', email: '', role: 'Sales Manager', department: 'Sales' },
  ],
  confirmed: false,
};

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: '#E5E7EB' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', color: '#DC5252' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#E9A23B' };
  if (score === 3) return { score: 3, label: 'Good', color: '#4379EE' };
  return { score: 4, label: 'Strong', color: '#16A36A' };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

interface OnboardingFlowProps {
  onComplete: () => void;
  onExit: () => void;
  onSignInInstead: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  onComplete,
  onExit,
  onSignInInstead,
}) => {
  const { createNewOrganization, pushToast, navigate } = useApp();
  const [draft, setDraft] = useState<OnboardingDraft>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DRAFT;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const patchDraft = <K extends keyof OnboardingDraft>(key: K, value: OnboardingDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  };

  const strength = useMemo(() => getPasswordStrength(draft.password), [draft.password]);
  const validInvites = useMemo(
    () => draft.invites.filter((i) => i.email.trim().length > 0 && isValidEmail(i.email)),
    [draft.invites]
  );

  const persistDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore quota errors
    }
  };

  const handleSaveAndExit = () => {
    persistDraft();
    pushToast({
      type: 'info',
      title: 'Onboarding progress saved',
      message: `Saved at Step ${draft.step} of 5. Resume anytime.`,
    });
    onExit();
  };

  const handleLogoUpload = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((e) => ({ ...e, orgLogo: 'Please select a PNG, JPG, or SVG image.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      patchDraft('orgLogoDataUrl', typeof reader.result === 'string' ? reader.result : null);
      pushToast({ type: 'success', title: 'Logo uploaded', message: file.name });
    };
    reader.readAsDataURL(file);
  };

  const validateStep = (step: number): boolean => {
    const next: Record<string, string> = {};
    if (step === 1) {
      if (!draft.fullName.trim()) next.fullName = 'Full name is required.';
      if (!draft.workEmail.trim()) next.workEmail = 'Work email is required.';
      else if (!isValidEmail(draft.workEmail)) next.workEmail = 'Enter a valid work email address.';
      if (!draft.password) next.password = 'Create a password to continue.';
      else if (draft.password.length < 8) next.password = 'Password must be at least 8 characters.';
      if (!draft.confirmPassword) next.confirmPassword = 'Confirm your password.';
      else if (draft.confirmPassword !== draft.password) next.confirmPassword = 'Passwords do not match.';
      if (!draft.termsAccepted) next.termsAccepted = 'Please accept the Terms of Service to continue.';
    }
    if (step === 2) {
      if (!draft.orgName.trim()) next.orgName = 'Organization name is required.';
    }
    if (step === 3) {
      if (!draft.modules.hrms && !draft.modules.crm) {
        next.modules = 'Select at least one workspace module (HRMS or CRM).';
      }
    }
    if (step === 4) {
      draft.invites.forEach((inv) => {
        if (inv.email.trim() && !isValidEmail(inv.email)) {
          next[`invite-${inv.id}`] = 'Enter a valid email address.';
        }
      });
    }
    if (step === 5) {
      if (!draft.confirmed) next.confirmed = 'Please confirm that your organization details are correct.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(draft.step)) return;
    if (draft.step === 5) {
      setSubmitting(true);
      setTimeout(() => {
        setSubmitting(false);
        setLaunched(true);
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          // ignore
        }
        createNewOrganization({
          ownerName: draft.fullName,
          ownerEmail: draft.workEmail,
          orgName: draft.orgName,
          timezone: draft.timezone,
          inviteCount: validInvites.length,
        });
        triggerWinConfetti();
      }, 650);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      persistDraft();
      setDraft((prev) => ({ ...prev, step: Math.min(5, prev.step + 1) }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 220);
  };

  const handleBack = () => {
    setErrors({});
    setDraft((prev) => ({ ...prev, step: Math.max(1, prev.step - 1) }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (target: number) => {
    setErrors({});
    setDraft((prev) => ({ ...prev, step: target }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSkipInvites = () => {
    setErrors({});
    setDraft((prev) => ({ ...prev, step: 5 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addInviteRow = () => {
    setDraft((prev) => ({
      ...prev,
      invites: [
        ...prev.invites,
        { id: `inv-${Date.now()}`, email: '', role: 'Employee', department: '' },
      ],
    }));
  };

  const removeInviteRow = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      invites: prev.invites.filter((i) => i.id !== id),
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[`invite-${id}`];
      return next;
    });
  };

  const updateInvite = (id: string, field: 'email' | 'role' | 'department', value: string) => {
    setDraft((prev) => ({
      ...prev,
      invites: prev.invites.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
    if (field === 'email') {
      setErrors((prev) => {
        if (!prev[`invite-${id}`]) return prev;
        const next = { ...prev };
        delete next[`invite-${id}`];
        return next;
      });
    }
  };

  const progressPct = launched ? 100 : (draft.step / 5) * 100;

  const inputCls = (hasError?: boolean) =>
    `w-full h-10 px-3 text-[13.5px] bg-white text-[#202224] placeholder-[#9CA3AF] rounded-[8px] border transition-colors focus:outline-none focus:ring-2 focus:ring-[#4379EE]/20 ${
      hasError ? 'border-[#DC5252] focus:border-[#DC5252]' : 'border-[#E5E7EB] focus:border-[#4379EE]'
    }`;

  const selectCls =
    'w-full h-10 pl-3 pr-9 appearance-none text-[13.5px] bg-white text-[#202224] rounded-[8px] border border-[#E5E7EB] transition-colors focus:outline-none focus:ring-2 focus:ring-[#4379EE]/20 focus:border-[#4379EE] cursor-pointer';

  const FieldError: React.FC<{ msg?: string }> = ({ msg }) =>
    msg ? (
      <p className="mt-1.5 text-[12px] text-[#DC5252] flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{msg}</span>
      </p>
    ) : null;

  return (
    <div
      data-onboarding-light="true"
      className="min-h-screen flex flex-col bg-[#F5F6FA] text-[#202224]"
      style={{ colorScheme: 'light' }}
    >
      {/* Persistent Top Onboarding Header (Light Theme Only) */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleSaveAndExit}
            className="inline-flex items-center cursor-pointer focus:outline-none"
            aria-label="UNSTUCK Home"
          >
            <img src="/unstuck-logo.png" alt="unstuck" className="h-[24px] w-auto object-contain" />
          </button>

          <div className="flex items-center gap-4">
            {!launched && (
              <span className="text-[12.5px] font-semibold text-[#6B7280] tabular-nums">
                Step <strong className="text-[#202224]">{draft.step}</strong> of 5
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveAndExit}
              className="text-[13px] font-semibold text-[#6B7280] hover:text-[#202224] px-3 py-1.5 rounded-[8px] border border-[#E5E7EB] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              Save &amp; Exit
            </button>
          </div>
        </div>
        {/* Animated Progress Bar */}
        <div className="h-1 bg-[#E5E7EB]/70 w-full overflow-hidden">
          <motion.div
            className="h-full bg-[#4379EE]"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: UNSTUCK_EASE }}
          />
        </div>
      </header>

      {/* Main Centered Onboarding Content */}
      <main className="flex-1 flex flex-col justify-center px-4 sm:px-6 py-8 sm:py-10">
        <div
          className={`w-full mx-auto ${
            draft.step === 2 || draft.step === 3 || draft.step === 5 ? 'max-w-[820px]' : 'max-w-[540px]'
          }`}
        >
          {/* Compact Step Pill Trail */}
          {!launched && (
            <div className="hidden sm:flex items-center justify-center gap-2 mb-6">
              {[
                { num: 1, label: 'Account' },
                { num: 2, label: 'Organization' },
                { num: 3, label: 'Modules' },
                { num: 4, label: 'Team' },
                { num: 5, label: 'Review' },
              ].map((s, idx) => {
                const done = s.num < draft.step;
                const active = s.num === draft.step;
                return (
                  <React.Fragment key={s.num}>
                    <button
                      type="button"
                      disabled={s.num > draft.step}
                      onClick={() => s.num < draft.step && goToStep(s.num)}
                      className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full transition-colors ${
                        active
                          ? 'bg-[#EEF4FF] text-[#4379EE]'
                          : done
                          ? 'text-[#16A36A] hover:bg-[#EBF9F3] cursor-pointer'
                          : 'text-[#9CA3AF] cursor-default'
                      }`}
                    >
                      <span
                        className={`w-4.5 h-4.5 rounded-full text-[10.5px] font-bold flex items-center justify-center ${
                          active
                            ? 'bg-[#4379EE] text-white'
                            : done
                            ? 'bg-[#16A36A] text-white'
                            : 'bg-[#E5E7EB] text-[#6B7280]'
                        }`}
                      >
                        {done ? <Check className="w-3 h-3" /> : s.num}
                      </span>
                      {s.label}
                    </button>
                    {idx < 4 && <span className="w-5 h-[1px] bg-[#E5E7EB]" />}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ==================== SCREEN 1: CREATE YOUR ACCOUNT ==================== */}
            {draft.step === 1 && !launched && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: UNSTUCK_EASE }}
                className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-6 sm:p-8"
              >
                <div className="mb-6">
                  <h1 className="text-[24px] font-bold text-[#202224] tracking-tight leading-tight">
                    Let&apos;s get you started.
                  </h1>
                  <p className="text-[13.5px] text-[#6B7280] mt-1.5">
                    Create your account to start managing your people and business in one place.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Optional Google Sign-Up (visually secondary) */}
                  <button
                    type="button"
                    onClick={() => {
                      patchDraft('fullName', draft.fullName || 'Aarav Mehta');
                      patchDraft('workEmail', draft.workEmail || 'aarav@northstarstudio.in');
                      pushToast({ type: 'info', title: 'Google profile connected', message: 'Complete your password to continue.' });
                    }}
                    className="w-full h-10 px-4 rounded-[8px] border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] text-[13.5px] font-semibold text-[#202224] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Continue with Google
                  </button>

                  <div className="flex items-center gap-3 text-[11.5px] font-semibold text-[#9CA3AF]">
                    <span className="flex-1 h-[1px] bg-[#E5E7EB]" />
                    <span>OR SIGN UP WITH EMAIL</span>
                    <span className="flex-1 h-[1px] bg-[#E5E7EB]" />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">
                      Full Name <span className="text-[#DC5252]">*</span>
                    </label>
                    <input
                      type="text"
                      value={draft.fullName}
                      onChange={(e) => patchDraft('fullName', e.target.value)}
                      placeholder="e.g., Aarav Mehta"
                      className={inputCls(Boolean(errors.fullName))}
                    />
                    <FieldError msg={errors.fullName} />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">
                      Work Email <span className="text-[#DC5252]">*</span>
                    </label>
                    <input
                      type="email"
                      value={draft.workEmail}
                      onChange={(e) => patchDraft('workEmail', e.target.value)}
                      placeholder="name@company.com"
                      className={inputCls(Boolean(errors.workEmail))}
                    />
                    <FieldError msg={errors.workEmail} />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">
                      Password <span className="text-[#DC5252]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={draft.password}
                        onChange={(e) => patchDraft('password', e.target.value)}
                        placeholder="Minimum 8 characters"
                        className={`${inputCls(Boolean(errors.password))} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#202224] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {draft.password && (
                      <div className="mt-2 space-y-1">
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4].map((lvl) => (
                            <span
                              key={lvl}
                              className="h-1.5 flex-1 rounded-full transition-colors"
                              style={{ backgroundColor: strength.score >= lvl ? strength.color : '#E5E7EB' }}
                            />
                          ))}
                        </div>
                        <div className="text-[11.5px] font-semibold" style={{ color: strength.color }}>
                          Password strength: {strength.label}
                        </div>
                      </div>
                    )}
                    <FieldError msg={errors.password} />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">
                      Confirm Password <span className="text-[#DC5252]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={draft.confirmPassword}
                        onChange={(e) => patchDraft('confirmPassword', e.target.value)}
                        placeholder="Re-enter your password"
                        className={`${inputCls(Boolean(errors.confirmPassword))} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#202224] cursor-pointer"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <FieldError msg={errors.confirmPassword} />
                  </div>

                  <div>
                    <label className="flex items-start gap-2.5 text-[12.5px] text-[#4B5563] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={draft.termsAccepted}
                        onChange={(e) => patchDraft('termsAccepted', e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-[#D1D5DB] text-[#4379EE] focus:ring-[#4379EE]"
                      />
                      <span>
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() => setPrivacyOpen(true)}
                          className="text-[#4379EE] font-semibold hover:underline cursor-pointer"
                        >
                          Terms of Service
                        </button>{' '}
                        and{' '}
                        <button
                          type="button"
                          onClick={() => setPrivacyOpen(true)}
                          className="text-[#4379EE] font-semibold hover:underline cursor-pointer"
                        >
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>
                    <FieldError msg={errors.termsAccepted} />
                  </div>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleNext}
                    className="w-full h-11 rounded-[8px] bg-[#4379EE] hover:bg-[#2D60D3] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Create Account
                  </button>

                  <p className="text-center text-[13px] text-[#6B7280] pt-1">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={onSignInInstead}
                      className="text-[#4379EE] font-semibold hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                </div>
              </motion.div>
            )}

            {/* ==================== SCREEN 2: SET UP YOUR ORGANIZATION ==================== */}
            {draft.step === 2 && !launched && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: UNSTUCK_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-6 sm:p-8 space-y-5">
                  <div>
                    <h1 className="text-[24px] font-bold text-[#202224] tracking-tight leading-tight">
                      Set up your organization.
                    </h1>
                    <p className="text-[13.5px] text-[#6B7280] mt-1.5">
                      Tell us a little about your company so we can configure your workspace.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">
                        Organization Name <span className="text-[#DC5252]">*</span>
                      </label>
                      <input
                        type="text"
                        value={draft.orgName}
                        onChange={(e) => patchDraft('orgName', e.target.value)}
                        placeholder="e.g., Northstar Creative Studio"
                        className={inputCls(Boolean(errors.orgName))}
                      />
                      <FieldError msg={errors.orgName} />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">
                        Organization Logo <span className="text-[#6B7280] font-normal">(Optional)</span>
                      </label>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                      />
                      <div className="flex items-center gap-3 p-3 rounded-[8px] border border-dashed border-[#D1D5DB] bg-[#F8FAFC]">
                        <div className="w-11 h-11 rounded-[8px] bg-[#EEF4FF] border border-[#BFDBFE] flex items-center justify-center text-[#4379EE] font-bold text-[14px] overflow-hidden shrink-0">
                          {draft.orgLogoDataUrl ? (
                            <img src={draft.orgLogoDataUrl} alt="Org logo preview" className="w-full h-full object-cover" />
                          ) : (
                            getInitials(draft.orgName)
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[12.5px] font-semibold text-[#202224]">
                            {draft.orgLogoDataUrl ? 'Custom logo uploaded' : 'Upload company logo'}
                          </div>
                          <div className="text-[11.5px] text-[#6B7280]">PNG, JPG, or SVG · square works best</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          className="h-8 px-3 rounded-[7px] border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#202224] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                        </button>
                        {draft.orgLogoDataUrl && (
                          <button
                            type="button"
                            onClick={() => patchDraft('orgLogoDataUrl', null)}
                            aria-label="Remove uploaded logo"
                            className="h-8 w-8 rounded-[7px] border border-[#E5E7EB] bg-white hover:bg-[#FEF1F1] text-[#6B7280] hover:text-[#DC5252] flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <FieldError msg={errors.orgLogo} />
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">Industry</label>
                      <div className="relative flex items-center">
                        <select
                          value={draft.industry}
                          onChange={(e) => patchDraft('industry', e.target.value)}
                          className={selectCls}
                        >
                          {INDUSTRIES.map((ind) => (
                            <option key={ind} value={ind}>{ind}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-3" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">Company Size</label>
                      <div className="relative flex items-center">
                        <select
                          value={draft.companySize}
                          onChange={(e) => patchDraft('companySize', e.target.value)}
                          className={selectCls}
                        >
                          {COMPANY_SIZES.map((sz) => (
                            <option key={sz} value={sz}>{sz}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-3" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">Country</label>
                      <div className="relative flex items-center">
                        <select
                          value={draft.country}
                          onChange={(e) => patchDraft('country', e.target.value)}
                          className={selectCls}
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-3" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">Time Zone</label>
                      <div className="relative flex items-center">
                        <select
                          value={draft.timezone}
                          onChange={(e) => patchDraft('timezone', e.target.value)}
                          className={selectCls}
                        >
                          {TIMEZONES.map((tz) => (
                            <option key={tz} value={tz}>{tz}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-3" />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[12.5px] font-semibold text-[#202224] mb-1.5">Currency</label>
                      <div className="relative flex items-center">
                        <select
                          value={draft.currency}
                          onChange={(e) => patchDraft('currency', e.target.value)}
                          className={selectCls}
                        >
                          {CURRENCIES.map((cur) => (
                            <option key={cur} value={cur}>{cur}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-3" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Organization Preview Card */}
                <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-5 space-y-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    Workspace Preview
                  </div>
                  <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E5E7EB] space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-[10px] bg-[#4379EE] text-white font-bold text-[15px] flex items-center justify-center overflow-hidden shrink-0">
                        {draft.orgLogoDataUrl ? (
                          <img src={draft.orgLogoDataUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          getInitials(draft.orgName || 'Your Company')
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-bold text-[#202224] truncate">
                          {draft.orgName.trim() || 'Your Organization'}
                        </div>
                        <div className="text-[12px] text-[#6B7280] truncate">{draft.industry}</div>
                      </div>
                    </div>
                    <div className="border-t border-[#E5E7EB] pt-3 space-y-1.5 text-[12px] text-[#4B5563]">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-[#6B7280]" />
                        <span>{draft.companySize}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-[#6B7280]" />
                        <span>
                          {draft.country} · {draft.timezone}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-[11.5px] text-[#6B7280] leading-relaxed">
                    Defaults are pre-filled for regional convenience and remain editable anytime in Organization Settings.
                  </p>
                </div>
              </motion.div>
            )}

            {/* ==================== SCREEN 3: CHOOSE YOUR WORKSPACE MODULES ==================== */}
            {draft.step === 3 && !launched && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: UNSTUCK_EASE }}
                className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h1 className="text-[24px] font-bold text-[#202224] tracking-tight leading-tight">
                    Build your workspace.
                  </h1>
                  <p className="text-[13.5px] text-[#6B7280] mt-1.5">
                    Choose the tools your team needs. You can change these settings later.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* HRMS Card */}
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, modules: { ...prev.modules, hrms: !prev.modules.hrms } }));
                      setErrors((e) => ({ ...e, modules: '' }));
                    }}
                    className={`text-left p-5 rounded-[12px] border-2 transition-all cursor-pointer ${
                      draft.modules.hrms
                        ? 'border-[#4379EE] bg-[#EEF4FF]/60'
                        : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
                          draft.modules.hrms ? 'bg-[#4379EE] text-white' : 'bg-[#F1F5F9] text-[#6B7280]'
                        }`}
                      >
                        <Users className="w-5 h-5" />
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                          draft.modules.hrms
                            ? 'bg-[#4379EE] border-[#4379EE] text-white'
                            : 'bg-white border-[#D1D5DB]'
                        }`}
                      >
                        {draft.modules.hrms && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </div>
                    <h2 className="text-[17px] font-bold text-[#202224] mt-4">HRMS</h2>
                    <p className="text-[12.5px] text-[#6B7280] mt-1">
                      Manage employees, attendance, leave, shifts, and people operations.
                    </p>
                    <ul className="mt-4 space-y-2 text-[12.5px] text-[#4B5563]">
                      {HRMS_FEATURES.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              draft.modules.hrms ? 'text-[#4379EE]' : 'text-[#9CA3AF]'
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </button>

                  {/* CRM Card */}
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, modules: { ...prev.modules, crm: !prev.modules.crm } }));
                      setErrors((e) => ({ ...e, modules: '' }));
                    }}
                    className={`text-left p-5 rounded-[12px] border-2 transition-all cursor-pointer ${
                      draft.modules.crm
                        ? 'border-[#4379EE] bg-[#EEF4FF]/60'
                        : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
                          draft.modules.crm ? 'bg-[#4379EE] text-white' : 'bg-[#F1F5F9] text-[#6B7280]'
                        }`}
                      >
                        <BriefcaseBusiness className="w-5 h-5" />
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                          draft.modules.crm
                            ? 'bg-[#4379EE] border-[#4379EE] text-white'
                            : 'bg-white border-[#D1D5DB]'
                        }`}
                      >
                        {draft.modules.crm && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </div>
                    <h2 className="text-[17px] font-bold text-[#202224] mt-4">CRM</h2>
                    <p className="text-[12.5px] text-[#6B7280] mt-1">
                      Manage leads, contacts, companies, deals, and customer relationships.
                    </p>
                    <ul className="mt-4 space-y-2 text-[12.5px] text-[#4B5563]">
                      {CRM_FEATURES.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              draft.modules.crm ? 'text-[#4379EE]' : 'text-[#9CA3AF]'
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                </div>

                <FieldError msg={errors.modules} />

                <div className="pt-2 border-t border-[#E5E7EB]">
                  <div className="text-[13px] font-semibold text-[#202224] mb-2.5">
                    Which area will your team use most? <span className="text-[#6B7280] font-normal">(Optional)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      ['HR & People Management', 'Sales & Customer Management', 'Both equally'] as const
                    ).map((opt) => {
                      const active = draft.primaryFocus === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => patchDraft('primaryFocus', opt)}
                          className={`px-3 py-2.5 rounded-[8px] border text-[12.5px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#4379EE] bg-[#EEF4FF] text-[#1157CB]'
                              : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[12px] text-[#6B7280] mt-3">
                    Modules can be enabled or disabled anytime later in Organization Settings.
                  </p>
                </div>
              </motion.div>
            )}

            {/* ==================== SCREEN 4: INVITE YOUR TEAM ==================== */}
            {draft.step === 4 && !launched && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: UNSTUCK_EASE }}
                className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h1 className="text-[24px] font-bold text-[#202224] tracking-tight leading-tight">
                    Bring your team on board.
                  </h1>
                  <p className="text-[13.5px] text-[#6B7280] mt-1.5">
                    Invite your colleagues so everyone can start working together.
                  </p>
                </div>

                {draft.invites.length === 0 ? (
                  <div className="p-6 rounded-[10px] border border-dashed border-[#D1D5DB] bg-[#F8FAFC] text-center">
                    <Mail className="w-6 h-6 text-[#9CA3AF] mx-auto mb-2" />
                    <div className="text-[13px] font-semibold text-[#202224]">No invitations added yet</div>
                    <p className="text-[12px] text-[#6B7280] mt-0.5">
                      Add team members now or click Skip for Now to invite them later.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {draft.invites.map((inv, idx) => (
                      <div key={inv.id} className="p-3 rounded-[10px] bg-[#F8FAFC] border border-[#E5E7EB] space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                          <div className="sm:col-span-5">
                            <input
                              type="email"
                              aria-label={`Invite email ${idx + 1}`}
                              value={inv.email}
                              onChange={(e) => updateInvite(inv.id, 'email', e.target.value)}
                              placeholder="colleague@company.com"
                              className={inputCls(Boolean(errors[`invite-${inv.id}`]))}
                            />
                          </div>
                          <div className="sm:col-span-3 relative flex items-center">
                            <select
                              aria-label={`Role ${idx + 1}`}
                              value={inv.role}
                              onChange={(e) => updateInvite(inv.id, 'role', e.target.value)}
                              className={selectCls}
                            >
                              {INVITE_ROLES.map((r) => (
                                <option key={r} value={r}>{r}</option>
                              ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-2.5" />
                          </div>
                          <div className="sm:col-span-3 relative flex items-center">
                            <select
                              aria-label={`Department ${idx + 1}`}
                              value={inv.department}
                              onChange={(e) => updateInvite(inv.id, 'department', e.target.value)}
                              className={selectCls}
                            >
                              <option value="">Dept (Optional)</option>
                              {DEPARTMENTS.map((d) => (
                                <option key={d} value={d}>{d}</option>
                              ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-[#6B7280] pointer-events-none absolute right-2.5" />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => removeInviteRow(inv.id)}
                              aria-label="Remove invite row"
                              className="w-9 h-9 rounded-[8px] border border-[#E5E7EB] bg-white hover:bg-[#FEF1F1] text-[#6B7280] hover:text-[#DC5252] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <FieldError msg={errors[`invite-${inv.id}`]} />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={addInviteRow}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#4379EE] hover:text-[#2D60D3] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add another person
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipInvites}
                    className="text-[12.5px] font-semibold text-[#6B7280] hover:text-[#202224] cursor-pointer"
                  >
                    Skip for Now
                  </button>
                </div>

                <p className="text-[12px] text-[#6B7280] bg-[#F8FAFC] border border-[#E5E7EB] rounded-[8px] px-3.5 py-2.5">
                  You can invite more people and manage permissions anytime from Settings.
                </p>
              </motion.div>
            )}

            {/* ==================== SCREEN 5: REVIEW & LAUNCH (+ COMPACT SUCCESS) ==================== */}
            {draft.step === 5 && !launched && (
              <motion.div
                key="step-5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: UNSTUCK_EASE }}
                className="bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h1 className="text-[24px] font-bold text-[#202224] tracking-tight leading-tight">
                    Your workspace is almost ready.
                  </h1>
                  <p className="text-[13.5px] text-[#6B7280] mt-1.5">
                    Review your organization details and launch your workspace.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Organization Summary */}
                  <div className="p-4 rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-bold text-[#202224]">Organization</span>
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="text-[12px] font-semibold text-[#4379EE] hover:underline cursor-pointer"
                      >
                        Edit Organization
                      </button>
                    </div>
                    <div className="text-[12.5px] text-[#4B5563] space-y-1">
                      <div><strong className="text-[#202224]">{draft.orgName || 'Not specified'}</strong></div>
                      <div>{draft.industry} · {draft.companySize}</div>
                      <div>{draft.country} · {draft.timezone} · {draft.currency}</div>
                    </div>
                  </div>

                  {/* Selected Modules Summary */}
                  <div className="p-4 rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-bold text-[#202224]">Selected Modules</span>
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="text-[12px] font-semibold text-[#4379EE] hover:underline cursor-pointer"
                      >
                        Edit Modules
                      </button>
                    </div>
                    <div className="space-y-2 text-[12.5px]">
                      {draft.modules.hrms && (
                        <div>
                          <div className="font-semibold text-[#202224]">HRMS</div>
                          <div className="text-[#6B7280] text-[12px]">Employees, attendance, leave, shifts &amp; documents.</div>
                        </div>
                      )}
                      {draft.modules.crm && (
                        <div>
                          <div className="font-semibold text-[#202224]">CRM</div>
                          <div className="text-[#6B7280] text-[12px]">Leads, contacts, companies, pipeline &amp; automation.</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Team Invitations Summary */}
                  <div className="p-4 rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-bold text-[#202224]">
                        Team Invitations ({validInvites.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(4)}
                        className="text-[12px] font-semibold text-[#4379EE] hover:underline cursor-pointer"
                      >
                        Edit Invitations
                      </button>
                    </div>
                    {validInvites.length === 0 ? (
                      <div className="text-[12.5px] text-[#6B7280]">No invitations queued — invite your team anytime later.</div>
                    ) : (
                      <ul className="space-y-1.5 text-[12px] text-[#4B5563]">
                        {validInvites.map((inv) => (
                          <li key={inv.id} className="flex items-center justify-between gap-2">
                            <span className="truncate font-medium text-[#202224]">{inv.email}</span>
                            <span className="px-2 py-0.5 rounded bg-white border border-[#E5E7EB] text-[11px] font-semibold shrink-0">
                              {inv.role}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Workspace Preferences */}
                  <div className="p-4 rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] space-y-2.5">
                    <div className="text-[13px] font-bold text-[#202224]">Workspace Preferences</div>
                    <div className="text-[12.5px] text-[#4B5563] space-y-1">
                      <div>
                        Primary focus: <strong className="text-[#202224]">{draft.primaryFocus}</strong>
                      </div>
                      <div>Default region: {draft.country} ({draft.timezone})</div>
                      <div>Admin account: {draft.fullName || draft.workEmail || 'Workspace Owner'}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="flex items-start gap-2.5 text-[13px] text-[#202224] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={draft.confirmed}
                      onChange={(e) => patchDraft('confirmed', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#D1D5DB] text-[#4379EE] focus:ring-[#4379EE]"
                    />
                    <span className="font-medium">I confirm that the organization details are correct.</span>
                  </label>
                  <FieldError msg={errors.confirmed} />
                </div>
              </motion.div>
            )}

            {/* ==================== COMPACT SUCCESS STATE (SCREEN 5) ==================== */}
            {launched && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={UNSTUCK_SPRING}
                className="max-w-[480px] mx-auto bg-white border border-[#E5E7EB] rounded-[12px] shadow-[0_1px_3px_rgba(32,34,36,0.05)] p-8 text-center space-y-4"
              >
                <div className="w-14 h-14 rounded-full bg-[#EBF9F3] border border-[#BBF7D0] text-[#16A36A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-[24px] font-bold text-[#202224]">Your workspace is ready!</h1>
                  <p className="text-[13.5px] text-[#6B7280] mt-1.5">
                    Welcome to UNSTUCK. Your business workspace has been created successfully.
                  </p>
                </div>
                <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E5E7EB] text-left text-[13px] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">Organization</span>
                    <strong className="text-[#202224]">{draft.orgName || 'Northstar Creative Studio'}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">Enabled Modules</span>
                    <div className="flex gap-1.5">
                      {draft.modules.hrms && (
                        <span className="px-2 py-0.5 rounded bg-[#EEF4FF] text-[#1157CB] text-[11px] font-semibold">
                          HRMS
                        </span>
                      )}
                      {draft.modules.crm && (
                        <span className="px-2 py-0.5 rounded bg-[#EBF9F3] text-[#005232] text-[11px] font-semibold">
                          CRM
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onComplete();
                    navigate('dashboard');
                  }}
                  className="w-full h-11 rounded-[8px] bg-[#4379EE] hover:bg-[#2D60D3] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Persistent Bottom Navigation Footer (Screens 2–5) */}
          {!launched && draft.step > 1 && (
            <div className="mt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="h-10 px-4 rounded-[8px] border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] text-[#202224] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleNext}
                className="h-10 px-5 rounded-[8px] bg-[#4379EE] hover:bg-[#2D60D3] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {draft.step === 4
                  ? 'Send Invitations & Continue'
                  : draft.step === 5
                  ? 'Create My Workspace'
                  : 'Continue'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Lightweight Terms & Privacy Dialog */}
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#202224]/40 flex items-center justify-center p-4"
          onClick={() => setPrivacyOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-[12px] p-6 space-y-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-[#202224] font-bold text-[16px]">
              <ShieldCheck className="w-5 h-5 text-[#4379EE]" />
              Terms of Service &amp; Privacy Policy
            </div>
            <p className="text-[13px] text-[#4B5563] leading-relaxed">
              Your organization data stays isolated to your UNSTUCK workspace. Employee attendance, documents, and CRM records are protected with role-based access control.
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="h-9 px-4 rounded-[8px] bg-[#4379EE] text-white text-[13px] font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
