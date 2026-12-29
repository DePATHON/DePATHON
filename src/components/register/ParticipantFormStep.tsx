import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Loader2,
  Shield,
  Users,
} from 'lucide-react';
import { checkTeamNameAvailability } from '../../services/registrationService';
import type {
  AcademicYear,
  ParticipantInput,
  TeamSize,
} from '../../types/registration';

interface ParticipantFormStepProps {
  teamName: string;
  onChangeTeamName: (teamName: string) => void;
  teamSize: TeamSize;
  participants: ParticipantInput[];
  onChangeParticipants: (participants: ParticipantInput[]) => void;
  onBackToTeamSize: () => void;
  onContinueToPayment: () => void;
}

interface ParticipantErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  academicYear?: string;
  department?: string;
}

const TEAM_TYPE_LABELS: Record<TeamSize, string> = {
  1: 'INDIVIDUAL · 01 PARTICIPANT',
  2: 'DUO · 02 PARTICIPANTS',
  3: 'SQUAD · 03 PARTICIPANTS',
  4: 'FULL TEAM · 04 PARTICIPANTS',
};

const ACADEMIC_YEARS: AcademicYear[] = ['First Year', 'Second Year'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function validateAllParticipants(
  participants: ParticipantInput[],
): ParticipantErrors[] {
  const emailCounts = new Map<string, number>();
  for (const p of participants) {
    const normalized = p.email.trim().toLowerCase();
    if (normalized) {
      emailCounts.set(normalized, (emailCounts.get(normalized) ?? 0) + 1);
    }
  }

  return participants.map((p) => {
    const errors: ParticipantErrors = {};

    if (!p.fullName.trim() || p.fullName.trim().length < 2) {
      errors.fullName = 'Enter full name (at least 2 characters).';
    }

    const emailTrimmed = p.email.trim();
    const emailNormalized = emailTrimmed.toLowerCase();
    if (!emailTrimmed || !EMAIL_REGEX.test(emailTrimmed)) {
      errors.email = 'Enter a valid email address.';
    } else if ((emailCounts.get(emailNormalized) ?? 0) > 1) {
      errors.email = 'Duplicate email address within the same team.';
    }

    const digits = p.phone.replace(/\D/g, '');
    if (!INDIAN_MOBILE_REGEX.test(digits)) {
      errors.phone =
        'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }

    if (p.academicYear !== 'First Year' && p.academicYear !== 'Second Year') {
      errors.academicYear = 'Select First Year or Second Year.';
    }

    if (!p.department.trim() || p.department.trim().length < 2) {
      errors.department = 'Enter your department name.';
    }

    return errors;
  });
}

export const ParticipantFormStep: React.FC<ParticipantFormStepProps> = ({
  teamName,
  onChangeTeamName,
  teamSize,
  participants,
  onChangeParticipants,
  onBackToTeamSize,
  onContinueToPayment,
}) => {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [teamNameTouched, setTeamNameTouched] = useState(false);
  const [teamNameStatus, setTeamNameStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken' | 'error'
  >('idle');
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isProceeding, setIsProceeding] = useState(false);
  const submitLockRef = useRef(false);

  const trimmedTeamName = teamName.trim();

  // Live debounced team name availability check
  useEffect(() => {
    if (trimmedTeamName.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const available = await checkTeamNameAvailability(trimmedTeamName);
        if (!cancelled) {
          setTeamNameStatus(available ? 'available' : 'taken');
        }
      } catch {
        if (!cancelled) {
          setTeamNameStatus('error');
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmedTeamName]);

  const effectiveTeamNameStatus =
    trimmedTeamName.length < 2 ? 'idle' : teamNameStatus;

  const teamNameError = useMemo(() => {
    if (trimmedTeamName.length < 2) {
      return 'Enter a unique team name (at least 2 characters).';
    }
    if (effectiveTeamNameStatus === 'taken') {
      return 'Team name already taken.';
    }
    if (effectiveTeamNameStatus === 'error') {
      return 'Unable to verify team name availability. Please try again.';
    }
    return undefined;
  }, [effectiveTeamNameStatus, trimmedTeamName]);

  const visibleParticipants = useMemo(
    () => participants.slice(0, teamSize),
    [participants, teamSize],
  );

  const updateField = <K extends keyof ParticipantInput>(
    index: number,
    field: K,
    value: ParticipantInput[K],
  ) => {
    const next = participants.map((item, idx) => {
      if (idx !== index) return item;
      if (field === 'phone') {
        const sanitized = String(value).replace(/[^\d]/g, '').slice(0, 10);
        return { ...item, phone: sanitized };
      }
      return { ...item, [field]: value };
    });
    onChangeParticipants(next);
  };

  const markTouched = (index: number, field: keyof ParticipantInput) => {
    setTouched((prev) => ({ ...prev, [`${index}-${field}`]: true }));
  };

  const allErrors = useMemo(
    () => validateAllParticipants(visibleParticipants),
    [visibleParticipants],
  );
  const hasAnyErrors = allErrors.some((err) => Object.keys(err).length > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isProceeding) return;

    setSubmitAttempted(true);
    setTeamNameTouched(true);
    if (hasAnyErrors || teamNameError || effectiveTeamNameStatus === 'checking') {
      return;
    }

    submitLockRef.current = true;
    setIsProceeding(true);
    try {
      const available = await checkTeamNameAvailability(trimmedTeamName);
      if (!available) {
        setTeamNameStatus('taken');
        submitLockRef.current = false;
        setIsProceeding(false);
        return;
      }
      onContinueToPayment();
    } catch {
      setTeamNameStatus('error');
      submitLockRef.current = false;
      setIsProceeding(false);
    }
  };

  const leader = visibleParticipants[0];
  const members = visibleParticipants.slice(1);

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8 font-['Space_Grotesk',var(--sans),sans-serif]"
    >
      <div className="space-y-2 text-center">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
          STEP 02 // PARTICIPANT DETAILS
        </p>
        <h2 className="text-2xl font-bold tracking-[0.12em] text-[#DBD8CC] uppercase sm:text-3xl">
          ENTER WARRIOR CREDENTIALS
        </h2>
        <p className="text-sm text-[#DBD8CC]/70">
          Active format:{' '}
          <span className="font-mono-tech text-[#07C894]">
            {TEAM_TYPE_LABELS[teamSize]}
          </span>
        </p>
      </div>

      {/* First Field: Team Name */}
      <section aria-labelledby="team-name-heading" className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#07C894]/45 pb-2.5">
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-[#04FC9D]" />
            <h3
              id="team-name-heading"
              className="text-sm font-bold tracking-[0.18em] text-[#DBD8CC] uppercase"
            >
              TEAM IDENTITY
            </h3>
          </div>
          <span className="rounded-sm border border-[#07C894]/45 bg-[#152416]/80 px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.16em] text-[#04FC9D] uppercase">
            REQUIRED FIRST
          </span>
        </div>

        <div className="rounded-sm border border-[#07C894]/50 bg-[#050606]/90 p-5 shadow-[0_0_24px_rgba(7,200,148,0.08)] sm:p-6">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="team-name-input"
              className="font-mono-tech text-[10px] font-medium tracking-[0.18em] text-[#DBD8CC]/80 uppercase"
            >
              TEAM NAME <span className="text-[#04FC9D]">*</span>
            </label>
            {effectiveTeamNameStatus === 'checking' && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#B07D37] uppercase">
                <Loader2 className="h-3 w-3 animate-spin" />
                CHECKING...
              </span>
            )}
            {effectiveTeamNameStatus === 'available' && trimmedTeamName.length >= 2 && (
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#04FC9D] uppercase">
                <CheckCircle2 className="h-3 w-3" />
                AVAILABLE
              </span>
            )}
          </div>

          <input
            id="team-name-input"
            type="text"
            value={teamName}
            maxLength={60}
            autoFocus
            onChange={(e) => {
              const nextVal = e.target.value;
              setTeamNameStatus(nextVal.trim().length < 2 ? 'idle' : 'checking');
              onChangeTeamName(nextVal);
            }}
            onBlur={() => setTeamNameTouched(true)}
            placeholder="Enter your unique team name (e.g. Cyber Hawks)"
            aria-invalid={
              (teamNameTouched || submitAttempted) && Boolean(teamNameError)
            }
            className={`w-full rounded-sm border bg-[#050606]/95 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder:text-[#585855] transition-colors focus:outline-none ${
              (teamNameTouched || submitAttempted || effectiveTeamNameStatus === 'taken') &&
              teamNameError
                ? 'border-rose-500/80 focus:border-rose-400'
                : effectiveTeamNameStatus === 'available'
                  ? 'border-[#04FC9D]/70 focus:border-[#04FC9D]'
                  : 'border-[#585855]/55 focus:border-[#07C894]'
            }`}
          />

          {(teamNameTouched || submitAttempted || effectiveTeamNameStatus === 'taken') &&
            teamNameError && (
              <p
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 font-mono-tech text-[11px] text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{teamNameError}</span>
              </p>
            )}
        </div>
      </section>

      {/* Section A: Team Leader Details */}
      {leader && (
        <section aria-labelledby="leader-section-heading" className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#1D761C]/50 pb-2.5">
            <div className="flex items-center gap-2.5">
              <Crown className="h-4 w-4 text-[#B07D37]" />
              <h3
                id="leader-section-heading"
                className="text-sm font-bold tracking-[0.18em] text-[#DBD8CC] uppercase"
              >
                TEAM LEADER DETAILS
              </h3>
            </div>
            <span className="rounded-sm border border-[#78461B]/60 bg-[#78461B]/15 px-2.5 py-0.5 font-mono-tech text-[10px] tracking-[0.16em] text-[#B07D37] uppercase">
              PRIMARY CONTACT
            </span>
          </div>

          <ParticipantCardForm
            index={0}
            isLeader
            roleLabel="PARTICIPANT 01 — TEAM LEADER"
            participant={leader}
            errors={allErrors[0] ?? {}}
            touched={touched}
            submitAttempted={submitAttempted}
            onFieldChange={updateField}
            onFieldBlur={markTouched}
          />
        </section>
      )}

      {/* Section B: Team Members (only generated when teamSize > 1) */}
      {teamSize > 1 && members.length > 0 && (
        <section aria-labelledby="members-section-heading" className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#585855]/40 pb-2.5">
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-[#07C894]" />
              <h3
                id="members-section-heading"
                className="text-sm font-bold tracking-[0.18em] text-[#DBD8CC] uppercase"
              >
                TEAM MEMBERS
              </h3>
            </div>
            <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#585855] uppercase">
              {members.length} {members.length === 1 ? 'MEMBER' : 'MEMBERS'}
            </span>
          </div>

          <div className="space-y-5">
            {members.map((member, offset) => {
              const idx = offset + 1;
              return (
                <ParticipantCardForm
                  key={idx}
                  index={idx}
                  isLeader={false}
                  roleLabel={`PARTICIPANT 0${idx + 1} — TEAM MEMBER`}
                  participant={member}
                  errors={allErrors[idx] ?? {}}
                  touched={touched}
                  submitAttempted={submitAttempted}
                  onFieldChange={updateField}
                  onFieldBlur={markTouched}
                />
              );
            })}
          </div>
        </section>
      )}

      {submitAttempted && hasAnyErrors && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-sm border border-rose-500/60 bg-rose-950/35 px-4 py-3 text-xs text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>
            Please resolve the highlighted errors above before proceeding to payment.
          </span>
        </div>
      )}

      <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-[#585855]/30 pt-6 sm:flex-row">
        <button
          type="button"
          onClick={onBackToTeamSize}
          disabled={isProceeding}
          className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#585855]/60 bg-[#050606]/85 px-6 py-3 font-mono-tech text-xs font-medium tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors duration-200 hover:border-[#B07D37] hover:text-[#B07D37] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B07D37] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>BACK</span>
        </button>

        <button
          type="submit"
          disabled={isProceeding}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-[#07C894]/70 bg-gradient-to-r from-[#152416] via-[#1D761C] to-[#152416] px-8 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#DBD8CC] uppercase shadow-[0_0_22px_rgba(7,200,148,0.22)] transition-all duration-200 hover:border-[#04FC9D] hover:text-[#04FC9D] hover:shadow-[0_0_30px_rgba(4,252,157,0.3)] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <span>{isProceeding ? 'PROCEEDING...' : 'PROCEED TO PAYMENT'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};

interface ParticipantCardFormProps {
  index: number;
  isLeader: boolean;
  roleLabel: string;
  participant: ParticipantInput;
  errors: ParticipantErrors;
  touched: Record<string, boolean>;
  submitAttempted: boolean;
  onFieldChange: <K extends keyof ParticipantInput>(
    index: number,
    field: K,
    value: ParticipantInput[K],
  ) => void;
  onFieldBlur: (index: number, field: keyof ParticipantInput) => void;
}

const ParticipantCardForm: React.FC<ParticipantCardFormProps> = ({
  index,
  isLeader,
  roleLabel,
  participant,
  errors,
  touched,
  submitAttempted,
  onFieldChange,
  onFieldBlur,
}) => {
  const showError = (field: keyof ParticipantErrors) =>
    (submitAttempted || touched[`${index}-${field}`]) && Boolean(errors[field]);

  const isFieldValid = (field: keyof ParticipantErrors) =>
    Boolean(participant[field]?.trim()) && !errors[field];

  const inputClass = (field: keyof ParticipantErrors) => {
    if (showError(field)) {
      return 'border-rose-500/75 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30';
    }
    if (isFieldValid(field)) {
      return 'border-[#1D761C]/80 focus:border-[#07C894] focus:ring-1 focus:ring-[#07C894]/25 focus:shadow-[0_0_12px_rgba(7,200,148,0.16)]';
    }
    return 'border-[#585855]/50 focus:border-[#07C894] focus:ring-1 focus:ring-[#07C894]/25 focus:shadow-[0_0_12px_rgba(7,200,148,0.16)]';
  };

  const isCardComplete = Object.keys(errors).length === 0;

  return (
    <div
      className={`rounded-sm border p-5 backdrop-blur-md transition-colors duration-200 sm:p-6 ${
        isLeader
          ? 'border-[#1D761C]/65 bg-[#152416]/25 shadow-[0_0_24px_rgba(29,118,28,0.12)]'
          : 'border-[#585855]/45 bg-[#050606]/80 hover:border-[#585855]/75'
      }`}
    >
      <div className="mb-5 flex items-center justify-between border-b border-[#585855]/30 pb-3">
        <span
          className={`font-mono-tech text-xs font-medium tracking-[0.2em] uppercase ${
            isLeader ? 'text-[#04FC9D]' : 'text-[#07C894]'
          }`}
        >
          {roleLabel}
        </span>
        {isCardComplete && (
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.15em] text-[#07C894] uppercase">
            <CheckCircle2 className="h-3.5 w-3.5" />
            VERIFIED
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* 1. Full Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`p-${index}-name`}
              className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
            >
              Full Name <span className="text-[#07C894]">*</span>
            </label>
            {isFieldValid('fullName') && (
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#07C894]"
              />
            )}
          </div>
          <input
            id={`p-${index}-name`}
            type="text"
            autoComplete="name"
            value={participant.fullName}
            onChange={(e) => onFieldChange(index, 'fullName', e.target.value)}
            onBlur={() => onFieldBlur(index, 'fullName')}
            aria-invalid={showError('fullName')}
            aria-describedby={showError('fullName') ? `p-${index}-name-err` : undefined}
            placeholder="e.g. Aarav Sharma"
            className={`w-full rounded-sm border bg-[#050606]/90 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder-[#585855] transition-all duration-200 focus:outline-none ${inputClass('fullName')}`}
          />
          {showError('fullName') && (
            <p
              id={`p-${index}-name-err`}
              role="alert"
              className="flex items-center gap-1.5 font-mono-tech text-[11px] text-rose-400"
            >
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        {/* 2. Email Address */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`p-${index}-email`}
              className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
            >
              Email Address <span className="text-[#07C894]">*</span>
            </label>
            {isFieldValid('email') && (
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#07C894]"
              />
            )}
          </div>
          <input
            id={`p-${index}-email`}
            type="email"
            autoComplete="email"
            value={participant.email}
            onChange={(e) => onFieldChange(index, 'email', e.target.value)}
            onBlur={() => onFieldBlur(index, 'email')}
            aria-invalid={showError('email')}
            aria-describedby={showError('email') ? `p-${index}-email-err` : undefined}
            placeholder="e.g. aarav@college.edu"
            className={`w-full rounded-sm border bg-[#050606]/90 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder-[#585855] transition-all duration-200 focus:outline-none ${inputClass('email')}`}
          />
          {showError('email') && (
            <p
              id={`p-${index}-email-err`}
              role="alert"
              className="flex items-center gap-1.5 font-mono-tech text-[11px] text-rose-400"
            >
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* 3. Mobile Number */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`p-${index}-phone`}
              className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
            >
              Mobile Number <span className="text-[#07C894]">*</span>
            </label>
            {isFieldValid('phone') && (
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#07C894]"
              />
            )}
          </div>
          <input
            id={`p-${index}-phone`}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={participant.phone}
            onChange={(e) => onFieldChange(index, 'phone', e.target.value)}
            onBlur={() => onFieldBlur(index, 'phone')}
            aria-invalid={showError('phone')}
            aria-describedby={showError('phone') ? `p-${index}-phone-err` : undefined}
            placeholder="10-digit Indian mobile (e.g. 9876543210)"
            className={`w-full rounded-sm border bg-[#050606]/90 px-3.5 py-2.5 font-mono-tech text-sm text-[#DBD8CC] placeholder-[#585855] transition-all duration-200 focus:outline-none ${inputClass('phone')}`}
          />
          {showError('phone') && (
            <p
              id={`p-${index}-phone-err`}
              role="alert"
              className="flex items-center gap-1.5 font-mono-tech text-[11px] text-rose-400"
            >
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        {/* 4. Academic Year */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span
              id={`p-${index}-year-label`}
              className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
            >
              Academic Year <span className="text-[#07C894]">*</span>
            </span>
            {isFieldValid('academicYear') && (
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#07C894]"
              />
            )}
          </div>
          <div
            role="radiogroup"
            aria-labelledby={`p-${index}-year-label`}
            className="grid grid-cols-2 gap-2"
          >
            {ACADEMIC_YEARS.map((year) => {
              const selected = participant.academicYear === year;
              return (
                <button
                  key={year}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    onFieldChange(index, 'academicYear', year);
                    onFieldBlur(index, 'academicYear');
                  }}
                  className={`rounded-sm border px-3 py-2.5 font-mono-tech text-xs transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] ${
                    selected
                      ? 'border-[#07C894] bg-[#152416]/90 text-[#04FC9D] shadow-[0_0_14px_rgba(7,200,148,0.18)]'
                      : 'border-[#585855]/50 bg-[#050606]/90 text-[#DBD8CC]/75 hover:border-[#07C894]/60'
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
          {showError('academicYear') && (
            <p
              id={`p-${index}-year-err`}
              role="alert"
              className="flex items-center gap-1.5 font-mono-tech text-[11px] text-rose-400"
            >
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{errors.academicYear}</span>
            </p>
          )}
        </div>

        {/* 5. Department */}
        <div className="space-y-1.5 md:col-span-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`p-${index}-dept`}
              className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
            >
              Department <span className="text-[#07C894]">*</span>
            </label>
            {isFieldValid('department') && (
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#07C894]"
              />
            )}
          </div>
          <input
            id={`p-${index}-dept`}
            type="text"
            autoComplete="organization-title"
            value={participant.department}
            onChange={(e) => onFieldChange(index, 'department', e.target.value)}
            onBlur={() => onFieldBlur(index, 'department')}
            aria-invalid={showError('department')}
            aria-describedby={showError('department') ? `p-${index}-dept-err` : undefined}
            placeholder="Enter your department (e.g. Computer Engineering)"
            className={`w-full rounded-sm border bg-[#050606]/90 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder-[#585855] transition-all duration-200 focus:outline-none ${inputClass('department')}`}
          />
          {showError('department') && (
            <p
              id={`p-${index}-dept-err`}
              role="alert"
              className="flex items-center gap-1.5 font-mono-tech text-[11px] text-rose-400"
            >
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{errors.department}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
