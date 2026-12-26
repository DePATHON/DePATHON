import { useEffect, useId, useRef } from 'react';
import { CheckCircle2, Clock, Radio } from 'lucide-react';
import { createTimelineAnimations } from '../../animations/timelineAnimations';
import {
  DEPATHON_MILESTONES,
  DEPATHON_TIMELINE_META,
  type DepathonMilestone,
  type DepathonTimelineMeta,
  type MilestoneStatus,
} from '../../data/depathonTimeline';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import '../../styles/timeline.css';

export interface EnergyRopeTimelineProps {
  milestones?: DepathonMilestone[];
  meta?: DepathonTimelineMeta;
  imageSrc?: string;
  id?: string;
  className?: string;
}

interface RopeAnchor {
  xPct: number;
  yPct: number;
  side: 'left' | 'right';
}

// Exact normalized (x%, y%) anchors along the S-shaped energy rope
const ROPE_ANCHORS: RopeAnchor[] = [
  { xPct: 38.0, yPct: 14.0, side: 'left' },
  { xPct: 57.5, yPct: 40.0, side: 'right' },
  { xPct: 44.0, yPct: 61.0, side: 'left' },
  { xPct: 60.5, yPct: 82.0, side: 'right' },
  { xPct: 51.0, yPct: 94.0, side: 'left' },
];

const NODE_THRESHOLDS_Y = ROPE_ANCHORS.map((anchor) => anchor.yPct / 100);

// SVG path in viewBox="0 0 900 1600" tracing the S-shaped emerald energy rope
const ROPE_SVG_PATH =
  'M 423 0 C 370 110, 328 190, 342 240 C 365 360, 515 510, 520 640 C 522 770, 396 865, 396 976 C 396 1090, 545 1190, 546 1312 C 546 1420, 465 1510, 378 1600';

const STATUS_BADGE_STYLES: Record<
  MilestoneStatus,
  { label: string; badgeClass: string; nodeClass: string; cardClass: string }
> = {
  Completed: {
    label: 'Completed',
    badgeClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    nodeClass: 'border-emerald-300 bg-emerald-500/90',
    cardClass: 'timeline-card--completed',
  },
  Live: {
    label: 'Live',
    badgeClass: 'border-emerald-300/60 bg-emerald-400/20 text-emerald-200',
    nodeClass: 'border-emerald-200 bg-emerald-400 timeline-node-live',
    cardClass: 'timeline-card--live',
  },
  Upcoming: {
    label: 'Upcoming',
    badgeClass: 'border-[#B99A55]/35 bg-[#B99A55]/10 text-[#E5C985]',
    nodeClass: 'border-[#B99A55]/70 bg-[#090A08]',
    cardClass: 'timeline-card--upcoming',
  },
};

function StatusBadge({ status }: { status: MilestoneStatus }) {
  const style = STATUS_BADGE_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.16em] ${style.badgeClass}`}
    >
      {status === 'Completed' && <CheckCircle2 className="h-3 w-3 text-emerald-300" aria-hidden="true" />}
      {status === 'Live' && (
        <span className="timeline-live-dot h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
      )}
      {status === 'Upcoming' && <Clock className="h-3 w-3 text-[#B99A55]" aria-hidden="true" />}
      {style.label}
    </span>
  );
}

function MilestoneCard({
  milestone,
  side,
  cardRef,
}: {
  milestone: DepathonMilestone;
  side: 'left' | 'right' | 'stack';
  cardRef?: (el: HTMLElement | null) => void;
}) {
  const style = STATUS_BADGE_STYLES[milestone.status];
  const Icon = milestone.icon ?? Radio;

  return (
    <article
      ref={cardRef}
      data-side={side}
      className={`timeline-card ${style.cardClass} p-5 text-left`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-emerald-400/25 bg-emerald-950/60 font-mono-tech text-xs font-semibold text-emerald-300">
            {milestone.eventNumber}
          </span>
          <Icon className="h-4 w-4 text-[#B99A55]" aria-hidden="true" />
        </div>
        <StatusBadge status={milestone.status} />
      </div>

      <h3 className="font-display text-base font-semibold tracking-wide text-[#F5F5F5] sm:text-lg">
        {milestone.title}
      </h3>

      <p className="mt-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B99A55]/90">
        {milestone.dateTime}
      </p>

      <p className="mt-2.5 text-sm leading-relaxed text-[#A7A7A7]">
        {milestone.description}
      </p>
    </article>
  );
}

export function EnergyRopeTimeline({
  milestones = DEPATHON_MILESTONES,
  meta = DEPATHON_TIMELINE_META,
  imageSrc = '/images/energy-rope.png',
  id = 'depathon-timeline',
  className = '',
}: EnergyRopeTimelineProps) {
  const uid = useId().replace(/:/g, '');
  const glowFilterId = `rope-glow-${uid}`;
  const coreGlowFilterId = `rope-core-glow-${uid}`;
  const maskFeatherId = `rope-mask-feather-${uid}`;
  const revealMaskId = `rope-reveal-mask-${uid}`;
  const pulseGradId = `rope-pulse-grad-${uid}`;
  const wavefrontGradId = `wavefront-grad-${uid}`;

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const maskPathRef = useRef<SVGPathElement | null>(null);
  const energyGroupRef = useRef<SVGGElement | null>(null);
  const wavefrontGroupRef = useRef<SVGGElement | null>(null);
  const nodeRefs = useRef<(HTMLElement | null)[]>([]);
  const desktopCardRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileCardRefs = useRef<(HTMLElement | null)[]>([]);

  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    if (!sectionEl || !stageEl) return;

    const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    const activeCardRefs = isDesktop ? desktopCardRefs.current : mobileCardRefs.current;

    const cleanup = createTimelineAnimations({
      sectionEl,
      stageEl,
      maskPathEl: maskPathRef.current,
      energyGroupEl: energyGroupRef.current,
      wavefrontGroupEl: wavefrontGroupRef.current,
      nodeEls: nodeRefs.current,
      nodeThresholdsY: NODE_THRESHOLDS_Y,
      cardEls: activeCardRefs,
      prefersReducedMotion,
    });

    return cleanup;
  }, [prefersReducedMotion, milestones.length]);

  const items = milestones.slice(0, ROPE_ANCHORS.length);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={`${id}-heading`}
      className={`timeline-section py-20 sm:py-28 ${className}`}
    >
      <div className="timeline-ambient-glow pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <header className="mx-auto mb-14 max-w-2xl text-center lg:mb-20">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.28em] text-[#B99A55]">
            {meta.eyebrow}
          </p>
          <h2
            id={`${id}-heading`}
            className="mt-3 font-display text-3xl font-semibold tracking-wider text-[#F5F5F5] sm:text-4xl lg:text-5xl"
          >
            {meta.title}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#A7A7A7] sm:text-base">
            {meta.subtitle}
          </p>
        </header>

        {/* Desktop (lg+) & Mobile/Tablet (<lg) Unified Pixel-Locked Rope Stage */}
        <div className="relative mx-auto flex flex-col items-center">
          <div className="relative w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[360px] xl:max-w-[460px]">
            {/* Shared 9:16 Stage locking Layer A (dormant), Layer B (masked activated), SVG overlays, & 5 nodes */}
            <div ref={stageRef} className="timeline-rope-stage rounded-2xl">
              {/* Layer A: Dormant Base Rope (always visible, muted emerald, zero glow) */}
              <img
                src={imageSrc}
                alt="DePATHON S-shaped emerald energy rope"
                className="timeline-rope-dormant"
                loading="lazy"
                decoding="async"
              />

              {/* Layer B: Scroll-Masked Activated Energy Layer + Multi-Layer SVG Overlays */}
              <svg
                viewBox="0 0 900 1600"
                preserveAspectRatio="none"
                className="timeline-rope-svg z-10"
                aria-hidden="true"
              >
                <defs>
                  {/* Soft feathered edge for the progressive scroll-reveal mask */}
                  <filter id={maskFeatherId} x="-25%" y="-10%" width="150%" height="120%">
                    <feGaussianBlur stdDeviation="24" />
                  </filter>

                  <mask id={revealMaskId}>
                    <rect x="0" y="0" width="900" height="1600" fill="black" />
                    <path
                      ref={maskPathRef}
                      d={ROPE_SVG_PATH}
                      fill="none"
                      stroke="white"
                      strokeWidth="128"
                      strokeLinecap="round"
                      filter={`url(#${maskFeatherId})`}
                    />
                  </mask>

                  {/* Wide emerald outer aura bloom */}
                  <filter id={glowFilterId} x="-40%" y="-10%" width="180%" height="120%">
                    <feGaussianBlur stdDeviation="16" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  {/* Molten golden-white core bloom */}
                  <filter id={coreGlowFilterId} x="-30%" y="-10%" width="160%" height="120%">
                    <feGaussianBlur stdDeviation="4.5" result="coreBlur" />
                    <feMerge>
                      <feMergeNode in="coreBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  <linearGradient id={pulseGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#A7F3D0" stopOpacity="1" />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0.95" />
                  </linearGradient>

                  <radialGradient id={wavefrontGradId} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="30%" stopColor="#FEF08A" stopOpacity="0.88" />
                    <stop offset="65%" stopColor="#4ADE80" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Masked Activated Group: only revealed portion shows illuminated rope & energy */}
                <g mask={`url(#${revealMaskId})`}>
                  <image
                    href={imageSrc}
                    x="0"
                    y="0"
                    width="900"
                    height="1600"
                    preserveAspectRatio="none"
                    className="timeline-rope-activated-img"
                  />

                  <g ref={energyGroupRef}>
                    {/* Wide soft emerald outer aura */}
                    <path
                      d={ROPE_SVG_PATH}
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="24"
                      strokeLinecap="round"
                      strokeOpacity="0.52"
                      filter={`url(#${glowFilterId})`}
                    />
                    {/* Bright emerald conduit */}
                    <path
                      d={ROPE_SVG_PATH}
                      fill="none"
                      stroke={`url(#${pulseGradId})`}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeOpacity="0.95"
                    />
                    {/* Molten golden-white inner core */}
                    <path
                      d={ROPE_SVG_PATH}
                      fill="none"
                      stroke="#FEF08A"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeOpacity="0.92"
                      filter={`url(#${coreGlowFilterId})`}
                    />
                    <path
                      d={ROPE_SVG_PATH}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeOpacity="0.88"
                    />
                  </g>
                </g>

                {/* Active Wavefront Flare & Electrical Sparks (positioned via getPointAtLength) */}
                <g ref={wavefrontGroupRef} style={{ opacity: 0 }}>
                  <circle cx="0" cy="0" r="34" fill={`url(#${wavefrontGradId})`} />
                  <circle
                    cx="-12"
                    cy="-10"
                    r="2.6"
                    fill="#FEF08A"
                    className="timeline-wavefront-spark"
                  />
                  <circle
                    cx="14"
                    cy="-6"
                    r="2.1"
                    fill="#FFFFFF"
                    className="timeline-wavefront-spark"
                    style={{ animationDelay: '0.25s' }}
                  />
                  <circle
                    cx="-9"
                    cy="13"
                    r="2.3"
                    fill="#4ADE80"
                    className="timeline-wavefront-spark"
                    style={{ animationDelay: '0.45s' }}
                  />
                  <circle
                    cx="11"
                    cy="11"
                    r="1.9"
                    fill="#FEF08A"
                    className="timeline-wavefront-spark"
                    style={{ animationDelay: '0.65s' }}
                  />
                </g>
              </svg>

              {/* 4-edge cinematic obsidian vignette */}
              <div className="timeline-rope-vignette absolute inset-0 z-10" aria-hidden="true" />

              {/* 5 Glowing Milestone Nodes anchored directly on the rope */}
              {items.map((milestone, index) => {
                const anchor = ROPE_ANCHORS[index];
                const style = STATUS_BADGE_STYLES[milestone.status];
                return (
                  <div
                    key={milestone.id}
                    ref={(el) => {
                      nodeRefs.current[index] = el;
                    }}
                    data-activated="false"
                    style={{ left: `${anchor.xPct}%`, top: `${anchor.yPct}%` }}
                    className="timeline-node-anchor"
                    title={`${milestone.eventNumber}. ${milestone.title}`}
                  >
                    <span
                      className={`timeline-node-disc flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold text-[#050505] sm:h-7 sm:w-7 ${style.nodeClass}`}
                    >
                      <span
                        className={
                          milestone.status === 'Upcoming'
                            ? 'font-mono-tech text-[9px] text-[#E5C985]'
                            : 'font-mono-tech text-[9px] text-[#050505]'
                        }
                      >
                        {milestone.eventNumber}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Desktop (lg+): Alternating Left/Right Cards aligned to each node's y% */}
            <div className="pointer-events-none absolute inset-0 hidden lg:block">
              {items.map((milestone, index) => {
                const anchor = ROPE_ANCHORS[index];
                const isLeft = anchor.side === 'left';

                return (
                  <div
                    key={milestone.id}
                    style={{ top: `${anchor.yPct}%` }}
                    className={`pointer-events-auto absolute flex -translate-y-1/2 items-center ${
                      isLeft
                        ? 'right-[calc(100%+1.5rem)] w-[260px] xl:w-[340px] flex-row-reverse'
                        : 'left-[calc(100%+1.5rem)] w-[260px] xl:w-[340px] flex-row'
                    }`}
                  >
                    {/* Subtle horizontal connector line toward the rope stage */}
                    <div
                      className={`h-px w-8 shrink-0 ${
                        isLeft
                          ? 'bg-gradient-to-r from-emerald-400/50 to-transparent'
                          : 'bg-gradient-to-l from-emerald-400/50 to-transparent'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <MilestoneCard
                        milestone={milestone}
                        side={anchor.side}
                        cardRef={(el) => {
                          desktopCardRefs.current[index] = el;
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile / Tablet (<lg): Non-overlapping vertical stack with emerald energy rail */}
          <div className="relative mt-10 w-full max-w-xl pl-6 lg:hidden">
            <div
              className="absolute bottom-4 left-2 top-4 w-px bg-gradient-to-b from-emerald-400/70 via-emerald-500/40 to-[#B99A55]/40"
              aria-hidden="true"
            />
            <div className="space-y-5">
              {items.map((milestone, index) => {
                const style = STATUS_BADGE_STYLES[milestone.status];
                return (
                  <div key={milestone.id} className="relative">
                    <span
                      className={`absolute -left-6 top-6 h-3.5 w-3.5 -translate-x-1/2 rounded-full border ${style.nodeClass}`}
                      aria-hidden="true"
                    />
                    <MilestoneCard
                      milestone={milestone}
                      side="stack"
                      cardRef={(el) => {
                        mobileCardRefs.current[index] = el;
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
