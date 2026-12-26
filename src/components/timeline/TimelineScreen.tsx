import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DEPATHON_MILESTONES, type DepathonMilestone } from '../../data/depathonTimeline';
import { CharacterDialogue } from './CharacterDialogue';
import { TimelineBranches } from './TimelineBranches';
import { TimelineMilestones } from './TimelineMilestones';

export interface TimelineScreenProps {
  isOpen: boolean;
  showDetails?: boolean;
  milestones?: DepathonMilestone[];
  selectedMilestoneId: string | null;
  onSelectMilestone: (milestone: DepathonMilestone) => void;
  onClearSelection?: () => void;
  onClose: () => void;
  dialogueText?: string;
  dialogueDurationMs?: number | null;
  isTalking?: boolean;
  isActivating?: boolean;
  prefersReducedMotion?: boolean;
}

export function TimelineScreen({
  isOpen,
  showDetails = true,
  milestones = DEPATHON_MILESTONES,
  selectedMilestoneId,
  onSelectMilestone,
  onClearSelection,
  onClose,
  dialogueText = '',
  dialogueDurationMs = null,
  isTalking = false,
  isActivating = false,
  prefersReducedMotion = false,
}: TimelineScreenProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DePATHON Interactive Branching Timeline"
      className="relative flex h-full min-h-0 w-full flex-col justify-between p-3 sm:p-5 lg:p-6 md:h-dvh md:overflow-hidden"
    >
      {/* Subtle DePATHON Header & Back Control */}
      <header
        className={`relative z-20 mx-auto mb-2 flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-between gap-3 transition-opacity duration-300 sm:mb-3 ${
          showDetails ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex flex-col">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#B99A55]">
            DEVGUILD // DePATHON
          </span>
          <div className="mt-1 flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#F59E0B]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold tracking-wide text-[#F5F5F5] sm:text-xl">
              TEMPORAL_ROUTING // SACRED_TIMELINE
            </h2>
            <span className="tcr-terminal-cursor inline-block h-3.5 w-1.5 bg-amber-300" aria-hidden="true" />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B99A55]/50 bg-[#090A08]/90 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:border-[#FEF08A] hover:text-[#FEF08A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          BACK TO WORKSTATION
        </button>
      </header>

      {/* Retro Curved Olive-Cream-Gold CRT Bezel & Dark Olive-Charcoal Screen */}
      <div className="relative z-10 mx-auto my-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center rounded-3xl border-2 border-[#B99A55]/55 bg-gradient-to-b from-[#2A281F] via-[#1B1B15] to-[#12130F] p-2.5 shadow-[inset_0_2px_10px_rgba(253,230,138,0.16),0_24px_80px_rgba(0,0,0,0.85)] sm:p-3.5">
        <div className="relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#B99A55]/35 bg-[#0D110C] p-3 shadow-[inset_0_0_48px_rgba(0,0,0,0.8)] sm:p-4">
          <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center gap-3">
            <TimelineBranches
              milestones={milestones}
              mode={showDetails ? 'interactive' : 'preview'}
              selectedId={selectedMilestoneId}
              hoveredId={hoveredId}
              onSelectMilestone={onSelectMilestone}
              onHoverMilestone={setHoveredId}
              isActivating={isActivating}
              prefersReducedMotion={prefersReducedMotion}
              className="max-h-[46dvh]"
            />

            {/* Selectable Milestone Detail Panel */}
            <div
              className={`shrink-0 transition-all duration-300 ${
                showDetails ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
              }`}
            >
              <TimelineMilestones
                milestones={milestones}
                selectedId={selectedMilestoneId}
                onClosePanel={() => onClearSelection?.()}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          </div>

          {/* Subtle corner mark matching reference screen */}
          <div className="pointer-events-none relative z-20 mt-2 flex shrink-0 justify-end">
            <span className="rounded border border-[#B99A55]/30 bg-[#0D110C]/80 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.26em] text-[#B99A55]/80">
              DePATHON
            </span>
          </div>

          {/* CRT scanlines + glass reflection */}
          <div className="tcr-crt-scanlines pointer-events-none absolute inset-0 z-20 opacity-60" aria-hidden="true" />
          <div className="tcr-crt-reflection pointer-events-none absolute inset-0 z-30" aria-hidden="true" />
        </div>
      </div>

      {/* Optional Bottom CharacterDialogue bar inside TimelineScreen (only when dialogueText is provided) */}
      {dialogueText && (
        <div
          className={`relative z-20 mx-auto mt-4 w-full max-w-2xl transition-opacity duration-300 ${
            showDetails ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <CharacterDialogue
            text={dialogueText}
            speaker="MISS MINUTES"
            tone="excited"
            isTalking={isTalking}
            audioDurationMs={dialogueDurationMs}
          />
        </div>
      )}
    </div>
  );
}
