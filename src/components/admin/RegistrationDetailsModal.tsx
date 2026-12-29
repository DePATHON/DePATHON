import {
  X,
  Users,
  IndianRupee,
  CheckCircle2,
  XCircle,
  ZoomIn,
  Calendar,
  Mail,
  Phone,
  Building2,
  GraduationCap,
} from 'lucide-react';
import type { RegistrationRecord } from '../../types/registration';
import {
  formatDateTime,
  getPaymentStatusBadge,
  getRegistrationStatusBadge,
} from './adminTheme';

interface RegistrationDetailsModalProps {
  registration: RegistrationRecord;
  onClose: () => void;
  onVerifyClick: (reg: RegistrationRecord) => void;
  onRejectClick: (reg: RegistrationRecord) => void;
  onZoomScreenshot: (src: string, regNumber: string) => void;
}

export function RegistrationDetailsModal({
  registration,
  onClose,
  onVerifyClick,
  onRejectClick,
  onZoomScreenshot,
}: RegistrationDetailsModalProps) {
  const payBadge = getPaymentStatusBadge(registration.paymentStatus);
  const regBadge = getRegistrationStatusBadge(registration.registrationStatus);
  const canModerate =
    registration.paymentStatus === 'UNDER_REVIEW' ||
    registration.paymentStatus === 'PENDING';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reg-details-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#0a0f0b] border border-[#1D761C]/45 shadow-[0_0_50px_rgba(7,200,148,0.16)]"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#070b08]/95 backdrop-blur-md border-b border-[#1D761C]/30">
          <div>
            <p className="text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#07C894]">
              Registration Dossier
            </p>
            <h2
              id="reg-details-title"
              className="font-display text-xl font-bold text-[#DBD8CC] tracking-wider"
            >
              {registration.teamName
                ? `${registration.teamName} (${registration.registrationNumber})`
                : registration.registrationNumber}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-tech border ${payBadge.classes}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${payBadge.dot}`} />
              {payBadge.label}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono-tech border ${regBadge.classes}`}
            >
              {regBadge.label}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="ml-2 p-1.5 rounded-lg border border-[#585855]/40 text-[#DBD8CC]/70 hover:text-[#DBD8CC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-3.5">
              <p className="text-[10px] font-mono-tech uppercase tracking-wider text-[#585855]">
                Team Name
              </p>
              <p className="text-sm font-semibold text-[#04FC9D] mt-1">
                {registration.teamName || '—'}
              </p>
            </div>
            <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-3.5">
              <p className="text-[10px] font-mono-tech uppercase tracking-wider text-[#585855]">
                Team Leader
              </p>
              <p className="text-sm font-semibold text-[#DBD8CC] mt-1">
                {registration.leaderName}
              </p>
            </div>
            <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-3.5">
              <p className="text-[10px] font-mono-tech uppercase tracking-wider text-[#585855]">
                Team Size
              </p>
              <p className="text-sm font-semibold text-[#04FC9D] font-mono-tech mt-1">
                {registration.teamSize}{' '}
                {registration.teamSize === 1 ? 'Participant' : 'Participants'}
              </p>
            </div>
            <div className="rounded-lg bg-[#050606] border border-[#1D761C]/25 p-3.5">
              <p className="text-[10px] font-mono-tech uppercase tracking-wider text-[#585855]">
                Registered On
              </p>
              <p className="text-xs font-mono-tech text-[#DBD8CC] mt-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#07C894]" />
                {formatDateTime(registration.createdAt)}
              </p>
            </div>
          </div>

          {/* Participants */}
          <div>
            <h3 className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.2em] text-[#07C894] mb-3">
              <Users className="w-4 h-4" />
              Team Roster ({registration.participants.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {registration.participants.map((p, idx) => (
                <div
                  key={p.id}
                  className="rounded-lg bg-[#050606] border border-[#1D761C]/30 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#DBD8CC]">
                      {p.fullName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono-tech uppercase tracking-wider border ${
                        p.role === 'LEADER'
                          ? 'bg-[#B07D37]/20 text-[#B07D37] border-[#B07D37]/50'
                          : 'bg-[#152416] text-[#07C894] border-[#1D761C]/40'
                      }`}
                    >
                      {p.role === 'LEADER' ? 'Team Leader' : `Member 0${idx + 1}`}
                    </span>
                  </div>
                  <div className="space-y-1 text-xs text-[#DBD8CC]/75">
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#585855]" />
                      <span className="truncate">{p.email}</span>
                    </p>
                    <p className="flex items-center gap-2 font-mono-tech">
                      <Phone className="w-3.5 h-3.5 text-[#585855]" />
                      {p.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-[#585855]" />
                      {p.academicYear}
                    </p>
                    <p className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-[#585855]" />
                      {p.department}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Details */}
          <div className="rounded-xl bg-[#050606] border border-[#1D761C]/35 p-5">
            <h3 className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.2em] text-[#B07D37] mb-4">
              <IndianRupee className="w-4 h-4" />
              Payment Verification Record
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[#585855] font-mono-tech uppercase text-[10px]">
                  Fixed Fee Amount
                </p>
                <p className="text-base font-mono-tech font-bold text-[#04FC9D] mt-0.5">
                  ₹{registration.payment.amount}
                </p>
              </div>
              <div>
                <p className="text-[#585855] font-mono-tech uppercase text-[10px]">
                  Transaction Reference / UTR
                </p>
                <p className="text-sm font-mono-tech text-[#DBD8CC] mt-0.5 break-all">
                  {registration.payment.transactionReference || 'Not submitted'}
                </p>
              </div>
              {registration.payment.verifiedBy && (
                <div>
                  <p className="text-[#585855] font-mono-tech uppercase text-[10px]">
                    Moderated By
                  </p>
                  <p className="text-xs font-mono-tech text-[#DBD8CC] mt-0.5">
                    {registration.payment.verifiedBy}
                  </p>
                </div>
              )}
              {registration.payment.verifiedAt && (
                <div>
                  <p className="text-[#585855] font-mono-tech uppercase text-[10px]">
                    Moderated At
                  </p>
                  <p className="text-xs font-mono-tech text-[#DBD8CC] mt-0.5">
                    {formatDateTime(registration.payment.verifiedAt)}
                  </p>
                </div>
              )}
            </div>

            {registration.payment.rejectionReason && (
              <div className="mt-4 rounded-lg bg-red-950/40 border border-red-500/35 p-3 text-xs text-red-200">
                <span className="font-mono-tech uppercase text-[10px] text-red-400 block mb-1">
                  Rejection Reason
                </span>
                {registration.payment.rejectionReason}
              </div>
            )}

            {registration.payment.paymentScreenshotDataUrl && (
              <div className="mt-4">
                <p className="text-[#585855] font-mono-tech uppercase text-[10px] mb-2">
                  Uploaded Payment Screenshot
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onZoomScreenshot(
                      registration.payment.paymentScreenshotDataUrl!,
                      registration.registrationNumber,
                    )
                  }
                  className="group relative inline-block rounded-lg overflow-hidden border border-[#1D761C]/40 hover:border-[#04FC9D]/70 transition-colors cursor-pointer"
                >
                  <img
                    src={registration.payment.paymentScreenshotDataUrl}
                    alt="Payment proof"
                    className="h-36 w-auto object-contain bg-black/60"
                  />
                  <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-xs font-mono-tech text-[#04FC9D]">
                    <ZoomIn className="w-4 h-4" />
                    Zoom
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Action Footer */}
          {canModerate && (
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#1D761C]/25">
              <button
                type="button"
                onClick={() => onRejectClick(registration)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-950/60 hover:bg-red-800/80 text-red-200 border border-red-500/45 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                REJECT PAYMENT
              </button>
              <button
                type="button"
                onClick={() => onVerifyClick(registration)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D761C] hover:bg-[#07C894] text-[#DBD8CC] hover:text-[#050606] border border-[#04FC9D]/50 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                VERIFY PAYMENT
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
