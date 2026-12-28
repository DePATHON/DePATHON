import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { ProblemStatement } from '../../data/problemStatements';
import { CornerBracketsSvg } from './CornerBracketsSvg';

interface ProblemDetailModalProps {
  problem: ProblemStatement | null;
  onClose: () => void;
}

export const ProblemDetailModal: React.FC<ProblemDetailModalProps> = ({
  problem,
  onClose,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!problem) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [problem, onClose]);

  if (!problem) return null;

  const isHardware = problem.category === 'hardware';

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ps-detail-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="ps-animate-modal relative w-full max-w-2xl border border-[#07C894]/70 bg-gradient-to-b from-[#0A1E17] via-[#07110E] to-[#050606] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(7,200,148,0.16)] sm:p-8"
      >
        <CornerBracketsSvg accent={isHardware ? 'gold' : 'emerald'} />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono-tech text-xs font-bold tracking-[0.22em] text-[#07C894] uppercase">
                {problem.number}
              </span>
              <span
                className={`border px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold tracking-[0.18em] uppercase ${
                  isHardware
                    ? 'border-[#B99A55]/50 bg-[#1C1A10]/90 text-[#E6C77A]'
                    : 'border-[#07C894]/40 bg-[#0A261C]/90 text-[#76FF9B]'
                }`}
              >
                {isHardware ? 'HARDWARE' : 'SOFTWARE'}
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#A7A7A7] uppercase">
                {problem.domainName}
              </span>
            </div>

            <h2
              id="ps-detail-modal-title"
              className="font-display text-xl font-bold tracking-[0.05em] text-[#F5F5F5] uppercase sm:text-2xl"
            >
              {problem.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close problem statement details"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#176B45]/80 bg-[#071A12]/85 text-[#DBD8CC] transition-colors hover:border-[#07C894] hover:text-[#76FF9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="my-5 h-px w-full bg-gradient-to-r from-[#07C894]/60 via-[#176B45]/35 to-transparent" />

        {/* Body */}
        {isHardware ? (
          <div className="space-y-4">
            <div className="border-l-2 border-[#07C894]/75 bg-[#071712]/90 px-4 py-3.5">
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[#07C894] uppercase">
                PROBLEM
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#F5F5F5]/90 sm:text-[15px]">
                {problem.problem}
              </p>
            </div>

            <div className="border-l-2 border-[#B99A55]/80 bg-[#121610]/90 px-4 py-3.5">
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[#B99A55] uppercase">
                EXPECTED SOLUTION
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#F5F5F5]/90 sm:text-[15px]">
                {problem.expectedSolution}
              </p>
            </div>
          </div>
        ) : (
          <div className="border-l-2 border-[#07C894]/75 bg-[#071712]/90 px-4 py-4">
            <p className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[#07C894] uppercase">
              PROBLEM BRIEF
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#F5F5F5]/90 sm:text-[15px]">
              {problem.description}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#A7A7A7] uppercase">
            DEPATHON 2027 // OFFICIAL CHALLENGE
          </span>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border border-[#07C894]/70 bg-[#0B3D29]/80 px-4 py-2 font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#F5F5F5] uppercase transition-colors hover:border-[#76FF9B] hover:bg-[#176B45]/85 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894]"
          >
            CLOSE BRIEF
          </button>
        </div>
      </div>
    </div>
  );
};
