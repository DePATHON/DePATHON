import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Database,
  Loader2,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  getRegistrationById,
  isDevMockMode,
} from '../../services/registrationService';
import type {
  PaymentStatus,
  RegistrationRecord,
  RegistrationStatus,
} from '../../types/registration';

interface ProfileStepProps {
  registration: RegistrationRecord;
  onProceedToPayment: () => void;
  onStartNewRegistration: () => void;
  onRefreshStatus?: () => void;
  isRefreshing?: boolean;
}

const PAYMENT_BADGE: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'PAYMENT PENDING',
    className: 'border-[#B07D37]/65 bg-[#78461B]/25 text-[#B07D37]',
  },
  UNDER_REVIEW: {
    label: 'PAYMENT UNDER REVIEW',
    className: 'border-amber-400/55 bg-amber-950/35 text-amber-300',
  },
  VERIFIED: {
    label: 'PAYMENT VERIFIED',
    className: 'border-[#04FC9D]/75 bg-[#1D761C]/35 text-[#04FC9D]',
  },
  REJECTED: {
    label: 'PAYMENT REJECTED',
    className: 'border-rose-500/65 bg-rose-950/45 text-rose-300',
  },
};

const REGISTRATION_BADGE: Record<
  RegistrationStatus,
  { label: string; className: string }
> = {
  AWAITING_PAYMENT: {
    label: 'AWAITING PAYMENT',
    className: 'border-[#78461B]/70 bg-[#050606] text-[#B07D37]',
  },
  UNDER_REVIEW: {
    label: 'UNDER REVIEW',
    className: 'border-[#07C894]/55 bg-[#152416]/75 text-[#07C894]',
  },
  CONFIRMED: {
    label: 'CONFIRMED',
    className:
      'border-[#04FC9D]/80 bg-[#152416] text-[#04FC9D] shadow-[0_0_16px_rgba(4,252,157,0.2)]',
  },
};

export const ProfileStep: React.FC<ProfileStepProps> = ({
  registration,
  onProceedToPayment,
  onStartNewRegistration,
  onRefreshStatus,
  isRefreshing = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const devMockMode = isDevMockMode();
  const isVerified = registration.paymentStatus === 'VERIFIED';
  const isRejected = registration.paymentStatus === 'REJECTED';
  const isPending = registration.paymentStatus === 'PENDING';
  const isUnderReview = registration.paymentStatus === 'UNDER_REVIEW';

  const paymentBadge = PAYMENT_BADGE[registration.paymentStatus];
  const regBadge = REGISTRATION_BADGE[registration.registrationStatus];

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(registration.registrationNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = lookupQuery.trim();
    if (!trimmed || isLookingUp) return;

    setLookupError(null);
    setIsLookingUp(true);
    try {
      const found = await getRegistrationById(trimmed);
      if (!found) {
        setLookupError(`No registration found for "${trimmed}".`);
        return;
      }
      window.location.assign(
        `/register?id=${encodeURIComponent(found.registrationNumber)}`,
      );
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Unable to look up registration ID.',
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const teamMembers = registration.participants.filter((p) => p.role === 'MEMBER');

  const timelineSteps = [
    {
      title: 'Registration Created',
      detail: `ID ${registration.registrationNumber} issued`,
      done: true,
      active: false,
    },
    {
      title: 'Payment Submitted',
      detail: isPending
        ? 'Awaiting ₹60 UPI transfer'
        : isRejected
          ? 'Previous claim rejected — retry required'
          : registration.payment?.transactionReference
            ? `UTR: ${registration.payment.transactionReference}`
            : 'Submitted for review',
      done: isUnderReview || isVerified,
      active: isPending || isRejected,
    },
    {
      title: 'Admin Verification',
      detail: isVerified
        ? 'Verified by DEPATHON Command'
        : isRejected
          ? 'Rejected by Admin'
          : isUnderReview
            ? 'Manual verification in progress'
            : 'Pending payment claim',
      done: isVerified,
      active: isUnderReview,
    },
    {
      title: 'Confirmed',
      detail: isVerified
        ? 'Official DEPATHON entry granted'
        : 'Locked until payment verified',
      done: isVerified,
      active: false,
    },
  ];

  return (
    <section
      aria-labelledby="profile-heading"
      className="space-y-6 font-['Space_Grotesk',sans-serif]"
    >
      {/* Registration Received Banner */}
      <div className="rounded-sm border border-[#1D761C]/60 bg-gradient-to-r from-[#050606] via-[#152416]/75 to-[#050606] p-5 text-center backdrop-blur-xl sm:p-6">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#07C894] uppercase">
          STEP 04 // PARTICIPANT PROFILE
        </p>
        <h2
          id="profile-heading"
          className="mt-1.5 font-['Space_Grotesk',sans-serif] text-2xl font-bold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-3xl"
        >
          REGISTRATION SUCCESSFUL
        </h2>
        <p className="mt-1.5 text-sm text-[#DBD8CC]/80">
          Your registration has been received.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 font-mono-tech text-[11px] tracking-[0.14em] uppercase ${paymentBadge.className}`}
          >
            {isVerified && <CheckCircle2 className="h-3.5 w-3.5" />}
            {paymentBadge.label}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 font-mono-tech text-[11px] tracking-[0.14em] uppercase ${regBadge.className}`}
          >
            {isVerified && <ShieldCheck className="h-3.5 w-3.5" />}
            {regBadge.label}
          </span>
        </div>
      </div>

      {/* Prominent Verified Confirmation Banner */}
      {isVerified && (
        <div className="relative overflow-hidden rounded-sm border border-[#04FC9D]/75 bg-gradient-to-b from-[#152416]/90 via-[#050606]/95 to-[#050606] p-6 text-center shadow-[0_0_48px_rgba(4,252,157,0.16)] backdrop-blur-xl sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#04FC9D] to-transparent"
          />
          <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-full border border-[#04FC9D]/65 bg-[#1D761C]/35 shadow-[0_0_28px_rgba(4,252,157,0.26)]">
            <ShieldCheck className="h-7 w-7 text-[#04FC9D]" />
          </div>

          <div className="inline-flex items-center gap-2 rounded-sm border border-[#04FC9D]/45 bg-[#152416]/85 px-3 py-1 font-mono-tech text-[10px] tracking-[0.24em] text-[#04FC9D] uppercase">
            <Sparkles className="h-3 w-3" />
            OFFICIAL CONFIRMATION
          </div>

          <h3 className="mt-3.5 font-['Space_Grotesk',sans-serif] text-2xl font-bold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-3xl">
            {registration.teamName
              ? `${registration.teamName} — PART OF DEPATHON`
              : 'YOU ARE NOW PART OF DEPATHON'}
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#07C894]">
            Your registration has been officially confirmed. Welcome to the battlefield.
          </p>
        </div>
      )}

      {/* Dev / Mock Mode Honesty Notice */}
      {devMockMode && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-sm border border-[#B07D37]/60 bg-[#78461B]/20 px-4 py-3 text-xs text-[#DBD8CC]/90"
        >
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#B07D37]" />
          <div>
            <p className="font-mono-tech text-[11px] font-semibold tracking-[0.16em] text-[#B07D37] uppercase">
              LOCAL DEV / MOCK STORAGE MODE
            </p>
            <p className="mt-0.5 text-xs text-[#DBD8CC]/75">
              This record is saved only in your browser&apos;s local storage for testing and is not
              permanently stored in a remote database.
            </p>
          </div>
        </div>
      )}

      {/* Rejected Payment Alert */}
      {isRejected && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-4 rounded-sm border border-rose-500/60 bg-rose-950/35 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-mono-tech text-xs font-semibold tracking-[0.16em] text-rose-300 uppercase">
                PAYMENT REJECTED — ACTION REQUIRED
              </p>
              <p className="mt-1 text-sm text-rose-200/90">
                Reason:{' '}
                <span className="font-medium text-white">
                  {registration.payment?.rejectionReason || 'Verification failed. Please retry.'}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onProceedToPayment}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-rose-400/75 bg-rose-900/45 px-4 py-2.5 font-mono-tech text-xs tracking-[0.16em] text-rose-100 uppercase transition-colors hover:bg-rose-800/65"
          >
            <CreditCard className="h-4 w-4" />
            <span>RETURN TO PAYMENT</span>
          </button>
        </div>
      )}

      {/* Pending Payment Callout */}
      {isPending && (
        <div className="flex flex-col justify-between gap-4 rounded-sm border border-[#B07D37]/65 bg-[#78461B]/15 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B07D37]" />
            <div>
              <p className="font-mono-tech text-xs font-semibold tracking-[0.16em] text-[#B07D37] uppercase">
                PAYMENT PENDING (₹60 TOTAL PER TEAM)
              </p>
              <p className="mt-1 text-xs text-[#DBD8CC]/80">
                Your spot is reserved provisionally. Complete your ₹60 PhonePe payment to enter
                verification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onProceedToPayment}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-[#07C894]/75 bg-[#152416] px-5 py-2.5 font-mono-tech text-xs tracking-[0.16em] text-[#04FC9D] uppercase transition-colors hover:border-[#04FC9D]"
          >
            <CreditCard className="h-4 w-4" />
            <span>COMPLETE PAYMENT NOW</span>
          </button>
        </div>
      )}

      {/* Registration Details + Status Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Registration ID, Leader, Count, Roster */}
        <div className="space-y-5 rounded-sm border border-[#585855]/50 bg-[#050606]/90 p-5 backdrop-blur-xl sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#585855]/30 pb-4">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#585855] uppercase">
                REGISTRATION ID
              </span>
              <p className="mt-1 font-mono-tech text-xl font-semibold tracking-[0.14em] text-[#04FC9D]">
                {registration.registrationNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#585855]/60 bg-[#050606] px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.14em] text-[#DBD8CC] uppercase transition-colors hover:border-[#07C894] hover:text-[#04FC9D]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#04FC9D]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'COPIED' : 'COPY ID'}</span>
            </button>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                TEAM LEADER
              </dt>
              <dd className="mt-1 font-medium text-[#DBD8CC]">{registration.leaderName}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                PARTICIPANT COUNT
              </dt>
              <dd className="mt-1 font-mono-tech text-[#DBD8CC]">{registration.teamSize}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                PAYMENT STATUS
              </dt>
              <dd className="mt-1 font-mono-tech text-[#DBD8CC]">{paymentBadge.label}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                REGISTRATION STATUS
              </dt>
              <dd className="mt-1 font-mono-tech text-[#DBD8CC]">{regBadge.label}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                ACADEMIC YEAR
              </dt>
              <dd className="mt-1 text-[#DBD8CC]">{registration.academicYear}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                DEPARTMENT
              </dt>
              <dd className="mt-1 text-[#DBD8CC]">{registration.department}</dd>
            </div>
          </dl>

          {/* Team Member Details */}
          <div className="space-y-3 border-t border-[#585855]/30 pt-4">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#B07D37] uppercase">
              <Users className="h-3.5 w-3.5" />
              <span>TEAM MEMBER DETAILS</span>
            </div>

            <div className="space-y-2">
              {registration.participants.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="flex flex-col justify-between gap-2 rounded-sm border border-[#585855]/35 bg-[#152416]/25 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <UserCheck
                        className={`h-3.5 w-3.5 ${
                          p.role === 'LEADER' ? 'text-[#04FC9D]' : 'text-[#B07D37]'
                        }`}
                      />
                      <span className="font-medium text-[#DBD8CC]">{p.fullName}</span>
                      <span className="rounded-sm border border-[#585855]/45 px-1.5 py-0.5 font-mono-tech text-[9px] tracking-wider text-[#DBD8CC]/75 uppercase">
                        {p.role === 'LEADER' ? 'LEADER' : 'MEMBER'}
                      </span>
                    </div>
                    <p className="pl-5 font-mono-tech text-[11px] text-[#DBD8CC]/60">
                      {p.email} • {p.phone}
                    </p>
                  </div>
                  <span className="pl-5 font-mono-tech text-[11px] text-[#DBD8CC]/70 sm:pl-0 sm:text-right">
                    {p.academicYear} • {p.department}
                  </span>
                </div>
              ))}
              {teamMembers.length === 0 && (
                <p className="font-mono-tech text-[11px] text-[#585855]">
                  Individual entry (1 participant).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Status Timeline + Lookup by Registration ID */}
        <div className="flex flex-col justify-between space-y-6 rounded-sm border border-[#585855]/50 bg-[#050606]/90 p-5 backdrop-blur-xl sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#585855]/30 pb-3">
              <h3 className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B07D37] uppercase">
                STATUS TIMELINE
              </h3>
              {onRefreshStatus && (
                <button
                  type="button"
                  onClick={onRefreshStatus}
                  disabled={isRefreshing}
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#07C894] uppercase transition-colors hover:text-[#04FC9D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>{isRefreshing ? 'REFRESHING...' : 'REFRESH STATUS'}</span>
                </button>
              )}
            </div>

            <ol className="space-y-4">
              {timelineSteps.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono-tech text-[10px] ${
                      item.done
                        ? 'border-[#04FC9D] bg-[#1D761C]/40 text-[#04FC9D]'
                        : item.active
                          ? 'border-[#B07D37] bg-[#78461B]/30 text-[#B07D37]'
                          : 'border-[#585855]/50 bg-[#050606] text-[#585855]'
                    }`}
                  >
                    {item.done ? <Check className="h-3 w-3" /> : idx + 1}
                  </span>
                  <div>
                    <p
                      className={`font-mono-tech text-xs tracking-wider uppercase ${
                        item.done
                          ? 'text-[#04FC9D]'
                          : item.active
                            ? 'text-[#DBD8CC]'
                            : 'text-[#585855]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#DBD8CC]/70">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Lookup by Registration ID */}
          <div className="space-y-3 border-t border-[#585855]/30 pt-4">
            <form onSubmit={handleLookupSubmit} className="space-y-2">
              <label
                htmlFor="profile-lookup-id"
                className="block font-mono-tech text-[10px] tracking-[0.18em] text-[#B07D37] uppercase"
              >
                LOOKUP BY REGISTRATION ID
              </label>
              <div className="flex gap-2">
                <input
                  id="profile-lookup-id"
                  type="text"
                  disabled={isLookingUp}
                  value={lookupQuery}
                  onChange={(e) => {
                    setLookupQuery(e.target.value);
                    if (lookupError) setLookupError(null);
                  }}
                  placeholder="e.g. DEP-2026-0001"
                  className="min-w-0 flex-1 rounded-sm border border-[#585855]/60 bg-[#050606] px-3 py-2 font-mono-tech text-xs text-[#DBD8CC] placeholder-[#585855] focus:border-[#07C894] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLookingUp || !lookupQuery.trim()}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border border-[#07C894]/65 bg-[#152416]/75 px-3 py-2 font-mono-tech text-[10px] tracking-[0.14em] text-[#07C894] uppercase transition-colors hover:border-[#04FC9D] hover:text-[#04FC9D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLookingUp ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  <span>LOAD</span>
                </button>
              </div>
              {lookupError && (
                <p className="font-mono-tech text-[11px] text-rose-400">{lookupError}</p>
              )}
            </form>

            <button
              type="button"
              onClick={onStartNewRegistration}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#585855]/60 bg-[#050606] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase transition-colors hover:border-[#07C894] hover:text-[#04FC9D]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>REGISTER ANOTHER TEAM</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
