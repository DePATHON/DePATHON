import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  AlertCircle,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  AcademicYear,
  ParticipantInput,
  TeamSize,
} from '../../types/registration';

interface ParticipantFormStepProps {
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
  1: 'INDIVIDUAL (1 Participant)',
  2: 'DUO (2 Participants)',
  3: 'SQUAD (3 Participants)',
  4: 'FULL TEAM (4 Participants)',
};

const ACADEMIC_YEARS: AcademicYear[] = ['First Year', 'Second Year'];

const DEPARTMENT_SUGGESTIONS = [
  'Computer Engineering',
  'Information Technology',
  'AI & Data Science',
  'AI & Machine Learning',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Civil Engineering',
];

function validateParticipant(p: ParticipantInput): ParticipantErrors {
  const errors: ParticipantErrors = {};

  if (!p.fullName.trim() || p.fullName.trim().length < 2) {
    errors.fullName = 'Enter full name (at least 2 characters).';
  }

  const emailTrimmed = p.email.trim();
  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Enter a valid email address.';
  }

  const digits = p.phone.replace(/\D/g, '');
  if (digits.length !== 10) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (p.academicYear !== 'First Year' && p.academicYear !== 'Second Year') {
    errors.academicYear = 'Select First Year or Second Year.';
  }

  if (!p.department.trim() || p.department.trim().length < 2) {
    errors.department = 'Enter department name.';
  }

  return errors;
}

export const ParticipantFormStep: React.FC<ParticipantFormStepProps> = ({
  teamSize,
  participants,
  onChangeParticipants,
  onBackToTeamSize,
  onContinueToPayment,
}) => {
  const [showSummary, setShowSummary] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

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

  const allErrors = participants.map(validateParticipant);
  const hasAnyErrors = allErrors.some((err) => Object.keys(err).length > 0);

  const handleReviewSummary = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (!hasAnyErrors) {
      setShowSummary(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (showSummary) {
    const leader = participants[0];
    return (
      <section aria-labelledby="summary-heading" className="space-y-6">
        <div className="space-y-2 text-center">
          <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
            STEP 02 // REGISTRATION SUMMARY
          </p>
          <h2
            id="summary-heading"
            className="font-display text-xl font-semibold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-2xl"
          >
            VERIFY YOUR SQUAD INTEL
          </h2>
          <p className="text-sm text-[#DBD8CC]/70">
            Review all participant records before proceeding to the ₹60 payment gateway.
          </p>
        </div>

        {/* Summary Overview Card */}
        <div className="rounded-sm border border-[#07C894]/45 bg-[#050606]/85 p-5 shadow-[0_0_30px_rgba(7,200,148,0.08)] backdrop-blur-xl sm:p-7">
          <div className="grid grid-cols-1 gap-4 border-b border-[#585855]/30 pb-5 sm:grid-cols-3">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#585855] uppercase">
                REGISTRATION TYPE
              </span>
              <p className="mt-1 font-display text-sm font-semibold tracking-wider text-[#04FC9D]">
                {TEAM_TYPE_LABELS[teamSize]}
              </p>
            </div>
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#585855] uppercase">
                TOTAL PARTICIPANTS
              </span>
              <p className="mt-1 font-mono-tech text-sm font-medium text-[#DBD8CC]">
                {teamSize} {teamSize === 1 ? 'Participant' : 'Participants'}
              </p>
            </div>
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#585855] uppercase">
                TEAM LEADER
              </span>
              <p className="mt-1 font-medium text-sm text-[#DBD8CC]">{leader?.fullName}</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <h3 className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B07D37] uppercase">
              REGISTERED ROSTER
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {participants.map((p, idx) => (
                <div
                  key={idx}
                  className="rounded-sm border border-[#1D761C]/40 bg-[#152416]/35 p-4"
                >
                  <div className="flex items-center justify-between border-b border-[#585855]/25 pb-2">
                    <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#04FC9D] uppercase">
                      PARTICIPANT 0{idx + 1} – {idx === 0 ? 'TEAM LEADER' : 'TEAM MEMBER'}
                    </span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#07C894]" />
                  </div>
                  <dl className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#585855]">Name</dt>
                      <dd className="text-right font-medium text-[#DBD8CC]">{p.fullName}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#585855]">Email</dt>
                      <dd className="truncate text-right font-mono-tech text-[#DBD8CC]/90">
                        {p.email}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#585855]">Mobile</dt>
                      <dd className="text-right font-mono-tech text-[#DBD8CC]/90">{p.phone}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#585855]">Academic Year</dt>
                      <dd className="text-right text-[#DBD8CC]/90">{p.academicYear}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#585855]">Department</dt>
                      <dd className="text-right text-[#DBD8CC]/90">{p.department}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-sm border border-[#78461B]/45 bg-[#050606]/90 px-4 py-3 sm:flex-row">
            <span className="font-mono-tech text-xs tracking-[0.16em] text-[#DBD8CC]/80 uppercase">
              TOTAL REGISTRATION FEE
            </span>
            <span className="font-display text-lg font-semibold tracking-wider text-[#B07D37]">
              ₹60 ONLY <span className="font-mono-tech text-xs text-[#585855]">(PER TEAM)</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setShowSummary(false)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#585855]/60 bg-[#050606]/85 px-6 py-3 font-mono-tech text-xs tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors hover:border-[#B07D37] hover:text-[#B07D37] sm:w-auto"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>EDIT DETAILS</span>
          </button>

          <button
            type="button"
            onClick={onContinueToPayment}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-[#07C894]/70 bg-gradient-to-r from-[#152416] via-[#1D761C]/80 to-[#152416] px-7 py-3 font-mono-tech text-xs font-medium tracking-[0.2em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.3)] sm:w-auto"
          >
            <span>CONTINUE TO PAYMENT</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={handleReviewSummary} noValidate className="space-y-8">
      <div className="space-y-2 text-center">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
          STEP 02 // PARTICIPANT DETAILS
        </p>
        <h2 className="font-display text-xl font-semibold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-2xl">
          ENTER SQUAD CREDENTIALS
        </h2>
        <p className="text-sm text-[#DBD8CC]/70">
          Selected mode:{' '}
          <span className="font-mono-tech text-[#04FC9D]">{TEAM_TYPE_LABELS[teamSize]}</span>
        </p>
      </div>

      {/* Team Leader Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#1D761C]/40 pb-2">
          <UserCheck className="h-4 w-4 text-[#04FC9D]" />
          <h3 className="font-display text-sm font-semibold tracking-[0.18em] text-[#DBD8CC] uppercase">
            TEAM LEADER DETAILS
          </h3>
        </div>

        <ParticipantCardForm
          index={0}
          roleLabel="PARTICIPANT 01 – TEAM LEADER"
          participant={participants[0]}
          errors={allErrors[0]}
          touched={touched}
          submitAttempted={submitAttempted}
          onFieldChange={updateField}
          onFieldBlur={markTouched}
        />
      </div>

      {/* Team Members Section (when teamSize > 1) */}
      {teamSize > 1 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-[#78461B]/45 pb-2">
            <Users className="h-4 w-4 text-[#B07D37]" />
            <h3 className="font-display text-sm font-semibold tracking-[0.18em] text-[#DBD8CC] uppercase">
              YOUR TEAM MEMBERS
            </h3>
          </div>

          <div className="space-y-5">
            {participants.slice(1).map((member, offset) => {
              const idx = offset + 1;
              return (
                <ParticipantCardForm
                  key={idx}
                  index={idx}
                  roleLabel={`PARTICIPANT 0${idx + 1} – TEAM MEMBER`}
                  participant={member}
                  errors={allErrors[idx]}
                  touched={touched}
                  submitAttempted={submitAttempted}
                  onFieldChange={updateField}
                  onFieldBlur={markTouched}
                />
              );
            })}
          </div>
        </div>
      )}

      <datalist id="depathon-departments">
        {DEPARTMENT_SUGGESTIONS.map((dept) => (
          <option key={dept} value={dept} />
        ))}
      </datalist>

      {submitAttempted && hasAnyErrors && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-sm border border-rose-500/45 bg-rose-950/30 px-4 py-3 text-xs text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>Please fix the highlighted fields above before reviewing your summary.</span>
        </div>
      )}

      <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-[#585855]/25 pt-6 sm:flex-row">
        <button
          type="button"
          onClick={onBackToTeamSize}
          className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#585855]/60 bg-[#050606]/85 px-6 py-3 font-mono-tech text-xs tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors hover:border-[#B07D37] hover:text-[#B07D37] sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>CHANGE TEAM SIZE</span>
        </button>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-[#07C894]/70 bg-gradient-to-r from-[#152416] via-[#1D761C]/80 to-[#152416] px-7 py-3 font-mono-tech text-xs font-medium tracking-[0.2em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.3)] sm:w-auto"
        >
          <span>REVIEW SUMMARY</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};

interface ParticipantCardFormProps {
  index: number;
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
      return 'border-rose-500/70 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30';
    }
    if (isFieldValid(field)) {
      return 'border-[#1D761C]/75 focus:border-[#04FC9D] focus:ring-1 focus:ring-[#04FC9D]/25';
    }
    return 'border-[#585855]/50 focus:border-[#07C894] focus:ring-1 focus:ring-[#07C894]/25';
  };

  return (
    <div className="rounded-sm border border-[#585855]/40 bg-[#050606]/80 p-5 backdrop-blur-md transition-colors hover:border-[#1D761C]/60 sm:p-6">
      <div className="mb-5 flex items-center justify-between border-b border-[#585855]/25 pb-3">
        <span className="font-mono-tech text-xs tracking-[0.2em] text-[#04FC9D] uppercase">
          {roleLabel}
        </span>
        {Object.keys(errors).length === 0 && (
          <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.15em] text-[#07C894] uppercase">
            <CheckCircle2 className="h-3.5 w-3.5" />
            COMPLETE
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label
            htmlFor={`p-${index}-name`}
            className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
          >
            Full Name <span className="text-[#04FC9D]">*</span>
          </label>
          <input
            id={`p-${index}-name`}
            type="text"
            value={participant.fullName}
            onChange={(e) => onFieldChange(index, 'fullName', e.target.value)}
            onBlur={() => onFieldBlur(index, 'fullName')}
            placeholder="e.g. Aarav Sharma"
            className={`w-full rounded-sm border bg-[#050606]/95 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder-[#585855] transition-all focus:outline-none ${inputClass('fullName')}`}
          />
          {showError('fullName') && (
            <p className="font-mono-tech text-[11px] text-rose-400">{errors.fullName}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor={`p-${index}-email`}
            className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
          >
            Email Address <span className="text-[#04FC9D]">*</span>
          </label>
          <input
            id={`p-${index}-email`}
            type="email"
            value={participant.email}
            onChange={(e) => onFieldChange(index, 'email', e.target.value)}
            onBlur={() => onFieldBlur(index, 'email')}
            placeholder="e.g. aarav@college.edu"
            className={`w-full rounded-sm border bg-[#050606]/95 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder-[#585855] transition-all focus:outline-none ${inputClass('email')}`}
          />
          {showError('email') && (
            <p className="font-mono-tech text-[11px] text-rose-400">{errors.email}</p>
          )}
        </div>

        {/* Mobile Number */}
        <div className="space-y-1.5">
          <label
            htmlFor={`p-${index}-phone`}
            className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
          >
            Mobile Number (10 Digits) <span className="text-[#04FC9D]">*</span>
          </label>
          <input
            id={`p-${index}-phone`}
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={participant.phone}
            onChange={(e) => onFieldChange(index, 'phone', e.target.value)}
            onBlur={() => onFieldBlur(index, 'phone')}
            placeholder="9876543210"
            className={`w-full rounded-sm border bg-[#050606]/95 px-3.5 py-2.5 font-mono-tech text-sm text-[#DBD8CC] placeholder-[#585855] transition-all focus:outline-none ${inputClass('phone')}`}
          />
          {showError('phone') && (
            <p className="font-mono-tech text-[11px] text-rose-400">{errors.phone}</p>
          )}
        </div>

        {/* Academic Year */}
        <div className="space-y-1.5">
          <span className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase">
            Academic Year <span className="text-[#04FC9D]">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2">
            {ACADEMIC_YEARS.map((year) => {
              const selected = participant.academicYear === year;
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    onFieldChange(index, 'academicYear', year);
                    onFieldBlur(index, 'academicYear');
                  }}
                  className={`rounded-sm border px-3 py-2.5 font-mono-tech text-xs transition-all ${
                    selected
                      ? 'border-[#04FC9D] bg-[#152416]/90 text-[#04FC9D] shadow-[0_0_14px_rgba(4,252,157,0.16)]'
                      : 'border-[#585855]/50 bg-[#050606]/95 text-[#DBD8CC]/75 hover:border-[#07C894]/60'
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
          {showError('academicYear') && (
            <p className="font-mono-tech text-[11px] text-rose-400">{errors.academicYear}</p>
          )}
        </div>

        {/* Department */}
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor={`p-${index}-dept`}
            className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase"
          >
            Department <span className="text-[#04FC9D]">*</span>
          </label>
          <input
            id={`p-${index}-dept`}
            type="text"
            list="depathon-departments"
            value={participant.department}
            onChange={(e) => onFieldChange(index, 'department', e.target.value)}
            onBlur={() => onFieldBlur(index, 'department')}
            placeholder="e.g. Computer Engineering"
            className={`w-full rounded-sm border bg-[#050606]/95 px-3.5 py-2.5 text-sm text-[#DBD8CC] placeholder-[#585855] transition-all focus:outline-none ${inputClass('department')}`}
          />
          {showError('department') && (
            <p className="font-mono-tech text-[11px] text-rose-400">{errors.department}</p>
          )}
        </div>
      </div>
    </div>
  );
};
