import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { DEPATHON_MILESTONES, type DepathonMilestone } from '../../data/depathonTimeline';

export interface TimelineBranchesProps {
  milestones?: DepathonMilestone[];
  mode?: 'preview' | 'interactive';
  selectedId?: string | null;
  hoveredId?: string | null;
  isActivating?: boolean;
  onSelectMilestone?: (milestone: DepathonMilestone) => void;
  onHoverMilestone?: (id: string | null) => void;
  prefersReducedMotion?: boolean;
  className?: string;
}

interface BranchNodeGeometry {
  cx: number;
  cy: number;
  junctionX: number;
  junctionY: number;
  branchPath: string;
  secondaryFork: string;
  curlTendril: string;
  labelAnchor: 'top' | 'bottom';
}

// Asymmetric, organic Sacred-Timeline branching geometry constrained strictly to y: 64..296
const BRANCH_GEOMETRY: BranchNodeGeometry[] = [
  {
    cx: 138,
    cy: 102,
    junctionX: 68,
    junctionY: 186,
    branchPath: 'M 68 186 C 92 178, 108 130, 138 102 C 166 78, 206 70, 248 78',
    secondaryFork: 'M 104 140 C 122 118, 152 112, 184 124',
    curlTendril: 'M 168 84 C 186 72, 212 72, 224 84',
    labelAnchor: 'top',
  },
  {
    cx: 254,
    cy: 258,
    junctionX: 176,
    junctionY: 172,
    branchPath: 'M 176 172 C 206 184, 222 232, 254 258 C 282 280, 326 288, 366 274',
    secondaryFork: 'M 218 224 C 242 244, 276 242, 308 226',
    curlTendril: 'M 294 276 C 318 284, 342 276, 352 262',
    labelAnchor: 'bottom',
  },
  {
    cx: 404,
    cy: 96,
    junctionX: 312,
    junctionY: 188,
    branchPath: 'M 312 188 C 344 172, 366 122, 404 96 C 438 72, 488 70, 528 82',
    secondaryFork: 'M 366 132 C 388 110, 424 106, 462 118',
    curlTendril: 'M 442 78 C 468 68, 496 74, 512 88',
    labelAnchor: 'top',
  },
  {
    cx: 562,
    cy: 260,
    junctionX: 468,
    junctionY: 174,
    branchPath: 'M 468 174 C 498 188, 524 236, 562 260 C 594 282, 636 286, 676 272',
    secondaryFork: 'M 516 228 C 544 244, 582 242, 616 224',
    curlTendril: 'M 604 278 C 630 284, 654 276, 668 262',
    labelAnchor: 'bottom',
  },
  {
    cx: 686,
    cy: 106,
    junctionX: 598,
    junctionY: 182,
    branchPath: 'M 598 182 C 628 168, 652 128, 686 106 C 714 88, 744 82, 772 92',
    secondaryFork: 'M 648 136 C 674 118, 706 116, 738 130',
    curlTendril: 'M 716 92 C 736 82, 758 84, 768 96',
    labelAnchor: 'top',
  },
];

// Undulating Sacred Timeline central energy stream
const CENTRAL_SPINE_PATH =
  'M 20 184 C 84 196, 138 166, 206 176 C 276 186, 336 200, 408 178 C 478 156, 542 196, 614 178 C 678 162, 728 176, 780 180';

// Sweeping curved warm orange-amber branches constrained strictly to y: 66..292
const ORGANIC_TENDRILS: Array<{
  d: string;
  jx: number;
  jy: number;
  color: string;
  width: number;
}> = [
  { d: 'M 92 184 C 138 176, 178 134, 242 122 C 292 112, 340 94, 386 76', jx: 92, jy: 184, color: '#F59E0B', width: 1.5 },
  { d: 'M 122 180 C 164 196, 204 238, 266 254 C 318 268, 366 274, 418 264', jx: 122, jy: 180, color: '#FB923C', width: 1.4 },
  { d: 'M 152 175 C 192 158, 226 116, 276 98 C 322 82, 368 74, 412 68', jx: 152, jy: 175, color: '#FDBA74', width: 1.3 },
  { d: 'M 204 176 C 248 188, 288 218, 342 228 C 392 238, 444 236, 492 222', jx: 204, jy: 176, color: '#F59E0B', width: 1.4 },
  { d: 'M 238 180 C 282 162, 326 122, 378 106 C 424 92, 470 84, 518 72', jx: 238, jy: 180, color: '#FB923C', width: 1.5 },
  { d: 'M 272 186 C 318 206, 360 250, 418 268 C 468 282, 518 286, 568 278', jx: 272, jy: 186, color: '#FDBA74', width: 1.3 },
  { d: 'M 332 188 C 378 170, 416 128, 468 112 C 514 98, 562 94, 608 82', jx: 332, jy: 188, color: '#F59E0B', width: 1.4 },
  { d: 'M 366 184 C 412 198, 456 238, 512 252 C 562 264, 612 266, 660 252', jx: 366, jy: 184, color: '#FB923C', width: 1.5 },
  { d: 'M 418 176 C 464 158, 506 116, 558 100 C 606 86, 654 80, 702 70', jx: 418, jy: 176, color: '#FDBA74', width: 1.3 },
  { d: 'M 448 173 C 496 190, 538 232, 594 246 C 644 258, 694 256, 742 242', jx: 448, jy: 173, color: '#F59E0B', width: 1.4 },
  { d: 'M 502 180 C 548 162, 590 120, 642 104 C 688 90, 734 84, 778 74', jx: 502, jy: 180, color: '#FB923C', width: 1.5 },
  { d: 'M 538 184 C 584 202, 628 242, 684 256 C 724 266, 758 264, 788 250', jx: 538, jy: 184, color: '#FDBA74', width: 1.3 },
  { d: 'M 580 183 C 624 166, 662 128, 712 114 C 742 106, 768 104, 792 94', jx: 580, jy: 183, color: '#F59E0B', width: 1.4 },
  { d: 'M 624 176 C 668 192, 708 228, 756 238 C 774 242, 788 240, 798 232', jx: 624, jy: 176, color: '#FB923C', width: 1.3 },
  { d: 'M 664 172 C 702 156, 736 128, 776 118', jx: 664, jy: 172, color: '#FDBA74', width: 1.2 },
  { d: 'M 702 174 C 736 186, 764 210, 792 216', jx: 702, jy: 174, color: '#F59E0B', width: 1.2 },
  { d: 'M 176 172 C 216 146, 256 120, 304 108', jx: 176, jy: 172, color: '#FDBA74', width: 1.2 },
];

const INTERACTIVE_LABELS = [
  '01 — REGISTRATION OPENS',
  '02 — REGISTRATION CLOSES',
  '03 — ROUND 01 — PRELIMINARY',
  '04 — ROUND 02 — ADVANCED',
  '05 — GRAND FINALE',
];

export function TimelineBranches({
  milestones = DEPATHON_MILESTONES,
  mode = 'interactive',
  selectedId = null,
  hoveredId = null,
  isActivating = false,
  onSelectMilestone,
  onHoverMilestone,
  prefersReducedMotion = false,
  className = '',
}: TimelineBranchesProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pulseFlowRef = useRef<SVGPathElement | null>(null);
  const spineBloomRef = useRef<SVGPathElement | null>(null);
  const branchSurgeRefs = useRef<(SVGPathElement | null)[]>([]);
  const particleRefs = useRef<(SVGCircleElement | null)[]>([]);
  const filterId = useId();
  const activeId = hoveredId ?? selectedId;

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (pulseFlowRef.current) {
        gsap.fromTo(
          pulseFlowRef.current,
          { strokeDashoffset: 140 },
          {
            strokeDashoffset: 0,
            duration: 3.4,
            repeat: -1,
            ease: 'none',
          },
        );
      }

      particleRefs.current.forEach((dot, idx) => {
        if (!dot) return;
        const startX = 30;
        const endX = 770;
        const baseY = 178 + (idx % 2 === 0 ? -5 : 6);
        gsap.fromTo(
          dot,
          { attr: { cx: startX, cy: baseY }, opacity: 0 },
          {
            attr: { cx: endX, cy: baseY + (idx % 2 === 0 ? 7 : -7) },
            duration: 4.5 + idx * 0.9,
            delay: idx * 0.85,
            repeat: -1,
            ease: 'none',
            keyframes: [
              { opacity: 0, duration: 0 },
              { opacity: 0.95, duration: 0.5 },
              { opacity: 0.9, duration: 3.4 },
              { opacity: 0, duration: 0.6 },
            ],
          },
        );
      });
    }, containerEl);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // GSAP surge during Step A/B of monitor click activation
  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || !isActivating || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (spineBloomRef.current) {
        gsap.fromTo(
          spineBloomRef.current,
          { attr: { 'stroke-width': 10 }, strokeOpacity: 0.45 },
          {
            attr: { 'stroke-width': 18 },
            strokeOpacity: 0.95,
            duration: 0.45,
            ease: 'power2.out',
            yoyo: true,
            repeat: 1,
          },
        );
      }

      branchSurgeRefs.current.forEach((branchEl, idx) => {
        if (!branchEl) return;
        const len = branchEl.getTotalLength();
        gsap.fromTo(
          branchEl,
          {
            strokeDasharray: `36 ${Math.max(120, len)}`,
            strokeDashoffset: len,
            opacity: 0.95,
          },
          {
            strokeDashoffset: -36,
            opacity: 1,
            duration: 0.65,
            delay: idx * 0.06,
            ease: 'power2.inOut',
          },
        );
      });

      particleRefs.current.forEach((dot) => {
        if (!dot) return;
        gsap.to(dot, {
          attr: { r: 4.2 },
          duration: 0.35,
          ease: 'power2.out',
          yoyo: true,
          repeat: 1,
        });
      });
    }, containerEl);

    return () => {
      ctx.revert();
    };
  }, [isActivating, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto w-full select-none rounded-xl bg-[#0E120D] ${
        mode === 'interactive' ? 'aspect-[20/9] max-w-[calc(44dvh*20/9)]' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 800 360"
        preserveAspectRatio="xMidYMid meet"
        className="block h-full w-full overflow-visible"
        role="img"
        aria-label="DePATHON branching temporal schematic"
      >
        <defs>
          <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Dark olive-charcoal CRT glass backing */}
        <rect x="0" y="0" width="800" height="360" fill="#0E120D" rx="12" />

        {/* Retro TVA coordinate grid */}
        <g stroke="rgba(245, 158, 11, 0.08)" strokeWidth="1">
          {[60, 120, 180, 240, 300].map((y) => (
            <line key={`h-${y}`} x1="20" y1={y} x2="780" y2={y} strokeDasharray="3 7" />
          ))}
          {[100, 200, 300, 400, 500, 600, 700].map((x) => (
            <line key={`v-${x}`} x1={x} y1="20" x2={x} y2="340" strokeDasharray="3 7" />
          ))}
        </g>

        {/* Sweeping warm orange-amber curved branches */}
        <g fill="none">
          {ORGANIC_TENDRILS.map((tendril, i) => (
            <g key={`tendril-${i}`}>
              <path
                d={tendril.d}
                stroke={tendril.color}
                strokeOpacity="0.48"
                strokeWidth={tendril.width}
                strokeLinecap="round"
              />
              <circle
                cx={tendril.jx}
                cy={tendril.jy}
                r="2.1"
                fill="#FDE68A"
                opacity="0.72"
              />
            </g>
          ))}
        </g>

        {/* Undulating Sacred Timeline central energy stream */}
        <path
          ref={spineBloomRef}
          d={CENTRAL_SPINE_PATH}
          fill="none"
          stroke="rgba(245, 158, 11, 0.45)"
          strokeWidth="10"
          strokeLinecap="round"
          filter={`url(#${filterId})`}
        />
        <path
          d={CENTRAL_SPINE_PATH}
          fill="none"
          stroke="#FDE68A"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={CENTRAL_SPINE_PATH}
          fill="none"
          stroke="#FFFBEB"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.92"
        />
        <path
          ref={pulseFlowRef}
          d={CENTRAL_SPINE_PATH}
          fill="none"
          stroke="#FFFBEB"
          strokeWidth="2"
          strokeDasharray="28 112"
          strokeLinecap="round"
          opacity="0.95"
        />

        {/* Flowing energy particles along the Sacred Timeline */}
        {!prefersReducedMotion &&
          [0, 1, 2, 3].map((idx) => (
            <circle
              key={`particle-${idx}`}
              ref={(el) => {
                particleRefs.current[idx] = el;
              }}
              cx="30"
              cy="180"
              r={idx % 2 === 0 ? 2.4 : 1.8}
              fill={idx === 2 ? '#4ADE80' : '#FFFBEB'}
              filter={`url(#${filterId})`}
            />
          ))}

        {/* 5 Prominent Milestone Branch Paths & Nexus Nodes */}
        {milestones.slice(0, BRANCH_GEOMETRY.length).map((milestone, index) => {
          const geom = BRANCH_GEOMETRY[index];
          const isHighlighted = activeId === milestone.id;
          const isDimmed = Boolean(activeId) && !isHighlighted;
          const isLive = milestone.status === 'Live';
          const isCompleted = milestone.status === 'Completed';

          const strokeColor = isHighlighted
            ? '#FFFBEB'
            : isLive || isCompleted
              ? '#4ADE80'
              : '#FDE68A';

          const bloomColor = isHighlighted
            ? 'rgba(253, 230, 138, 0.65)'
            : isLive || isCompleted
              ? 'rgba(74, 222, 128, 0.35)'
              : 'rgba(245, 158, 11, 0.32)';

          return (
            <g
              key={milestone.id}
              style={{
                opacity: isDimmed ? 0.42 : 1,
                transition: 'opacity 220ms ease',
              }}
            >
              {/* Small glowing junction node where branch peels off central stream */}
              <circle
                cx={geom.junctionX}
                cy={geom.junctionY}
                r={isHighlighted ? 4 : 3}
                fill={strokeColor}
                filter={`url(#${filterId})`}
              />

              {/* Delicate secondary fork & curl off the milestone branch */}
              <path
                d={geom.secondaryFork}
                fill="none"
                stroke={isHighlighted ? 'rgba(253, 230, 138, 0.6)' : 'rgba(245, 158, 11, 0.32)'}
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <path
                d={geom.curlTendril}
                fill="none"
                stroke={isHighlighted ? 'rgba(74, 222, 128, 0.65)' : 'rgba(74, 222, 128, 0.25)'}
                strokeWidth="1.1"
                strokeLinecap="round"
              />

              {/* Outer branch bloom */}
              <path
                d={geom.branchPath}
                fill="none"
                stroke={bloomColor}
                strokeWidth={isHighlighted ? 8 : index === 4 ? 6.5 : 5}
                strokeLinecap="round"
                filter={`url(#${filterId})`}
              />
              {/* Mid branch conduit */}
              <path
                d={geom.branchPath}
                fill="none"
                stroke={index === 4 && !isHighlighted ? '#FDE68A' : strokeColor}
                strokeWidth={isHighlighted ? 2.8 : index === 4 ? 2.3 : 1.8}
                strokeLinecap="round"
              />
              {/* Activation surge sweep */}
              {isActivating && (
                <path
                  ref={(el) => {
                    branchSurgeRefs.current[index] = el;
                  }}
                  d={geom.branchPath}
                  fill="none"
                  stroke="#FFFBEB"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  filter={`url(#${filterId})`}
                />
              )}
              {/* Inner bright filament when highlighted */}
              {isHighlighted && (
                <path
                  d={geom.branchPath}
                  fill="none"
                  stroke="#FFFBEB"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              )}

              {/* Distinct golden/emerald double halo for 05 — GRAND FINALE */}
              {index === 4 && (
                <circle
                  cx={geom.cx}
                  cy={geom.cy}
                  r={isHighlighted ? 26 : 22}
                  fill="none"
                  stroke="#4ADE80"
                  strokeOpacity={isHighlighted ? 0.85 : 0.55}
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                  filter={`url(#${filterId})`}
                />
              )}

              {/* Nexus outer halo */}
              <circle
                cx={geom.cx}
                cy={geom.cy}
                r={isHighlighted ? (index === 4 ? 21 : 18) : index === 4 ? 17.5 : 14}
                fill="none"
                stroke={index === 4 ? 'rgba(253, 224, 71, 0.72)' : bloomColor}
                strokeWidth={index === 4 ? 2 : 1.5}
                filter={`url(#${filterId})`}
              />

              {/* Milestone nexus disc */}
              <circle
                cx={geom.cx}
                cy={geom.cy}
                r={isHighlighted ? (index === 4 ? 16 : 14) : index === 4 ? 14 : 11.5}
                fill={index === 4 ? '#173B24' : '#090A08'}
                stroke={index === 4 ? '#FDE047' : strokeColor}
                strokeWidth={isHighlighted || index === 4 ? 2.5 : 1.8}
                filter={isHighlighted || index === 4 ? `url(#${filterId})` : undefined}
              />
              <text
                x={geom.cx}
                y={geom.cy + 3.5}
                textAnchor="middle"
                fill="#FFFBEB"
                fontSize={index === 4 ? '10.5' : '9.5'}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                {milestone.eventNumber}
              </text>

              {mode === 'interactive' && (() => {
                const labelText =
                  INTERACTIVE_LABELS[index] ??
                  `${milestone.eventNumber} — ${milestone.title.toUpperCase()}`;
                const isTop = geom.labelAnchor === 'top';
                const labelY = isTop ? 26 : 336;
                const pillW = Math.min(220, Math.max(150, labelText.length * 6.4 + 22));
                const pillX = Math.max(8, Math.min(800 - pillW - 8, geom.cx - pillW / 2));
                const pillY = labelY - 13;
                const tickY1 = isTop ? pillY + 22 : pillY;
                const tickY2 = isTop ? geom.cy - (index === 4 ? 22 : 16) : geom.cy + 16;

                return (
                  <g
                    onClick={() => onSelectMilestone?.(milestone)}
                    onMouseEnter={() => onHoverMilestone?.(milestone.id)}
                    onMouseLeave={() => onHoverMilestone?.(null)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={geom.cx}
                      y1={tickY1}
                      x2={geom.cx}
                      y2={tickY2}
                      stroke={index === 4 ? '#FDE047' : '#B99A55'}
                      strokeOpacity={isHighlighted ? 0.85 : 0.4}
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <rect
                      x={pillX}
                      y={pillY}
                      width={pillW}
                      height="22"
                      rx="4"
                      fill="#0D110C"
                      fillOpacity="0.92"
                      stroke={index === 4 ? '#FDE047' : isHighlighted ? '#4ADE80' : '#B99A55'}
                      strokeOpacity={isHighlighted || index === 4 ? 0.8 : 0.42}
                      strokeWidth={index === 4 ? '1.3' : '1'}
                    />
                    <text
                      x={pillX + pillW / 2}
                      y={labelY + 1}
                      textAnchor="middle"
                      fill={isHighlighted || index === 4 ? '#FEF08A' : '#E5E5E5'}
                      fontSize={index === 4 ? '9.8' : '9'}
                      fontWeight={index === 4 ? '700' : '500'}
                      fontFamily="JetBrains Mono, monospace"
                      letterSpacing="0.05em"
                    >
                      {labelText}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>

      {/* Accessible interactive node buttons overlaid at exact normalized SVG coordinates */}
      {mode === 'interactive' &&
        milestones.slice(0, BRANCH_GEOMETRY.length).map((milestone, index) => {
          const geom = BRANCH_GEOMETRY[index];
          const isSelected = selectedId === milestone.id;

          return (
            <button
              key={`btn-${milestone.id}`}
              type="button"
              onClick={() => onSelectMilestone?.(milestone)}
              onMouseEnter={() => onHoverMilestone?.(milestone.id)}
              onMouseLeave={() => onHoverMilestone?.(null)}
              onFocus={() => onHoverMilestone?.(milestone.id)}
              onBlur={() => onHoverMilestone?.(null)}
              aria-pressed={isSelected}
              aria-label={`Milestone ${milestone.eventNumber}: ${milestone.title} (${milestone.status})`}
              style={{
                left: `${(geom.cx / 800) * 100}%`,
                top: `${(geom.cy / 360) * 100}%`,
              }}
              className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A]"
            />
          );
        })}
    </div>
  );
}
