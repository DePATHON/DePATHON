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
      className="relative flex h-full min-h-0 w-full flex-col justify-between overflow-y-auto bg-[#060301] p-3 sm:p-4 lg:p-5 md:h-dvh md:overflow-hidden"
    >
      {/* Subtle DePATHON Header & Back Control */}
      <header
        className={`relative z-20 mx-auto mb-2 flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-between gap-3 transition-opacity duration-300 ${
          showDetails ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex flex-col">
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#FDBA74]">
            DEPATHON // TIMELINE
          </span>
          <div className="mt-1 flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#FB923C] shadow-[0_0_12px_#FB923C]"
              aria-hidden="true"
            />
            <h2 className="font-display text-sm font-semibold tracking-wide text-[#FFF7ED] sm:text-xl">
              TEMPORAL_ROUTING // SACRED_TIMELINE
            </h2>
            <span
              className="tcr-terminal-cursor inline-block h-3.5 w-1.5 bg-[#FED7AA]"
              aria-hidden="true"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#FB923C]/45 bg-[#160A03]/90 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFEDD5] transition-colors hover:border-[#FED7AA] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDBA74]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          BACK TO WORKSTATION
        </button>
      </header>

      {/* Compact Energy Network Frame + Message Box Strictly Below Timeline */}
      <div className="relative z-10 mx-auto my-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center gap-3">
        {/* Framed Energy Network Screen */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#FB923C]/35 bg-[#060301] shadow-[inset_0_0_54px_rgba(12,5,2,0.92),0_18px_60px_rgba(0,0,0,0.88)] max-h-[60dvh]">
          <TimelineBranches
            milestones={milestones}
            mode={showDetails ? 'interactive' : 'preview'}
            selectedId={selectedMilestoneId}
            hoveredId={hoveredId}
            onSelectMilestone={onSelectMilestone}
            onHoverMilestone={setHoveredId}
            isActivating={isActivating}
            prefersReducedMotion={prefersReducedMotion}
            className="h-full w-full"
          />

          {/* Subtle CRT scanlines */}
          <div
            className="tcr-crt-scanlines pointer-events-none absolute inset-0 z-20 opacity-20"
            aria-hidden="true"
          />
        </div>

        {/* Milestone Information Box Displayed Below the Timeline */}
        <div
          className={`shrink-0 transition-all duration-300 ${
            showDetails ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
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

      {/* Optional Bottom CharacterDialogue bar inside TimelineScreen (only when dialogueText is provided) */}
      {dialogueText && (
        <div
          className={`relative z-20 mx-auto mt-2 w-full max-w-2xl shrink-0 transition-opacity duration-300 ${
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
