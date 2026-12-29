import {
  CheckCircle2,
  XCircle,
  ZoomIn,
  Users,
  Mail,
  Phone,
  Calendar,
  IndianRupee,
  Eye,
  Trash2,
} from 'lucide-react';
import type { RegistrationRecord } from '../../types/registration';
import { formatDateTime, getPaymentStatusBadge } from './adminTheme';

export type VerificationTab = 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';

interface PaymentVerificationCenterProps {
  registrations: RegistrationRecord[];
  activeTab: VerificationTab;
  onTabChange: (tab: VerificationTab) => void;
  onVerifyClick: (reg: RegistrationRecord) => void;
  onRejectClick: (reg: RegistrationRecord) => void;
  onDeleteClick?: (reg: RegistrationRecord) => void;
  onSelectRegistration: (reg: RegistrationRecord) => void;
  onZoomScreenshot: (src: string, regNumber: string) => void;
  title?: string;
  subtitle?: string;
}

export function PaymentVerificationCenter({
  registrations,
  activeTab,
  onTabChange,
  onVerifyClick,
  onRejectClick,
  onDeleteClick,
  onSelectRegistration,
  onZoomScreenshot,
  title = 'PAYMENT VERIFICATION CENTER',
  subtitle = 'Manual Verification & Audit Control',
}: PaymentVerificationCenterProps) {
  const counts = {
    UNDER_REVIEW: registrations.filter(
      (r) => r.paymentStatus === 'UNDER_REVIEW',
    ).length,
    VERIFIED: registrations.filter((r) => r.paymentStatus === 'VERIFIED')
      .length,
    REJECTED: registrations.filter((r) => r.paymentStatus === 'REJECTED')
      .length,
  };

  const items = registrations
    .filter((r) => r.paymentStatus === activeTab)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const tabs: { id: VerificationTab; label: string; count: number }[] = [
    { id: 'UNDER_REVIEW', label: 'UNDER REVIEW', count: counts.UNDER_REVIEW },
    { id: 'VERIFIED', label: 'VERIFIED', count: counts.VERIFIED },
    { id: 'REJECTED', label: 'REJECTED', count: counts.REJECTED },
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-mono-tech uppercase tracking-[0.24em] text-[#07C894]">
          {subtitle}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#DBD8CC]">
          {title}
        </h1>
      </div>

      {/* 3 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#1D761C]/30 pb-3">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono-tech uppercase tracking-wider border transition-all cursor-pointer ${
                active
                  ? 'bg-[#152416] text-[#04FC9D] border-[#07C894]/55 shadow-[0_0_16px_rgba(7,200,148,0.14)]'
                  : 'bg-[#0a0f0b]/80 text-[#DBD8CC]/70 border-[#585855]/35 hover:text-[#DBD8CC]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.5 rounded bg-[#050606] text-[10px]">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards */}
      {items.length === 0 ? (
        <div className="rounded-xl bg-[#0a0f0b]/85 border border-[#1D761C]/30 p-10 text-center text-sm text-[#DBD8CC]/60">
          No registrations in <span className="font-mono-tech">{activeTab.replace('_', ' ')}</span>.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {items.map((reg) => {
            const payBadge = getPaymentStatusBadge(reg.paymentStatus);
            const otherMembers = reg.participants.filter(
              (p) => p.role !== 'LEADER',
            );

            return (
              <div
                key={reg.id}
                className="rounded-xl bg-[#0a0f0b]/90 border border-[#1D761C]/35 hover:border-[#07C894]/50 p-5 space-y-4 transition-colors shadow-[0_0_24px_rgba(7,200,148,0.06)]"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#1D761C]/20">
                  <div>
                    <span className="font-mono-tech text-xs font-bold text-[#04FC9D]">
                      {reg.registrationNumber}
                    </span>
                    <h3 className="text-base font-semibold text-[#DBD8CC] mt-0.5">
                      {reg.teamName || reg.leaderName}
                    </h3>
                    {reg.teamName && (
                      <p className="text-xs text-[#DBD8CC]/70">
                        Leader: {reg.leaderName}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-tech border ${payBadge.classes}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${payBadge.dot}`}
                    />
                    {payBadge.label}
                  </span>
                </div>

                {/* Team & Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#DBD8CC]/80">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-[#07C894]" />
                      <span>
                        Team Size:{' '}
                        <strong className="font-mono-tech text-[#DBD8CC]">
                          {reg.teamSize}
                        </strong>
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#585855]" />
                      <span className="truncate">{reg.leaderEmail}</span>
                    </p>
                    <p className="flex items-center gap-2 font-mono-tech">
                      <Phone className="w-3.5 h-3.5 text-[#585855]" />
                      {reg.leaderPhone}
                    </p>
                    <p className="flex items-center gap-2 font-mono-tech">
                      <Calendar className="w-3.5 h-3.5 text-[#585855]" />
                      {formatDateTime(reg.createdAt)}
                    </p>
                  </div>

                  {/* Payment Info */}
                  <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-3 space-y-1.5">
                    <p className="flex items-center justify-between">
                      <span className="text-[#585855] font-mono-tech uppercase text-[10px]">
                        Amount
                      </span>
                      <span className="inline-flex items-center font-mono-tech font-bold text-[#04FC9D]">
                        <IndianRupee className="w-3 h-3" />
                        {reg.payment.amount}
                      </span>
                    </p>
                    <div>
                      <span className="text-[#585855] font-mono-tech uppercase text-[10px] block">
                        UTR / Transaction Ref
                      </span>
                      <span className="font-mono-tech text-xs text-[#DBD8CC] break-all">
                        {reg.payment.transactionReference || 'Not provided'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Team Members */}
                {otherMembers.length > 0 && (
                  <div className="text-xs">
                    <p className="text-[10px] font-mono-tech uppercase tracking-wider text-[#585855] mb-1">
                      Team Members
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {otherMembers.map((m) => (
                        <span
                          key={m.id}
                          className="px-2 py-0.5 rounded bg-[#152416]/70 border border-[#1D761C]/30 text-[#DBD8CC]/85"
                        >
                          {m.fullName}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Screenshot Preview */}
                {reg.payment.paymentScreenshotDataUrl && (
                  <div>
                    <p className="text-[10px] font-mono-tech uppercase tracking-wider text-[#585855] mb-1.5">
                      Payment Screenshot
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onZoomScreenshot(
                          reg.payment.paymentScreenshotDataUrl!,
                          reg.registrationNumber,
                        )
                      }
                      className="group relative inline-block rounded-lg overflow-hidden border border-[#1D761C]/40 hover:border-[#04FC9D]/70 cursor-pointer"
                    >
                      <img
                        src={reg.payment.paymentScreenshotDataUrl}
                        alt={`Screenshot for ${reg.registrationNumber}`}
                        className="h-28 w-auto object-contain bg-black/60"
                      />
                      <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-[11px] font-mono-tech text-[#04FC9D]">
                        <ZoomIn className="w-3.5 h-3.5" />
                        Zoom
                      </span>
                    </button>
                  </div>
                )}

                {/* Rejection Reason or Verification Meta */}
                {reg.payment.rejectionReason && (
                  <div className="rounded-lg bg-red-950/40 border border-red-500/35 p-3 text-xs text-red-200">
                    <span className="font-mono-tech uppercase text-[10px] text-red-400 block mb-0.5">
                      Rejection Reason
                    </span>
                    {reg.payment.rejectionReason}
                  </div>
                )}

                {reg.paymentStatus === 'VERIFIED' &&
                  reg.payment.verifiedAt && (
                    <p className="text-[11px] font-mono-tech text-[#07C894]/85">
                      Verified by {reg.payment.verifiedBy || 'Admin'} on{' '}
                      {formatDateTime(reg.payment.verifiedAt)}
                    </p>
                  )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#1D761C]/20">
                  <button
                    type="button"
                    onClick={() => onSelectRegistration(reg)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#585855]/45 text-xs font-mono-tech text-[#DBD8CC]/80 hover:text-[#DBD8CC] hover:border-[#07C894]/50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Dossier
                  </button>

                  {activeTab === 'VERIFIED' && onDeleteClick && (
                    <button
                      type="button"
                      onClick={() => onDeleteClick(reg)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-800/80 text-red-200 border border-red-500/45 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      DELETE TEAM
                    </button>
                  )}

                  {activeTab === 'UNDER_REVIEW' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRejectClick(reg)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-800/80 text-red-200 border border-red-500/45 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        REJECT PAYMENT
                      </button>
                      <button
                        type="button"
                        onClick={() => onVerifyClick(reg)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D761C] hover:bg-[#07C894] text-[#DBD8CC] hover:text-[#050606] border border-[#04FC9D]/50 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        VERIFY PAYMENT
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
