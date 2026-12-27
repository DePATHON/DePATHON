import React from 'react';
import { Check } from 'lucide-react';

export type RegisterStep = 1 | 2 | 3 | 4;

interface StepIndicatorProps {
  currentStep: RegisterStep;
  onStepSelect?: (step: RegisterStep) => void;
  maxReachableStep?: RegisterStep;
}

const STEPS: { step: RegisterStep; code: string; label: string; shortLabel: string }[] = [
  { step: 1, code: 'STAGE 01', label: 'TEAM SIZE', shortLabel: 'TEAM SIZE' },
  { step: 2, code: 'STAGE 02', label: 'PARTICIPANT DETAILS', shortLabel: 'PARTICIPANTS' },
  { step: 3, code: 'STAGE 03', label: 'PAYMENT', shortLabel: 'PAYMENT' },
  { step: 4, code: 'STAGE 04', label: 'CONFIRMATION', shortLabel: 'CONFIRMATION' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  onStepSelect,
  maxReachableStep = currentStep,
}) => {
  const progressPercent = ((currentStep - 1) / (STEPS.length - 1)) * 100;
  const activeMeta = STEPS.find((s) => s.step === currentStep) ?? STEPS[0];

  return (
    <nav aria-label="Registration Progress" className="w-full">
      {/* Mobile-friendly active stage summary + thin metallic progress bar */}
      <div className="mb-2.5 flex items-center justify-between sm:hidden">
        <span className="font-mono-tech text-[10px] font-medium tracking-[0.18em] text-[#04FC9D] uppercase">
          {activeMeta.code}: {activeMeta.label}
        </span>
        <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#DBD8CC]/60 uppercase">
          {currentStep} / {STEPS.length}
        </span>
      </div>

      {/* Thin metallic progress track */}
      <div className="relative mb-3 h-[2px] w-full overflow-hidden rounded-full bg-[#585855]/35">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#1D761C] via-[#07C894] to-[#04FC9D] transition-all duration-300 ease-out"
          style={{ width: `${Math.max(progressPercent, 8)}%` }}
        />
      </div>

      {/* 4-Stage Grid (2x2 on mobile, 4-col on sm+) */}
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
        {STEPS.map(({ step, code, label, shortLabel }) => {
          const isActive = step === currentStep;
          const isCompleted = step < currentStep;
          const isClickable = Boolean(
            onStepSelect &&
              step <= maxReachableStep &&
              step !== currentStep &&
              currentStep !== 4,
          );

          return (
            <li key={step}>
              <button
                type="button"
                disabled={!isClickable}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => isClickable && onStepSelect?.(step)}
                className={`group relative flex w-full items-center gap-2.5 rounded-sm border px-2.5 py-2 text-left transition-all duration-200 sm:px-3 sm:py-2.5 ${
                  isActive
                    ? 'border-[#07C894]/75 bg-[#152416]/90 shadow-[0_0_18px_rgba(7,200,148,0.14)]'
                    : isCompleted
                      ? 'border-[#1D761C]/55 bg-[#050606]/85 hover:border-[#07C894]/60'
                      : 'border-[#585855]/30 bg-[#050606]/60 opacity-65'
                } ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border font-mono-tech text-[10px] font-medium transition-colors duration-200 ${
                    isActive
                      ? 'border-[#04FC9D]/85 bg-[#07C894]/20 text-[#04FC9D]'
                      : isCompleted
                        ? 'border-[#1D761C] bg-[#1D761C]/30 text-[#07C894]'
                        : 'border-[#585855]/45 bg-[#050606] text-[#DBD8CC]/50'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : `0${step}`}
                </span>

                <div className="min-w-0 flex-1">
                  <span
                    className={`block font-mono-tech text-[9px] tracking-[0.16em] uppercase transition-colors duration-200 ${
                      isActive
                        ? 'text-[#07C894]'
                        : isCompleted
                          ? 'text-[#B07D37]'
                          : 'text-[#585855]'
                    }`}
                  >
                    {code}
                  </span>
                  <span
                    className={`block truncate text-[11px] font-medium tracking-[0.06em] uppercase transition-colors duration-200 sm:text-xs ${
                      isActive
                        ? 'text-[#DBD8CC]'
                        : isCompleted
                          ? 'text-[#DBD8CC]/85'
                          : 'text-[#DBD8CC]/50'
                    }`}
                  >
                    <span className="sm:hidden">{shortLabel}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </span>
                </div>

                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-px h-px bg-gradient-to-r from-transparent via-[#04FC9D] to-transparent"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
