import { Database, ShieldCheck, RefreshCw, AlertTriangle } from 'lucide-react';
import type { AdminSession } from '../../types/registration';
import { isDevMockMode } from '../../services/registrationService';
import { isSupabaseConfigured } from '../../services/supabaseClient';

interface AdminSettingsViewProps {
  session: AdminSession;
  onRefreshData: () => Promise<void>;
  isRefreshing: boolean;
}

export function AdminSettingsView({
  session,
  onRefreshData,
  isRefreshing,
}: AdminSettingsViewProps) {
  const supabaseReady = isSupabaseConfigured();
  const devMock = isDevMockMode();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[#07C894]">
          System Diagnostics
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
          ADMIN SETTINGS
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Data Backend Status */}
        <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#152416] border border-[#1D761C]/45 flex items-center justify-center text-[#07C894]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#DBD8CC]">
                BACKEND CONNECTION
              </h2>
              <p className="text-xs text-[#DBD8CC]/60">
                Supabase vs Development Mock Storage
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#DBD8CC]/65">Supabase Configured:</span>
              <span
                className={`font-mono-tech font-semibold ${
                  supabaseReady ? 'text-[#04FC9D]' : 'text-[#B07D37]'
                }`}
              >
                {supabaseReady ? 'CONNECTED' : 'NOT CONFIGURED'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#DBD8CC]/65">Active Runtime Mode:</span>
              <span className="font-mono-tech text-[#DBD8CC]">
                {devMock ? 'dev-mock (localStorage)' : 'supabase (live)'}
              </span>
            </div>
          </div>

          {devMock && (
            <div className="rounded-lg bg-[#78461B]/20 border border-[#B07D37]/40 p-3.5 text-xs text-[#DBD8CC]/85 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#B07D37] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Running in <strong className="text-[#B07D37]">dev-mock</strong>{' '}
                mode. Configure{' '}
                <code className="font-mono-tech text-[#07C894]">
                  VITE_SUPABASE_URL
                </code>{' '}
                and{' '}
                <code className="font-mono-tech text-[#07C894]">
                  VITE_SUPABASE_ANON_KEY
                </code>{' '}
                to switch to production Supabase persistence.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onRefreshData}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#152416] hover:bg-[#1D761C]/70 border border-[#1D761C]/50 text-xs font-mono-tech uppercase tracking-wider text-[#04FC9D] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            {isRefreshing ? 'Syncing...' : 'Refresh All Records'}
          </button>
        </div>

        {/* Active Session */}
        <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#152416] border border-[#1D761C]/45 flex items-center justify-center text-[#04FC9D]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#DBD8CC]">
                ACTIVE ADMIN SESSION
              </h2>
              <p className="text-xs text-[#DBD8CC]/60">
                Current operator identity & permissions
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#DBD8CC]/65">Admin ID:</span>
              <span className="font-mono-tech text-[#04FC9D] break-all">
                {session.adminId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#DBD8CC]/65">Email:</span>
              <span className="font-mono-tech text-[#DBD8CC]">
                {session.email}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#DBD8CC]/65">Role:</span>
              <span className="font-mono-tech uppercase text-[#B07D37]">
                {session.role}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#DBD8CC]/65">Auth Mode:</span>
              <span className="font-mono-tech text-[#DBD8CC]">
                {session.mode}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
