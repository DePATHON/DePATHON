import { useState, type FormEvent } from 'react';
import { Lock, Mail, ShieldAlert, ShieldCheck, ArrowLeft } from 'lucide-react';
import { isDevMockMode } from '../../services/registrationService';

interface AdminLoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  errorMessage: string | null;
  isSubmitting: boolean;
}

export function AdminLogin({
  onLogin,
  errorMessage,
  isSubmitting,
}: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const devMock = isDevMockMode();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onLogin(email.trim(), password);
  };

  return (
    <div className="min-h-screen bg-[#050606] text-[#DBD8CC] relative flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      {/* Doomsday Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(29,118,28,0.18),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(176,125,55,0.08),transparent_45%)]"
      />

      <div className="relative z-10 w-full max-w-md">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.2em] text-[#DBD8CC]/70 hover:text-[#04FC9D] transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to DEPATHON
        </a>

        <div className="rounded-xl bg-[#0a0f0b]/90 backdrop-blur-xl border border-[#1D761C]/45 shadow-[0_0_45px_rgba(7,200,148,0.12)] p-7 sm:p-9">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-7">
            <img
              src="/images/depathon-logo.png"
              alt="DEPATHON Logo"
              className="h-14 w-auto object-contain mb-4 drop-shadow-[0_0_16px_rgba(7,200,148,0.28)]"
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech uppercase tracking-[0.25em] bg-[#152416] text-[#07C894] border border-[#1D761C]/50 mb-3">
              <ShieldCheck className="w-3 h-3" />
              Command Access
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
              ADMIN CONTROL CENTER
            </h1>
            <p className="mt-1.5 text-xs font-mono-tech uppercase tracking-[0.22em] text-[#B07D37]">
              Authorized Access Only
            </p>
          </div>

          {devMock && (
            <div className="mb-5 rounded-lg bg-[#78461B]/20 border border-[#B07D37]/45 px-3.5 py-2.5 text-xs text-[#DBD8CC]/90 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#B07D37] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#B07D37] uppercase tracking-wider text-[11px]">
                  Dev-Mock Mode Active
                </p>
                <p className="text-[#DBD8CC]/75 mt-0.5 leading-relaxed">
                  Supabase is not configured. Authentication and data are backed
                  by local development storage.
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-lg bg-red-950/60 border border-red-500/45 px-3.5 py-2.5 text-xs text-red-200"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#DBD8CC]/80 mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#585855] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@depathon.dev"
                  className="w-full rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] focus:ring-1 focus:ring-[#07C894]/40 pl-10 pr-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder:text-[#585855] outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#DBD8CC]/80 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#585855] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg bg-[#050606] border border-[#585855]/50 focus:border-[#07C894] focus:ring-1 focus:ring-[#07C894]/40 pl-10 pr-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder:text-[#585855] outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 rounded-lg bg-gradient-to-r from-[#152416] via-[#1D761C] to-[#152416] hover:from-[#1D761C] hover:to-[#07C894]/80 border border-[#04FC9D]/40 text-[#DBD8CC] hover:text-[#050606] font-display font-semibold text-sm tracking-[0.16em] uppercase py-3 transition-all duration-200 shadow-[0_0_20px_rgba(29,118,28,0.35)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? 'AUTHENTICATING...' : 'SECURE SIGN IN'}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] font-mono-tech text-[#585855]">
            Protected Command Endpoint • No Public Registration
          </p>
        </div>
      </div>
    </div>
  );
}
