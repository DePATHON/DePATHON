import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CheckCircle2, Clock, Radio, X } from 'lucide-react';
import { DEPATHON_MILESTONES, type DepathonMilestone, type MilestoneStatus } from '../../data/depathonTimeline';

export interface TimelineMilestonesProps {
  milestones?: DepathonMilestone[];
  selectedId: string | null;
  onClosePanel: () => void;
  prefersReducedMotion?: boolean;
}

const STATUS_STYLES: Record<
  MilestoneStatus,
  { badgeClass: string; label: string }
> = {
  Completed: {
    label: 'Completed',
    badgeClass: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  },
  Live: {
    label: 'Live',
    badgeClass: 'border-orange-300/65 bg-orange-400/20 text-orange-100',
  },
  Upcoming: {
    label: 'Upcoming',
    badgeClass: 'border-orange-400/40 bg-orange-500/10 text-orange-200',
  },
};

function StatusChip({ status }: { status: MilestoneStatus }) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono-tech text-xs font-medium uppercase tracking-[0.16em] ${style.badgeClass}`}
    >
      {status === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {status === 'Live' && (
        <span className="h-2 w-2 animate-pulse rounded-full bg-orange-300" aria-hidden="true" />
      )}
      {status === 'Upcoming' && <Clock className="h-3.5 w-3.5" aria-hidden="true" />}
      {style.label}
    </span>
  );
}

export function TimelineMilestones({
  milestones = DEPATHON_MILESTONES,
  selectedId,
  onClosePanel,
  prefersReducedMotion = false,
}: TimelineMilestonesProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const selectedMilestone = selectedId
    ? milestones.find((m) => m.id === selectedId) ?? null
    : null;

  useEffect(() => {
    const panelEl = panelRef.current;
    if (!panelEl || !selectedMilestone || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelEl,
        { opacity: 0, y: 12, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' },
      );
    }, panelEl);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion, selectedMilestone]);

  if (!selectedMilestone) {
    return (
      <p className="py-2 text-center font-mono-tech text-xs uppercase tracking-[0.16em] text-[#FED7AA]/85 sm:text-sm">
        Select any illuminated node on the temporal network to inspect its milestone details.
      </p>
    );
  }

  const FocusedIcon = selectedMilestone.icon ?? Radio;

  return (
    <div
      ref={panelRef}
      aria-live="polite"
      className="relative rounded-xl border border-[#FB923C]/40 bg-[#120702]/95 p-4 shadow-[0_0_32px_rgba(251,146,60,0.18)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#FDBA74]/50 bg-[#3D1905]/70 font-mono-tech text-xs font-bold text-[#FFF7ED]">
            {selectedMilestone.eventNumber}
          </span>
          <FocusedIcon className="h-4 w-4 text-[#FDBA74]" aria-hidden="true" />
          <StatusChip status={selectedMilestone.status} />
        </div>

        <button
          type="button"
          onClick={onClosePanel}
          aria-label="Close milestone details"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#FB923C]/35 bg-[#060301]/80 text-[#FED7AA] transition-colors hover:border-[#FFF7ED] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDBA74]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <h3 className="mt-2 font-display text-lg font-semibold tracking-wide text-[#FFF7ED] sm:text-xl">
        {selectedMilestone.title}
      </h3>

      <p className="mt-1 font-mono-tech text-xs uppercase tracking-[0.14em] text-[#FDBA74] sm:text-sm">
        {selectedMilestone.dateTime}
      </p>

      <p className="mt-1.5 text-sm leading-relaxed text-[#E7D8C9] sm:text-base">
        {selectedMilestone.description}
      </p>
    </div>
  );
}
