import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import '../styles/register.css';
import { DoomsdayBackdrop } from '../components/register/DoomsdayBackdrop';
import { useAuth } from '../hooks/useAuth';
import {
  sendPasswordResetEmail,
  signInWithEmail,
  signUpWithEmail,
  updatePassword,
} from '../services/authService';
import { navigate } from '../utils/navigation';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

interface AuthPageProps {
  initialMode?: AuthMode;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface PasswordStrength {
  score: number; // 0-4
  label: string;
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    special: boolean;
  };
  isStrong: boolean;
}

function evaluatePassword(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const passed = [checks.length, checks.upper, checks.lower, checks.number, checks.special].filter(
    Boolean,
  ).length;

  let score = 0;
  if (password.length > 0) {
    if (passed <= 2) score = 1;
    else if (passed === 3) score = 2;
    else if (passed === 4) score = 3;
    else score = 4;
  }

  const labels = ['', 'WEAK', 'FAIR', 'GOOD', 'STRONG'];
  const isStrong = checks.length && checks.upper && checks.lower && checks.number && checks.special;

  return {
    score,
    label: labels[score],
    checks,
    isStrong,
  };
}

function getRedirectTarget(): string {
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get('redirect')?.trim();
  if (redirect && redirect.startsWith('/')) {
    return redirect;
  }
  return '/register';
}

export function Auth({ initialMode = 'login' }: AuthPageProps) {
  const { isAuthenticated, isLoading: authLoading, isPasswordRecovery, clearPasswordRecovery } =
    useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);

  // Sync mode if route changes externally
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // If Supabase fires PASSWORD_RECOVERY, switch to reset view
  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('reset');
    }
  }, [isPasswordRecovery]);

  // Redirect authenticated users away from login/signup/forgot to registration portal
  useEffect(() => {
    if (!authLoading && isAuthenticated && mode !== 'reset' && !isPasswordRecovery) {
      navigate(getRedirectTarget());
    }
  }, [authLoading, isAuthenticated, mode, isPasswordRecovery]);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);

  // Signup state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');

  // Reset password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Shared feedback state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const signupStrength = useMemo(() => evaluatePassword(signupPassword), [signupPassword]);
  const resetStrength = useMemo(() => evaluatePassword(newPassword), [newPassword]);

  const switchMode = (next: AuthMode) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setMode(next);
    if (next === 'login') navigate('/login');
    else if (next === 'signup') navigate('/signup');
    else if (next === 'forgot') navigate('/forgot-password');
    else if (next === 'reset') navigate('/reset-password');
  };

  const handleBackToHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    navigate('/');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = loginEmail.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!loginPassword) {
      setErrorMessage('Password is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmail(trimmedEmail, loginPassword);
      setSuccessMessage('Access granted. Redirecting to the registration portal...');
      navigate(getRedirectTarget());
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = signupEmail.trim();

    if (trimmedName.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!signupStrength.isStrong) {
      setErrorMessage(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.',
      );
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMessage(
        'You must agree to the DePATHON terms and conditions and privacy policy.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUpWithEmail({
        fullName: trimmedName,
        email: trimmedEmail,
        password: signupPassword,
        redirectTo: `${window.location.origin}/register`,
      });

      if (result.needsEmailConfirmation) {
        setSuccessMessage(
          `Verification link dispatched to ${trimmedEmail}. Please verify your email before accessing the registration portal.`,
        );
        setSignupPassword('');
        setConfirmPassword('');
      } else {
        setSuccessMessage('Account initialized. Redirecting to the registration portal...');
        navigate(getRedirectTarget());
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to create account. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = forgotEmail.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid registered email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(trimmedEmail, `${window.location.origin}/reset-password`);
      setSuccessMessage(
        `If an account exists for ${trimmedEmail}, a secure password reset link has been sent to your inbox.`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to send reset email. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resetStrength.isStrong) {
      setErrorMessage(
        'New password must be at least 8 characters and include uppercase, lowercase, number, and special character.',
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await updatePassword(newPassword);
      clearPasswordRecovery();
      setSuccessMessage('Password updated successfully. Entering the registration portal...');
      setTimeout(() => {
        navigate('/register');
      }, 900);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to update password. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const strengthColor = (score: number) => {
    if (score <= 1) return 'bg-rose-500';
    if (score === 2) return 'bg-[#B07D37]';
    if (score === 3) return 'bg-[#07C894]';
    return 'bg-[#04FC9D] shadow-[0_0_8px_rgba(4,252,157,0.55)]';
  };

  return (
    <div className="depathon-register-shell relative min-h-dvh overflow-x-hidden bg-[#050606] text-[#DBD8CC] selection:bg-[#1D761C] selection:text-[#04FC9D]">
      <DoomsdayBackdrop />

      {/* Header */}
      <header className="relative z-20 border-b border-[#585855]/30 bg-[#050606]/82 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={handleBackToHome}
            className="flex min-w-0 items-center gap-3 group"
          >
            <img
              src="/images/depathon-logo.png"
              alt="DEPATHON Logo"
              className="h-8 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-9"
            />
            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-gradient-to-b from-transparent via-[#585855]/70 to-transparent sm:inline-block"
            />
            <div className="hidden min-w-0 flex-col sm:flex">
              <span className="text-xs font-semibold tracking-[0.22em] text-[#DBD8CC] uppercase">
                DEPATHON
              </span>
              <span className="font-mono-tech text-[9px] tracking-[0.2em] text-[#B07D37] uppercase">
                DEPATHON // SECURE ACCESS
              </span>
            </div>
          </a>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.18em] text-[#07C894]/80 uppercase md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#04FC9D]" />
              TEMPORAL GATE
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[#585855]/45 md:inline-block"
            />
            <a
              href="/"
              onClick={handleBackToHome}
              className="inline-flex items-center gap-2 rounded-sm border border-[#585855]/55 bg-[#152416]/45 px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] text-[#DBD8CC] uppercase transition-all duration-200 hover:border-[#07C894] hover:bg-[#152416]/85 hover:text-[#04FC9D] sm:px-3.5 sm:text-[11px]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">BACK TO HOMEPAGE</span>
              <span className="sm:hidden">HOME</span>
            </a>
          </div>
        </div>
        <div className="dp-metallic-divider" />
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100dvh-64px)] max-w-xl flex-col justify-center px-4 py-8 sm:px-6">
        {/* Hero Heading */}
        <section className="mb-6 space-y-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#78461B]/65 bg-[#152416]/55 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#07C894]" />
            <span className="dp-micro-label text-[#DBD8CC]">
              DEPATHON <span className="text-[#07C894]">//</span> SECURE ACCESS
            </span>
          </div>

          <h1 className="dp-hero-title uppercase">ACCESS THE TEMPORAL PORTAL</h1>

          <p className="dp-hero-subtitle mx-auto max-w-md">
            Your journey into DePATHON begins with secure access.
          </p>
        </section>

        {/* Glass Authentication Card */}
        <div className="relative overflow-hidden rounded-sm border border-[#B07D37]/40 bg-[#050606]/85 p-6 shadow-[0_0_50px_rgba(21,36,22,0.75)] backdrop-blur-xl sm:p-8">
          {/* Subtle top emerald accent bar */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#07C894] to-transparent opacity-80"
          />

          {/* Mode Tabs (Login / Create Account) */}
          {(mode === 'login' || mode === 'signup') && (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-6 grid grid-cols-2 gap-2 rounded-sm border border-[#585855]/35 bg-[#0A0D0B] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`cursor-pointer rounded-sm px-3 py-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.18em] uppercase transition-all duration-200 ${
                  mode === 'login'
                    ? 'border border-[#07C894]/70 bg-[#152416] text-[#04FC9D] shadow-[0_0_18px_rgba(7,200,148,0.18)]'
                    : 'border border-transparent text-[#DBD8CC]/65 hover:text-[#DBD8CC]'
                }`}
              >
                LOGIN
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`cursor-pointer rounded-sm px-3 py-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.18em] uppercase transition-all duration-200 ${
                  mode === 'signup'
                    ? 'border border-[#07C894]/70 bg-[#152416] text-[#04FC9D] shadow-[0_0_18px_rgba(7,200,148,0.18)]'
                    : 'border border-transparent text-[#DBD8CC]/65 hover:text-[#DBD8CC]'
                }`}
              >
                CREATE ACCOUNT
              </button>
            </div>
          )}

          {/* Error / Success Alerts */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-sm border border-rose-500/50 bg-rose-950/35 px-4 py-3 font-mono-tech text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-sm border border-[#07C894]/60 bg-[#152416]/75 px-4 py-3 font-mono-tech text-xs text-[#04FC9D]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#04FC9D]" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="operative@college.edu"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-4 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="cursor-pointer font-mono-tech text-[10px] tracking-[0.14em] text-[#07C894] uppercase transition-colors hover:text-[#04FC9D]"
                  >
                    FORGOT PASSWORD?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-11 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#585855] transition-colors hover:text-[#DBD8CC]"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[#DBD8CC]/75">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="h-4 w-4 rounded-sm border-[#585855] bg-[#0A0D0B] accent-[#07C894]"
                />
                <span className="font-mono-tech text-[11px] tracking-[0.08em]">
                  Keep temporal session active on this device
                </span>
              </label>

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#07C894] bg-gradient-to-r from-[#152416] via-[#1D761C]/75 to-[#152416] px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all duration-200 hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>AUTHENTICATING...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>ENTER THE PORTAL</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="w-full cursor-pointer rounded-sm border border-[#B07D37]/45 bg-[#0A0D0B]/80 px-5 py-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-[#B07D37] uppercase transition-all duration-200 hover:border-[#B07D37] hover:bg-[#78461B]/20 hover:text-[#DBD8CC]"
                >
                  CREATE AN ACCOUNT
                </button>
              </div>
            </form>
          )}

          {/* CREATE ACCOUNT FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-4 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="operative@college.edu"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-4 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="signup-password"
                    type={showSignupPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min. 8 chars with upper, lower, digit, symbol"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-11 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword((prev) => !prev)}
                    aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#585855] transition-colors hover:text-[#DBD8CC]"
                  >
                    {showSignupPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Password Strength Meter */}
                {signupPassword.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.14em]">
                      <span className="text-[#DBD8CC]/65">STRENGTH</span>
                      <span
                        className={
                          signupStrength.isStrong ? 'text-[#04FC9D]' : 'text-[#B07D37]'
                        }
                      >
                        {signupStrength.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1 rounded-full transition-all ${
                            signupStrength.score >= level
                              ? strengthColor(signupStrength.score)
                              : 'bg-[#585855]/30'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 pt-1 font-mono-tech text-[10px] text-[#DBD8CC]/60 sm:grid-cols-3">
                      <span className={signupStrength.checks.length ? 'text-[#07C894]' : ''}>
                        {signupStrength.checks.length ? '✓' : '○'} 8+ chars
                      </span>
                      <span className={signupStrength.checks.upper ? 'text-[#07C894]' : ''}>
                        {signupStrength.checks.upper ? '✓' : '○'} Uppercase
                      </span>
                      <span className={signupStrength.checks.lower ? 'text-[#07C894]' : ''}>
                        {signupStrength.checks.lower ? '✓' : '○'} Lowercase
                      </span>
                      <span className={signupStrength.checks.number ? 'text-[#07C894]' : ''}>
                        {signupStrength.checks.number ? '✓' : '○'} Number
                      </span>
                      <span className={signupStrength.checks.special ? 'text-[#07C894]' : ''}>
                        {signupStrength.checks.special ? '✓' : '○'} Symbol
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-11 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#585855] transition-colors hover:text-[#DBD8CC]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-[#DBD8CC]/80">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-[#585855] bg-[#0A0D0B] accent-[#07C894]"
                />
                <span className="leading-relaxed">
                  I agree to the DePATHON terms and conditions and privacy policy.
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#07C894] bg-gradient-to-r from-[#152416] via-[#1D761C]/75 to-[#152416] px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all duration-200 hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>CREATING ACCOUNT...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>CREATE MY ACCOUNT</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#07C894] uppercase">
                  TEMPORAL RECOVERY // PASSWORD RESET
                </h2>
                <p className="text-xs leading-relaxed text-[#DBD8CC]/75">
                  Enter your registered email address and we will send a secure password recovery
                  link.
                </p>
              </div>

              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="operative@college.edu"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-4 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#07C894] bg-gradient-to-r from-[#152416] via-[#1D761C]/75 to-[#152416] px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#04FC9D] uppercase transition-all duration-200 hover:border-[#04FC9D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>DISPATCHING LINK...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      <span>SEND RESET LINK</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full cursor-pointer rounded-sm border border-[#585855]/45 bg-[#0A0D0B] px-5 py-2.5 font-mono-tech text-[11px] tracking-[0.18em] text-[#DBD8CC]/80 uppercase transition-colors hover:border-[#07C894]/60 hover:text-[#04FC9D]"
                >
                  BACK TO LOGIN
                </button>
              </div>
            </form>
          )}

          {/* RESET PASSWORD FORM */}
          {mode === 'reset' && (
            <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#07C894] uppercase">
                  SET NEW CREDENTIALS
                </h2>
                <p className="text-xs leading-relaxed text-[#DBD8CC]/75">
                  Choose a strong new password for your DePATHON account.
                </p>
              </div>

              <div>
                <label
                  htmlFor="reset-password"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="reset-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 chars with upper, lower, digit, symbol"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-11 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#585855] transition-colors hover:text-[#DBD8CC]"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {newPassword.length > 0 && (
                  <div className="mt-2 grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 rounded-full transition-all ${
                          resetStrength.score >= level
                            ? strengthColor(resetStrength.score)
                            : 'bg-[#585855]/30'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="mb-1.5 block font-mono-tech text-[10px] tracking-[0.2em] text-[#B07D37] uppercase"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#585855]" />
                  <input
                    id="reset-confirm-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-sm border border-[#585855]/50 bg-[#0A0D0B] py-2.5 pr-4 pl-10 text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#07C894] bg-gradient-to-r from-[#152416] via-[#1D761C]/75 to-[#152416] px-5 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#04FC9D] uppercase transition-all duration-200 hover:border-[#04FC9D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>UPDATING PASSWORD...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>UPDATE PASSWORD</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

