import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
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
    label: 'Payment Pending',
    className: 'border-[#B07D37]/60 bg-[#78461B]/20 text-[#B07D37]',
  },
  UNDER_REVIEW: {
    label: 'Payment Under Review',
    className: 'border-amber-400/50 bg-amber-950/35 text-amber-300',
  },
  VERIFIED: {
    label: 'Payment Verified',
    className: 'border-[#04FC9D]/70 bg-[#1D761C]/35 text-[#04FC9D]',
  },
  REJECTED: {
    label: 'Payment Rejected',
    className: 'border-rose-500/60 bg-rose-950/40 text-rose-300',
  },
};

const REGISTRATION_BADGE: Record<
  RegistrationStatus,
  { label: string; className: string }
> = {
  AWAITING_PAYMENT: {
    label: 'Awaiting Payment',
    className: 'border-[#78461B]/60 bg-[#050606] text-[#B07D37]',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    className: 'border-[#07C894]/50 bg-[#152416]/70 text-[#07C894]',
  },
  CONFIRMED: {
    label: 'Confirmed',
    className: 'border-[#04FC9D]/80 bg-[#152416] text-[#04FC9D] shadow-[0_0_14px_rgba(4,252,157,0.2)]',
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
      detail:
        isPending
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
      detail: isVerified ? 'Official DEPATHON entry granted' : 'Locked until payment verified',
      done: isVerified,
      active: false,
    },
  ];

  return (
    <section aria-labelledby="profile-heading" className="space-y-6">
      {/* Cinematic Verified Experience vs Standard Welcome Banner */}
      {isVerified ? (
        <div className="relative overflow-hidden rounded-sm border border-[#04FC9D]/70 bg-gradient-to-b from-[#152416]/90 via-[#050606]/95 to-[#050606] p-6 text-center shadow-[0_0_50px_rgba(4,252,157,0.16)] backdrop-blur-xl sm:p-9">
          {/* Restrained emerald success aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#04FC9D] to-transparent"
          />
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#04FC9D]/60 bg-[#1D761C]/35 shadow-[0_0_30px_rgba(4,252,157,0.28)]">
            <ShieldCheck className="h-8 w-8 text-[#04FC9D]" />
          </div>

          <div className="inline-flex items-center gap-2 rounded-sm border border-[#04FC9D]/40 bg-[#152416]/80 px-3 py-1 font-mono-tech text-[10px] tracking-[0.24em] text-[#04FC9D] uppercase">
            <Sparkles className="h-3 w-3" />
            OFFICIAL CONFIRMATION
          </div>

          <h2
            id="profile-heading"
            className="mt-4 font-display text-2xl font-bold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-3xl"
          >
            YOU ARE NOW PART OF DEPATHON
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#07C894]">
            Your registration has been officially confirmed. Welcome to the battlefield.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 font-mono-tech text-[11px] tracking-[0.14em] uppercase ${paymentBadge.className}`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {paymentBadge.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 font-mono-tech text-[11px] tracking-[0.14em] uppercase ${regBadge.className}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {regBadge.label}
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-sm border border-[#1D761C]/50 bg-[#050606]/85 p-6 text-center backdrop-blur-xl sm:p-7">
          <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
            PARTICIPANT PROFILE
          </p>
          <h2
            id="profile-heading"
            className="mt-1 font-display text-2xl font-semibold tracking-[0.16em] text-[#DBD8CC] uppercase sm:text-3xl"
          >
            WELCOME TO DEPATHON
          </h2>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 font-mono-tech text-[11px] tracking-[0.14em] uppercase ${paymentBadge.className}`}
            >
              {paymentBadge.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 font-mono-tech text-[11px] tracking-[0.14em] uppercase ${regBadge.className}`}
            >
              {regBadge.label}
            </span>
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-rose-400/70 bg-rose-900/40 px-4 py-2.5 font-mono-tech text-xs tracking-[0.16em] text-rose-100 uppercase transition-colors hover:bg-rose-800/60"
          >
            <CreditCard className="h-4 w-4" />
            <span>RETRY PAYMENT</span>
          </button>
        </div>
      )}

      {/* Pending Payment Callout */}
      {isPending && (
        <div className="flex flex-col justify-between gap-4 rounded-sm border border-[#B07D37]/60 bg-[#78461B]/15 p-5 sm:flex-row sm:items-center">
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-[#07C894]/70 bg-[#152416] px-5 py-2.5 font-mono-tech text-xs tracking-[0.16em] text-[#04FC9D] uppercase transition-colors hover:border-[#04FC9D]"
          >
            <CreditCard className="h-4 w-4" />
            <span>COMPLETE PAYMENT NOW</span>
          </button>
        </div>
      )}

      {/* Registration ID + Core Details + Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Team & Registration Info */}
        <div className="space-y-5 rounded-sm border border-[#585855]/45 bg-[#050606]/85 p-5 backdrop-blur-xl sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#585855]/30 pb-4">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#585855] uppercase">
                UNIQUE REGISTRATION ID
              </span>
              <p className="mt-1 font-mono-tech text-xl font-semibold tracking-[0.14em] text-[#04FC9D]">
                {registration.registrationNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#585855]/55 bg-[#050606] px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.14em] text-[#DBD8CC] uppercase transition-colors hover:border-[#07C894] hover:text-[#04FC9D]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#04FC9D]" /> : <Copy className="h-3.5 w-3.5" />}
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
                TOTAL PARTICIPANTS
              </dt>
              <dd className="mt-1 font-mono-tech text-[#DBD8CC]">{registration.teamSize}</dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                ACADEMIC YEAR
              </dt>
              <dd className="mt-1 text-[#DBD8CC]">{registration.academicYear}</dd>
            </div>
            <div className="col-span-2 sm:col-span-3">
              <dt className="font-mono-tech text-[10px] tracking-[0.18em] text-[#585855] uppercase">
                DEPARTMENT
              </dt>
              <dd className="mt-1 text-[#DBD8CC]">{registration.department}</dd>
            </div>
          </dl>

          {/* Team Members List */}
          <div className="space-y-3 border-t border-[#585855]/30 pt-4">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#B07D37] uppercase">
              <Users className="h-3.5 w-3.5" />
              <span>SQUAD ROSTER</span>
            </div>

            <div className="space-y-2">
              {registration.participants.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#585855]/30 bg-[#152416]/25 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <UserCheck
                      className={`h-3.5 w-3.5 ${
                        p.role === 'LEADER' ? 'text-[#04FC9D]' : 'text-[#B07D37]'
                      }`}
                    />
                    <span className="font-medium text-[#DBD8CC]">{p.fullName}</span>
                    <span className="rounded-sm border border-[#585855]/40 px-1.5 py-0.5 font-mono-tech text-[9px] tracking-wider text-[#DBD8CC]/70 uppercase">
                      {p.role === 'LEADER' ? 'LEADER' : 'MEMBER'}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#DBD8CC]/65">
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

        {/* Right: Status Timeline */}
        <div className="flex flex-col justify-between rounded-sm border border-[#585855]/45 bg-[#050606]/85 p-5 backdrop-blur-xl sm:p-6 lg:col-span-5">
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
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#07C894] uppercase transition-colors hover:text-[#04FC9D] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>REFRESH</span>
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
                    <p className="mt-0.5 text-xs text-[#DBD8CC]/65">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 border-t border-[#585855]/25 pt-4">
            <button
              type="button"
              onClick={onStartNewRegistration}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#585855]/55 bg-[#050606] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase transition-colors hover:border-[#07C894] hover:text-[#04FC9D]"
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
