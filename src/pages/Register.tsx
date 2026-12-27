import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, AlertCircle, Database } from 'lucide-react';
import { DoomsdayBackdrop } from '../components/register/DoomsdayBackdrop';
import { ParticipantFormStep } from '../components/register/ParticipantFormStep';
import { PaymentStep } from '../components/register/PaymentStep';
import { ProfileStep } from '../components/register/ProfileStep';
import { StepIndicator, type RegisterStep } from '../components/register/StepIndicator';
import { TeamSizeStep } from '../components/register/TeamSizeStep';
import {
  createRegistration,
  getRegistrationById,
  isDevMockMode,
  submitPaymentClaim,
} from '../services/registrationService';
import type {
  ParticipantInput,
  RegistrationRecord,
  TeamSize,
} from '../types/registration';

const ACTIVE_REG_STORAGE_KEY = 'depathon_active_registration_id';

function createEmptyParticipant(role: 'LEADER' | 'MEMBER'): ParticipantInput {
  return {
    fullName: '',
    email: '',
    phone: '',
    academicYear: 'First Year',
    department: '',
    role,
  };
}

function resizeParticipants(
  current: ParticipantInput[],
  size: TeamSize,
): ParticipantInput[] {
  const next: ParticipantInput[] = [];
  for (let i = 0; i < size; i++) {
    const role: 'LEADER' | 'MEMBER' = i === 0 ? 'LEADER' : 'MEMBER';
    const existing = current[i];
    if (existing) {
      next.push({ ...existing, role });
    } else {
      next.push(createEmptyParticipant(role));
    }
  }
  return next;
}

export function Register() {
  const [step, setStep] = useState<RegisterStep>(1);
  const [teamSize, setTeamSize] = useState<TeamSize | null>(null);
  const [participants, setParticipants] = useState<ParticipantInput[]>([
    createEmptyParticipant('LEADER'),
  ]);
  const [activeRegistration, setActiveRegistration] =
    useState<RegistrationRecord | null>(null);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const devMockMode = isDevMockMode();

  const persistActiveId = (regNumber: string | null) => {
    try {
      if (regNumber) {
        window.localStorage.setItem(ACTIVE_REG_STORAGE_KEY, regNumber);
      } else {
        window.localStorage.removeItem(ACTIVE_REG_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const loadRegistration = useCallback(async (idOrNumber: string) => {
    const record = await getRegistrationById(idOrNumber);
    if (record) {
      setActiveRegistration(record);
      persistActiveId(record.registrationNumber);
      setStep(4);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const params = new URLSearchParams(window.location.search);
        const queryId = params.get('id')?.trim();
        let storedId: string | null = null;
        try {
          storedId = window.localStorage.getItem(ACTIVE_REG_STORAGE_KEY);
        } catch {
          storedId = null;
        }

        const targetId = queryId || storedId;
        if (targetId) {
          const found = await getRegistrationById(targetId);
          if (!cancelled && found) {
            setActiveRegistration(found);
            persistActiveId(found.registrationNumber);
            setStep(4);
          } else if (!cancelled && queryId) {
            setLookupError(`No registration found for "${queryId}".`);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoadingInitial(false);
        }
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBackToHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectTeamSize = (size: TeamSize) => {
    setTeamSize(size);
    setParticipants((prev) => resizeParticipants(prev, size));
  };

  const handleLookupId = async (idOrNumber: string) => {
    setLookupError(null);
    setIsLookingUp(true);
    try {
      const found = await loadRegistration(idOrNumber);
      if (!found) {
        setLookupError(`Registration "${idOrNumber}" was not found.`);
      }
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Unable to look up registration.',
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleCompletePayment = async (payload: {
    transactionReference: string;
    screenshotDataUrl?: string;
  }) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      let targetReg = activeRegistration;
      if (!targetReg) {
        if (!teamSize) {
          throw new Error('Team size is missing. Please restart registration.');
        }
        targetReg = await createRegistration({
          teamSize,
          participants,
        });
      }

      const updated = await submitPaymentClaim(targetReg.id, payload);
      setActiveRegistration(updated);
      persistActiveId(updated.registrationNumber);
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to submit payment claim. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayLater = async () => {
    if (!teamSize) return;
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const created = await createRegistration({
        teamSize,
        participants,
      });
      setActiveRegistration(created);
      persistActiveId(created.registrationNumber);
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to save registration. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshStatus = async () => {
    if (!activeRegistration) return;
    setIsRefreshing(true);
    try {
      const fresh = await getRegistrationById(activeRegistration.registrationNumber);
      if (fresh) {
        setActiveRegistration(fresh);
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleStartNewRegistration = () => {
    persistActiveId(null);
    setActiveRegistration(null);
    setTeamSize(null);
    setParticipants([createEmptyParticipant('LEADER')]);
    setErrorMessage(null);
    setLookupError(null);
    if (window.location.search) {
      window.history.replaceState({}, '', '/register');
    }
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-dvh bg-[#050606] text-[#DBD8CC] selection:bg-[#1D761C] selection:text-[#04FC9D]">
      <DoomsdayBackdrop />

      {/* Top Navigation Bar */}
      <header className="relative z-20 border-b border-[#585855]/25 bg-[#050606]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={handleBackToHome}
            className="inline-flex items-center gap-2 rounded-sm border border-[#585855]/50 bg-[#050606]/90 px-3.5 py-2 font-mono-tech text-[11px] tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors hover:border-[#07C894] hover:text-[#04FC9D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>BACK TO HOME</span>
          </a>

          <a href="/" onClick={handleBackToHome} className="flex items-center gap-3">
            <img
              src="/images/depathon-logo.png"
              alt="DEPATHON Logo"
              className="h-9 w-auto object-contain sm:h-10"
            />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Dev/Mock Mode Banner */}
        {devMockMode && (
          <div
            role="status"
            className="mb-6 flex items-center justify-center gap-2.5 rounded-sm border border-[#B07D37]/55 bg-[#78461B]/20 px-4 py-2.5 text-center font-mono-tech text-[11px] tracking-[0.12em] text-[#B07D37]"
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            <span>
              DEV / MOCK MODE ACTIVE — Supabase is not configured; registrations are persisted
              locally in your browser.
            </span>
          </div>
        )}

        {/* Intro Hero */}
        <div className="mb-8 space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#78461B]/70 bg-[#050606]/85 px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.24em] uppercase">
            <span className="text-[#04FC9D]">DEPATHON</span>
            <span className="text-[#585855]">/</span>
            <span className="text-[#B07D37]">2ND EDITION</span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-[0.18em] text-[#DBD8CC] uppercase sm:text-4xl lg:text-5xl">
            JOIN THE BATTLE
          </h1>
          <p className="mx-auto max-w-xl text-sm text-[#DBD8CC]/75 sm:text-base">
            Your journey into DEPATHON begins here.
          </p>
        </div>

        {/* 4-Step Progress Indicator */}
        <div className="mb-8">
          <StepIndicator
            currentStep={step}
            onStepSelect={(target) => {
              if (!activeRegistration && target < step) {
                setStep(target);
              }
            }}
            maxReachableStep={activeRegistration ? 4 : step}
          />
        </div>

        {/* Step Content Panel */}
        {isLoadingInitial ? (
          <div className="rounded-sm border border-[#585855]/35 bg-[#050606]/80 p-12 text-center font-mono-tech text-xs tracking-[0.2em] text-[#07C894] uppercase">
            INITIALIZING REGISTRATION TERMINAL...
          </div>
        ) : (
          <div className="space-y-6">
            {errorMessage && step !== 3 && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-sm border border-rose-500/50 bg-rose-950/35 px-4 py-3 font-mono-tech text-xs text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            {step === 1 && (
              <TeamSizeStep
                selectedSize={teamSize}
                onSelectSize={handleSelectTeamSize}
                onContinue={() => {
                  if (teamSize) {
                    setStep(2);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                onLookupId={handleLookupId}
                lookupError={lookupError}
                isLookingUp={isLookingUp}
              />
            )}

            {step === 2 && teamSize && (
              <ParticipantFormStep
                teamSize={teamSize}
                participants={participants}
                onChangeParticipants={setParticipants}
                onBackToTeamSize={() => {
                  setStep(1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onContinueToPayment={() => {
                  setStep(3);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {step === 3 && (
              <PaymentStep
                existingRejectionReason={activeRegistration?.payment?.rejectionReason}
                isSubmitting={isSubmitting}
                errorMessage={errorMessage}
                isReturningPayment={Boolean(activeRegistration)}
                onBack={() => {
                  setErrorMessage(null);
                  setStep(activeRegistration ? 4 : 2);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onCompletePayment={handleCompletePayment}
                onPayLater={activeRegistration ? undefined : handlePayLater}
              />
            )}

            {step === 4 && activeRegistration && (
              <ProfileStep
                registration={activeRegistration}
                onProceedToPayment={() => {
                  setErrorMessage(null);
                  setStep(3);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onStartNewRegistration={handleStartNewRegistration}
                onRefreshStatus={handleRefreshStatus}
                isRefreshing={isRefreshing}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
