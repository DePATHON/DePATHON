import {
  Users,
  ClipboardCheck,
  Clock,
  Eye,
  CheckCircle2,
  XCircle,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import type { RegistrationRecord } from '../../types/registration';
import {
  computeAnalytics,
  formatShortDate,
  getPaymentStatusBadge,
  getRegistrationStatusBadge,
} from './adminTheme';

interface OverviewSectionProps {
  registrations: RegistrationRecord[];
  onSelectRegistration: (reg: RegistrationRecord) => void;
  onViewAllRegistrations: () => void;
}

export function OverviewSection({
  registrations,
  onSelectRegistration,
  onViewAllRegistrations,
}: OverviewSectionProps) {
  const analytics = computeAnalytics(registrations);

  const cards = [
    {
      label: 'TOTAL REGISTRATIONS',
      value: analytics.totalRegistrations,
      icon: ClipboardCheck,
      status: 'Active Teams',
      accent: 'text-[#04FC9D] border-[#1D761C]/45',
      glow: 'shadow-[0_0_24px_rgba(7,200,148,0.10)]',
      dot: 'bg-[#04FC9D]',
    },
    {
      label: 'TOTAL PARTICIPANTS',
      value: analytics.totalParticipants,
      icon: Users,
      status: 'Registered Builders',
      accent: 'text-[#07C894] border-[#1D761C]/45',
      glow: 'shadow-[0_0_24px_rgba(7,200,148,0.08)]',
      dot: 'bg-[#07C894]',
    },
    {
      label: 'PENDING PAYMENTS',
      value: analytics.pendingPayments,
      icon: Clock,
      status: 'Awaiting Submission',
      accent: 'text-[#DBD8CC] border-[#585855]/50',
      glow: '',
      dot: 'bg-[#585855]',
    },
    {
      label: 'UNDER REVIEW',
      value: analytics.underReview,
      icon: Eye,
      status: 'Needs Moderation',
      accent: 'text-[#B07D37] border-[#B07D37]/45',
      glow: 'shadow-[0_0_24px_rgba(176,125,55,0.10)]',
      dot: 'bg-[#B07D37]',
    },
    {
      label: 'VERIFIED PAYMENTS',
      value: analytics.verifiedPayments,
      icon: CheckCircle2,
      status: 'Confirmed Teams',
      accent: 'text-[#04FC9D] border-[#04FC9D]/40',
      glow: 'shadow-[0_0_24px_rgba(4,252,157,0.12)]',
      dot: 'bg-[#04FC9D]',
    },
    {
      label: 'REJECTED PAYMENTS',
      value: analytics.rejectedPayments,
      icon: XCircle,
      status: 'Requires Resubmission',
      accent: 'text-red-300 border-red-500/40',
      glow: '',
      dot: 'bg-red-400',
    },
  ];

  const recentRegistrations = [...registrations]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const maxTeamSizeCount = Math.max(
    1,
    ...analytics.byTeamSize.map((d) => d.count),
  );
  const maxYearCount = Math.max(
    1,
    ...analytics.byAcademicYear.map((d) => d.count),
  );
  const maxDeptCount = Math.max(
    1,
    ...analytics.byDepartment.map((d) => d.count),
  );
  const maxDailyCount = Math.max(
    1,
    ...analytics.dailyTrends.map((d) => d.count),
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[#07C894]">
            Tactical Telemetry
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
            COMMAND CENTER
          </h1>
        </div>
        <p className="text-xs font-mono-tech text-[#DBD8CC]/60">
          Live metrics computed from {analytics.totalRegistrations} registrations
        </p>
      </div>

      {/* 6 Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-xl bg-[#0a0f0b]/85 backdrop-blur-md border p-5 transition-all duration-200 hover:border-[#07C894]/60 ${card.accent} ${card.glow}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#DBD8CC]/65">
                    {card.label}
                  </p>
                  <p className="mt-2 font-mono-tech text-3xl font-bold tracking-tight">
                    {card.value}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#152416]/80 border border-[#1D761C]/40 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#1D761C]/20 flex items-center gap-2 text-[11px] font-mono-tech text-[#DBD8CC]/65">
                <span className={`w-2 h-2 rounded-full ${card.dot}`} />
                <span>{card.status}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Registrations Table */}
      <div className="rounded-xl bg-[#0a0f0b]/85 backdrop-blur-md border border-[#1D761C]/35 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#1D761C]/25">
          <div>
            <h2 className="font-display text-base font-bold tracking-[0.1em] text-[#DBD8CC]">
              RECENT REGISTRATIONS
            </h2>
            <p className="text-xs text-[#DBD8CC]/60">
              Latest incoming teams — click any row to inspect dossier
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllRegistrations}
            className="text-xs font-mono-tech uppercase tracking-wider text-[#07C894] hover:text-[#04FC9D] transition-colors cursor-pointer"
          >
            View All →
          </button>
        </div>

        {recentRegistrations.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#DBD8CC]/60">
            No registrations recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1D761C]/20 text-[10px] font-mono-tech uppercase tracking-[0.18em] text-[#585855] bg-[#050606]/60">
                  <th className="py-3 px-4">Registration ID</th>
                  <th className="py-3 px-4">Team Name</th>
                  <th className="py-3 px-4">Team Leader</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D761C]/15 text-xs">
                {recentRegistrations.map((reg) => {
                  const pay = getPaymentStatusBadge(reg.paymentStatus);
                  const regSt = getRegistrationStatusBadge(
                    reg.registrationStatus,
                  );
                  return (
                    <tr
                      key={reg.id}
                      onClick={() => onSelectRegistration(reg)}
                      className="hover:bg-[#152416]/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono-tech text-[#04FC9D] font-medium">
                        {reg.registrationNumber}
                      </td>
                      <td className="py-3 px-4 text-[#DBD8CC] font-semibold">
                        {reg.teamName || '—'}
                      </td>
                      <td className="py-3 px-4 text-[#DBD8CC] font-medium">
                        {reg.leaderName}
                      </td>
                      <td className="py-3 px-4 font-mono-tech text-[#DBD8CC]/80">
                        {reg.teamSize}
                      </td>
                      <td className="py-3 px-4 text-[#DBD8CC]/75">
                        {reg.department}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${pay.classes}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${pay.dot}`}
                          />
                          {pay.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${regSt.classes}`}
                        >
                          {regSt.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono-tech text-[#DBD8CC]/60">
                        {formatShortDate(reg.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#07C894]" />
          <h2 className="font-display text-base font-bold tracking-[0.1em] text-[#DBD8CC]">
            ANALYTICS & DISTRIBUTION
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Team Size Distribution */}
          <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-5">
            <h3 className="text-xs font-mono-tech uppercase tracking-[0.18em] text-[#07C894] mb-4">
              Registrations by Team Size
            </h3>
            <div className="space-y-3">
              {analytics.byTeamSize.map((item) => {
                const pct = Math.round((item.count / maxTeamSizeCount) * 100);
                return (
                  <div key={item.size} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#DBD8CC]/85">
                        {item.size}{' '}
                        {item.size === 1 ? 'Participant' : 'Participants'}
                      </span>
                      <span className="font-mono-tech text-[#04FC9D]">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#050606] border border-[#1D761C]/25 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#1D761C] to-[#04FC9D] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Academic Year Distribution */}
          <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-5">
            <h3 className="text-xs font-mono-tech uppercase tracking-[0.18em] text-[#B07D37] mb-4">
              First Year vs Second Year (Participants)
            </h3>
            <div className="space-y-3">
              {analytics.byAcademicYear.map((item) => {
                const pct = Math.round((item.count / maxYearCount) * 100);
                return (
                  <div key={item.year} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#DBD8CC]/85">{item.year}</span>
                      <span className="font-mono-tech text-[#B07D37]">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#050606] border border-[#B07D37]/25 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#78461B] to-[#B07D37] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-[#1D761C]/20">
              <p className="text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#DBD8CC]/70 mb-2">
                Payment Verification Breakdown
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-[#050606] border border-[#585855]/30 p-2">
                  <p className="text-[10px] font-mono-tech text-[#DBD8CC]/60">
                    PENDING
                  </p>
                  <p className="text-sm font-mono-tech font-bold text-[#DBD8CC]">
                    {analytics.pendingPayments}
                  </p>
                </div>
                <div className="rounded-lg bg-[#050606] border border-[#B07D37]/30 p-2">
                  <p className="text-[10px] font-mono-tech text-[#B07D37]">
                    REVIEW
                  </p>
                  <p className="text-sm font-mono-tech font-bold text-[#B07D37]">
                    {analytics.underReview}
                  </p>
                </div>
                <div className="rounded-lg bg-[#050606] border border-[#04FC9D]/30 p-2">
                  <p className="text-[10px] font-mono-tech text-[#04FC9D]">
                    VERIFIED
                  </p>
                  <p className="text-sm font-mono-tech font-bold text-[#04FC9D]">
                    {analytics.verifiedPayments}
                  </p>
                </div>
                <div className="rounded-lg bg-[#050606] border border-red-500/30 p-2">
                  <p className="text-[10px] font-mono-tech text-red-300">
                    REJECTED
                  </p>
                  <p className="text-sm font-mono-tech font-bold text-red-300">
                    {analytics.rejectedPayments}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Department-wise Registrations */}
          <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-5">
            <h3 className="text-xs font-mono-tech uppercase tracking-[0.18em] text-[#07C894] mb-4">
              Department-Wise Participants
            </h3>
            {analytics.byDepartment.length === 0 ? (
              <p className="text-xs text-[#DBD8CC]/50">No participant data.</p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {analytics.byDepartment.map((dept) => {
                  const pct = Math.round((dept.count / maxDeptCount) * 100);
                  return (
                    <div key={dept.department} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#DBD8CC]/85 truncate pr-2">
                          {dept.department}
                        </span>
                        <span className="font-mono-tech text-[#07C894]">
                          {dept.count}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#050606] overflow-hidden">
                        <div
                          className="h-full bg-[#07C894]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Daily Registration Trends */}
          <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/35 p-5">
            <h3 className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.18em] text-[#07C894] mb-4">
              <TrendingUp className="w-4 h-4" />
              Daily Registration Trends
            </h3>
            {analytics.dailyTrends.length === 0 ? (
              <p className="text-xs text-[#DBD8CC]/50">No daily data yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {analytics.dailyTrends.map((day) => {
                  const pct = Math.round((day.count / maxDailyCount) * 100);
                  return (
                    <div key={day.date} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-mono-tech text-[#DBD8CC]/80">
                          {day.label}
                        </span>
                        <span className="font-mono-tech text-[#04FC9D]">
                          {day.count} {day.count === 1 ? 'team' : 'teams'}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#050606] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#1D761C] to-[#04FC9D]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
