import { useState, type FormEvent } from 'react';
import { CheckCircle2, Trash2, XCircle, X, ZoomIn } from 'lucide-react';
import type { RegistrationRecord } from '../../types/registration';

interface VerifyConfirmDialogProps {
  registration: RegistrationRecord;
  isSubmitting: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function VerifyConfirmDialog({
  registration,
  isSubmitting,
  onConfirm,
  onClose,
}: VerifyConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="verify-dialog-title"
        className="w-full max-w-md rounded-xl bg-[#0a0f0b] border border-[#07C894]/45 shadow-[0_0_40px_rgba(7,200,148,0.18)] p-6"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1D761C]/25 border border-[#04FC9D]/40 flex items-center justify-center text-[#04FC9D]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="verify-dialog-title"
                className="font-display text-lg font-bold text-[#DBD8CC] tracking-wide"
              >
                CONFIRM PAYMENT VERIFICATION
              </h3>
              <p className="text-xs font-mono-tech text-[#07C894]">
                {registration.registrationNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#585855] hover:text-[#DBD8CC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-lg bg-[#050606] border border-[#1D761C]/30 p-3.5 text-xs space-y-1.5 mb-5">
          <div className="flex justify-between">
            <span className="text-[#DBD8CC]/60">Team Leader:</span>
            <span className="text-[#DBD8CC] font-medium">
              {registration.leaderName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#DBD8CC]/60">Amount:</span>
            <span className="text-[#04FC9D] font-mono-tech font-semibold">
              ₹{registration.payment.amount}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#DBD8CC]/60">UTR / Reference:</span>
            <span className="text-[#DBD8CC] font-mono-tech">
              {registration.payment.transactionReference || 'Not provided'}
            </span>
          </div>
        </div>

        <p className="text-xs text-[#DBD8CC]/80 leading-relaxed mb-6">
          Verifying this payment will set payment status to{' '}
          <span className="text-[#04FC9D] font-semibold">VERIFIED</span>,
          registration status to{' '}
          <span className="text-[#04FC9D] font-semibold">CONFIRMED</span>, and
          record this action in the audit log.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg border border-[#585855]/50 text-xs font-mono-tech uppercase tracking-wider text-[#DBD8CC]/80 hover:text-[#DBD8CC] hover:border-[#DBD8CC]/50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg bg-[#1D761C] hover:bg-[#07C894] text-[#DBD8CC] hover:text-[#050606] border border-[#04FC9D]/50 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Verifying...' : 'VERIFY PAYMENT'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface RejectReasonDialogProps {
  registration: RegistrationRecord;
  isSubmitting: boolean;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}

export function RejectReasonDialog({
  registration,
  isSubmitting,
  onConfirm,
  onClose,
}: RejectReasonDialogProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('A rejection reason is required.');
      return;
    }
    setError(null);
    await onConfirm(trimmed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-dialog-title"
        className="w-full max-w-md rounded-xl bg-[#0a0f0b] border border-red-500/45 shadow-[0_0_40px_rgba(239,68,68,0.14)] p-6"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="reject-dialog-title"
                className="font-display text-lg font-bold text-[#DBD8CC] tracking-wide"
              >
                REJECT PAYMENT
              </h3>
              <p className="text-xs font-mono-tech text-red-300">
                {registration.registrationNumber} • {registration.leaderName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#585855] hover:text-[#DBD8CC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="reject-reason-input"
            className="block text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#DBD8CC]/80 mb-2"
          >
            Rejection Reason (Required)
          </label>
          <textarea
            id="reject-reason-input"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., UTR not found in PhonePe settlement / Incorrect amount paid..."
            className="w-full rounded-lg bg-[#050606] border border-[#585855]/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/40 p-3 text-sm text-[#DBD8CC] placeholder:text-[#585855] outline-none"
          />
          {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}

          <div className="mt-5 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-[#585855]/50 text-xs font-mono-tech uppercase tracking-wider text-[#DBD8CC]/80 hover:text-[#DBD8CC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-red-950/80 hover:bg-red-700 text-red-100 border border-red-500/50 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Rejecting...' : 'REJECT PAYMENT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ScreenshotLightboxProps {
  src: string;
  registrationNumber: string;
  onClose: () => void;
}

export function ScreenshotLightbox({
  src,
  registrationNumber,
  onClose,
}: ScreenshotLightboxProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full rounded-xl bg-[#050606] border border-[#1D761C]/50 p-3 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-2 pb-2.5 border-b border-[#1D761C]/25 mb-3">
          <span className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#07C894]">
            <ZoomIn className="w-4 h-4" />
            Payment Proof • {registrationNumber}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close screenshot preview"
            className="p-1 rounded text-[#DBD8CC]/70 hover:text-[#DBD8CC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="max-h-[78vh] overflow-auto flex items-center justify-center bg-black/50 rounded-lg p-2">
          <img
            src={src}
            alt={`Payment screenshot for ${registrationNumber}`}
            className="max-w-full max-h-[72vh] object-contain rounded"
          />
        </div>
      </div>
    </div>
  );
}

interface DeleteTeamConfirmDialogProps {
  registration: RegistrationRecord;
  isSubmitting: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function DeleteTeamConfirmDialog({
  registration,
  isSubmitting,
  onConfirm,
  onClose,
}: DeleteTeamConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-team-dialog-title"
        className="w-full max-w-md rounded-xl bg-[#0a0f0b] border border-red-500/45 shadow-[0_0_40px_rgba(239,68,68,0.18)] p-6"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-950/60 border border-red-500/45 flex items-center justify-center text-red-400">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="delete-team-dialog-title"
                className="font-display text-lg font-bold text-[#DBD8CC] tracking-wide"
              >
                DELETE VERIFIED TEAM
              </h3>
              <p className="text-xs font-mono-tech text-red-400">
                {registration.registrationNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#585855] hover:text-[#DBD8CC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-lg bg-[#050606] border border-red-500/25 p-3.5 text-xs space-y-1.5 mb-5">
          <div className="flex justify-between">
            <span className="text-[#DBD8CC]/60">Team Leader:</span>
            <span className="text-[#DBD8CC] font-medium">
              {registration.leaderName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#DBD8CC]/60">Email:</span>
            <span className="text-[#DBD8CC] font-mono-tech">
              {registration.leaderEmail}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#DBD8CC]/60">Team Size:</span>
            <span className="text-[#DBD8CC] font-mono-tech">
              {registration.teamSize}
            </span>
          </div>
        </div>

        <p className="text-xs text-[#DBD8CC]/80 leading-relaxed mb-6">
          This will permanently delete{' '}
          <span className="text-red-300 font-semibold">
            {registration.registrationNumber}
          </span>{' '}
          along with its participants and payment record from Supabase. This
          action cannot be undone.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg border border-[#585855]/50 text-xs font-mono-tech uppercase tracking-wider text-[#DBD8CC]/80 hover:text-[#DBD8CC] hover:border-[#DBD8CC]/50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-900/80 hover:bg-red-700 text-red-100 border border-red-500/60 text-xs font-mono-tech font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {isSubmitting ? 'Deleting...' : 'DELETE TEAM'}
          </button>
        </div>
      </div>
    </div>
  );
}
