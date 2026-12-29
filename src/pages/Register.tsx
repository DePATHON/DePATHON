import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, AlertCircle, Database, LogOut } from 'lucide-react';
import '../styles/register.css';
import { DoomsdayBackdrop } from '../components/register/DoomsdayBackdrop';
import { ParticipantFormStep } from '../components/register/ParticipantFormStep';
import { PaymentStep } from '../components/register/PaymentStep';
import { ProfileStep } from '../components/register/ProfileStep';
import { StepIndicator, type RegisterStep } from '../components/register/StepIndicator';
import { TeamSizeStep } from '../components/register/TeamSizeStep';
import { useAuth } from '../hooks/useAuth';
import {
  createRegistration,
  getMyRegistration,
  getRegistrationById,
  isDevMockMode,
  submitPaymentClaim,
} from '../services/registrationService';
import type {
  ParticipantInput,
  RegistrationRecord,
  TeamSize,
} from '../types/registration';
import { navigate } from '../utils/navigation';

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
  const { user, profile, signOut } = useAuth();
  const [step, setStep] = useState<RegisterStep>(1);
  const [teamName, setTeamName] = useState('');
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

  // Pre-fill leader name & email from authenticated user when starting fresh
  useEffect(() => {
    if (activeRegistration || !user) return;
    const defaultName =
      profile?.full_name?.trim() ||
      (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : '');
    const defaultEmail = profile?.email?.trim() || user.email || '';

    if (!defaultName && !defaultEmail) return;
    setParticipants((prev) => {
      if (prev.length === 0) return prev;
      const leader = prev[0];
      if (leader.fullName || leader.email) return prev;
      const updated = [...prev];
      updated[0] = {
        ...leader,
        fullName: defaultName,
        email: defaultEmail,
      };
      return updated;
    });
  }, [activeRegistration, user, profile]);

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
        const myReg = await getMyRegistration();
        if (!cancelled && myReg) {
          setActiveRegistration(myReg);
          persistActiveId(myReg.registrationNumber);
          setStep(4);
          return;
        }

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
    navigate('/');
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
          teamName,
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
        teamName,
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
    setTeamName('');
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
    <div className="depathon-register-shell relative min-h-dvh overflow-x-hidden bg-[#050606] text-[#DBD8CC] selection:bg-[#1D761C] selection:text-[#04FC9D]">
      <DoomsdayBackdrop />

      {/* Compact Cinematic Header */}
      <header className="relative z-20 border-b border-[#585855]/30 bg-[#050606]/82 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={handleBackToHome}
            className="flex min-w-0 items-center gap-3 group"
          >
            <img
              src="/images/depathon-logo.png"
              alt="DEPATHON Logo"
              className="h-8 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03] sm:h-9"
            />
            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-gradient-to-b from-transparent via-[#585855]/70 to-transparent sm:inline-block"
            />
            <div className="hidden min-w-0 flex-col sm:flex">
              <span className="text-xs font-semibold tracking-[0.22em] text-[#DBD8CC] uppercase">
                DEPATHON
              </span>
              <span className="font-mono-tech text-[9px] tracking-[0.2em] text-[#B07D37] uppercase">
                SECOND EDITION
              </span>
            </div>
          </a>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.18em] text-[#07C894]/80 uppercase md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#04FC9D]" />
              {user?.email ? user.email : 'PORTAL ONLINE'}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[#585855]/45 md:inline-block"
            />
            <button
              type="button"
              onClick={async () => {
                persistActiveId(null);
                await signOut();
                navigate('/');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#B07D37]/50 bg-[#78461B]/20 px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] text-[#B07D37] uppercase transition-all duration-200 hover:border-[#B07D37] hover:bg-[#78461B]/35 hover:text-[#DBD8CC] sm:px-3.5 sm:text-[11px]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>LOGOUT</span>
            </button>
            <a
              href="/"
              onClick={handleBackToHome}
              className="inline-flex items-center gap-2 rounded-sm border border-[#585855]/55 bg-[#152416]/45 px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] text-[#DBD8CC] uppercase transition-all duration-200 hover:border-[#07C894] hover:bg-[#152416]/85 hover:text-[#04FC9D] sm:px-3.5 sm:text-[11px]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">BACK TO HOMEPAGE</span>
              <span className="sm:hidden">HOME</span>
            </a>
          </div>
        </div>
        <div className="dp-metallic-divider" />
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Dev/Mock Mode Banner */}
        {devMockMode && (
          <div
            role="status"
            className="mb-5 flex items-center justify-center gap-2.5 rounded-sm border border-[#B07D37]/55 bg-[#78461B]/20 px-4 py-2 text-center font-mono-tech text-[11px] tracking-[0.1em] text-[#B07D37]"
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            <span>
              DEV / MOCK MODE ACTIVE — Supabase is not configured; registrations are persisted
              locally in your browser.
            </span>
          </div>
        )}

        {/* Compact Cinematic Hero */}
        <section className="mb-6 space-y-2 text-center sm:mb-7">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#78461B]/65 bg-[#152416]/55 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#07C894]" />
            <span className="dp-micro-label text-[#DBD8CC]">
              DEPATHON <span className="text-[#07C894]">//</span> REGISTRATION PORTAL
            </span>
          </div>

          <h1 className="dp-hero-title uppercase">ENTER THE BATTLEFIELD</h1>

          <p className="dp-hero-subtitle mx-auto max-w-xl">
            Your journey into innovation begins here.
          </p>
        </section>

        {/* 4-Stage Progress Indicator */}
        <div className="mb-6 sm:mb-7">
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
          <div className="rounded-sm border border-[#585855]/35 bg-[#050606]/80 p-10 text-center font-mono-tech text-xs tracking-[0.2em] text-[#07C894] uppercase">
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
                teamName={teamName}
                onChangeTeamName={setTeamName}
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
