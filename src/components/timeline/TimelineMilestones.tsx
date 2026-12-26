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
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  },
  Live: {
    label: 'Live',
    badgeClass: 'border-emerald-300/60 bg-emerald-400/20 text-emerald-200',
  },
  Upcoming: {
    label: 'Upcoming',
    badgeClass: 'border-[#B99A55]/45 bg-[#B99A55]/12 text-[#E5C985]',
  },
};

function StatusChip({ status }: { status: MilestoneStatus }) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.16em] ${style.badgeClass}`}
    >
      {status === 'Completed' && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
      {status === 'Live' && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" aria-hidden="true" />
      )}
      {status === 'Upcoming' && <Clock className="h-3 w-3" aria-hidden="true" />}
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
      <p className="py-2 text-center font-mono-tech text-xs uppercase tracking-[0.16em] text-[#A7A7A7]">
        Select any illuminated node on the temporal network to inspect its milestone details.
      </p>
    );
  }

  const FocusedIcon = selectedMilestone.icon ?? Radio;

  return (
    <div
      ref={panelRef}
      aria-live="polite"
      className="relative rounded-lg border border-[#B99A55]/45 bg-[#090A08]/92 p-3 shadow-[0_0_28px_rgba(23,59,36,0.34)] sm:p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#B99A55]/45 bg-[#173B24]/50 font-mono-tech text-[11px] font-semibold text-[#FEF08A]">
            {selectedMilestone.eventNumber}
          </span>
          <FocusedIcon className="h-4 w-4 text-[#B99A55]" aria-hidden="true" />
          <StatusChip status={selectedMilestone.status} />
        </div>

        <button
          type="button"
          onClick={onClosePanel}
          aria-label="Close milestone details"
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#B99A55]/35 bg-[#050505]/80 text-[#A7A7A7] transition-colors hover:border-[#FDE047] hover:text-[#FEF08A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <h3 className="mt-1.5 font-display text-base font-semibold tracking-wide text-[#F5F5F5] sm:text-lg">
        {selectedMilestone.title}
      </h3>

      <p className="mt-0.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B99A55]">
        {selectedMilestone.dateTime}
      </p>

      <p className="mt-1.5 text-xs leading-relaxed text-[#A7A7A7] sm:text-sm">
        {selectedMilestone.description}
      </p>
    </div>
  );
}
