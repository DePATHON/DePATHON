import React from 'react';
import { Check } from 'lucide-react';

export type RegisterStep = 1 | 2 | 3 | 4;

interface StepIndicatorProps {
  currentStep: RegisterStep;
  onStepSelect?: (step: RegisterStep) => void;
  maxReachableStep?: RegisterStep;
}

const STEPS: { step: RegisterStep; code: string; label: string }[] = [
  { step: 1, code: '01', label: 'SELECT TEAM SIZE' },
  { step: 2, code: '02', label: 'PARTICIPANT DETAILS' },
  { step: 3, code: '03', label: 'PAYMENT' },
  { step: 4, code: '04', label: 'CONFIRMATION' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  onStepSelect,
  maxReachableStep = currentStep,
}) => {
  return (
    <nav aria-label="Registration Progress" className="w-full">
      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {STEPS.map(({ step, code, label }) => {
          const isActive = step === currentStep;
          const isCompleted = step < currentStep;
          const isClickable = Boolean(onStepSelect && step <= maxReachableStep && step !== currentStep && currentStep !== 4);

          return (
            <li key={step}>
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepSelect?.(step)}
                className={`group relative flex w-full items-center gap-2.5 rounded-sm border px-3 py-2.5 text-left transition-all duration-300 ${
                  isActive
                    ? 'border-[#07C894]/70 bg-[#152416]/85 shadow-[0_0_20px_rgba(7,200,148,0.16)]'
                    : isCompleted
                      ? 'border-[#1D761C]/50 bg-[#050606]/80 hover:border-[#07C894]/50'
                      : 'border-[#585855]/30 bg-[#050606]/60 opacity-65'
                } ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border font-mono-tech text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'border-[#04FC9D] bg-[#07C894]/20 text-[#04FC9D]'
                      : isCompleted
                        ? 'border-[#1D761C] bg-[#1D761C]/30 text-[#04FC9D]'
                        : 'border-[#585855]/50 bg-[#050606] text-[#585855]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : code}
                </span>

                <div className="min-w-0 flex-1">
                  <span
                    className={`block truncate font-mono-tech text-[10px] tracking-[0.16em] uppercase ${
                      isActive
                        ? 'text-[#04FC9D]'
                        : isCompleted
                          ? 'text-[#DBD8CC]'
                          : 'text-[#585855]'
                    }`}
                  >
                    {code}. {label}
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
