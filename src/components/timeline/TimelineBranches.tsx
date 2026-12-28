import { useEffect, useId, useRef } from 'react';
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

interface Vec2 {
  x: number;
  y: number;
}

interface CubicSegment {
  p0: Vec2;
  p1: Vec2;
  p2: Vec2;
  p3: Vec2;
}

interface MilestoneNodeSpec {
  cx: number;
  cy: number;
  junction: Vec2;
  mainCurve: CubicSegment[];
  subCurves: CubicSegment[];
  labelOffset: Vec2;
  labelAlign: 'left' | 'center' | 'right';
}

interface DendriteStrand {
  pts: Vec2[];
  width: number;
  colorType: 'white' | 'ice' | 'blue' | 'violet' | 'magenta';
  alpha: number;
  phase: number;
  milestoneIndex?: number;
}

interface MistPuff {
  x: number;
  y: number;
  r: number;
  hue: 'blue' | 'violet' | 'cyan' | 'magenta';
  alpha: number;
  milestoneIndex?: number;
}

interface SparkDot {
  x: number;
  y: number;
  r: number;
  color: string;
  phase: number;
  driftSpeed: number;
  milestoneIndex?: number;
}

const LOGICAL_WIDTH = 1440;
const LOGICAL_HEIGHT = 820;

const MILESTONE_LABELS = [
  '01 — REGISTRATION OPENS',
  '02 — REGISTRATION CLOSES',
  '03 — ROUND 01: PRELIMINARY',
  '04 — ROUND 02: ADVANCED',
  '05 — GRAND FINALE',
];

// Reference-matched tangential sweeping arcs & intersection nodes
const MILESTONE_SPECS: MilestoneNodeSpec[] = [
  // 01: Left upward sweeping plume (matches ref 1 left branch)
  {
    cx: 332,
    cy: 306,
    junction: { x: 175, y: 516 },
    mainCurve: [
      {
        p0: { x: 175, y: 516 },
        p1: { x: 245, y: 492 },
        p2: { x: 304, y: 392 },
        p3: { x: 332, y: 306 },
      },
      {
        p0: { x: 332, y: 306 },
        p1: { x: 352, y: 240 },
        p2: { x: 356, y: 175 },
        p3: { x: 365, y: 105 },
      },
    ],
    subCurves: [
      {
        p0: { x: 332, y: 306 },
        p1: { x: 302, y: 245 },
        p2: { x: 274, y: 205 },
        p3: { x: 246, y: 172 },
      },
      {
        p0: { x: 342, y: 256 },
        p1: { x: 372, y: 222 },
        p2: { x: 398, y: 196 },
        p3: { x: 422, y: 165 },
      },
    ],
    labelOffset: { x: -24, y: -38 },
    labelAlign: 'right',
  },
  // 02: Lower-left-center sweeping arc (matches ref 1 lower-left twin arc)
  {
    cx: 462,
    cy: 668,
    junction: { x: 410, y: 492 },
    mainCurve: [
      {
        p0: { x: 410, y: 492 },
        p1: { x: 446, y: 534 },
        p2: { x: 468, y: 602 },
        p3: { x: 462, y: 668 },
      },
      {
        p0: { x: 462, y: 668 },
        p1: { x: 456, y: 722 },
        p2: { x: 442, y: 768 },
        p3: { x: 424, y: 814 },
      },
    ],
    subCurves: [
      {
        p0: { x: 432, y: 530 },
        p1: { x: 392, y: 602 },
        p2: { x: 342, y: 678 },
        p3: { x: 288, y: 748 },
      },
      {
        p0: { x: 462, y: 668 },
        p1: { x: 498, y: 716 },
        p2: { x: 532, y: 762 },
        p3: { x: 562, y: 812 },
      },
    ],
    labelOffset: { x: -24, y: 34 },
    labelAlign: 'right',
  },
  // 03: Massive central diagonal river branch (matches ref 1 & 2 central sweeping crown)
  {
    cx: 696,
    cy: 306,
    junction: { x: 442, y: 488 },
    mainCurve: [
      {
        p0: { x: 442, y: 488 },
        p1: { x: 545, y: 452 },
        p2: { x: 632, y: 374 },
        p3: { x: 696, y: 306 },
      },
      {
        p0: { x: 696, y: 306 },
        p1: { x: 746, y: 248 },
        p2: { x: 774, y: 158 },
        p3: { x: 786, y: 32 },
      },
    ],
    subCurves: [
      {
        p0: { x: 564, y: 418 },
        p1: { x: 558, y: 332 },
        p2: { x: 548, y: 252 },
        p3: { x: 532, y: 174 },
      },
      {
        p0: { x: 696, y: 306 },
        p1: { x: 768, y: 282 },
        p2: { x: 834, y: 256 },
        p3: { x: 896, y: 212 },
      },
    ],
    labelOffset: { x: 0, y: -48 },
    labelAlign: 'center',
  },
  // 04: Lower-right sweeping downward fork (matches ref 1 lower-right arc)
  {
    cx: 918,
    cy: 668,
    junction: { x: 774, y: 505 },
    mainCurve: [
      {
        p0: { x: 774, y: 505 },
        p1: { x: 836, y: 544 },
        p2: { x: 886, y: 608 },
        p3: { x: 918, y: 668 },
      },
      {
        p0: { x: 918, y: 668 },
        p1: { x: 948, y: 724 },
        p2: { x: 966, y: 774 },
        p3: { x: 984, y: 816 },
      },
    ],
    subCurves: [
      {
        p0: { x: 918, y: 668 },
        p1: { x: 974, y: 696 },
        p2: { x: 1028, y: 718 },
        p3: { x: 1084, y: 728 },
      },
      {
        p0: { x: 868, y: 598 },
        p1: { x: 842, y: 658 },
        p2: { x: 818, y: 712 },
        p3: { x: 792, y: 766 },
      },
    ],
    labelOffset: { x: 24, y: 34 },
    labelAlign: 'left',
  },
  // 05: Grand right diagonal sweep (matches ref 1 & 2 right sweeping wing)
  {
    cx: 1188,
    cy: 306,
    junction: { x: 952, y: 526 },
    mainCurve: [
      {
        p0: { x: 952, y: 526 },
        p1: { x: 1046, y: 472 },
        p2: { x: 1134, y: 378 },
        p3: { x: 1188, y: 306 },
      },
      {
        p0: { x: 1188, y: 306 },
        p1: { x: 1242, y: 232 },
        p2: { x: 1284, y: 142 },
        p3: { x: 1322, y: 28 },
      },
    ],
    subCurves: [
      {
        p0: { x: 1188, y: 306 },
        p1: { x: 1262, y: 274 },
        p2: { x: 1326, y: 244 },
        p3: { x: 1396, y: 212 },
      },
      {
        p0: { x: 1118, y: 392 },
        p1: { x: 1206, y: 368 },
        p2: { x: 1288, y: 348 },
        p3: { x: 1368, y: 326 },
      },
    ],
    labelOffset: { x: 16, y: -44 },
    labelAlign: 'left',
  },
];

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function evalCubic(seg: CubicSegment, t: number): Vec2 {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x:
      mt2 * mt * seg.p0.x +
      3 * mt2 * t * seg.p1.x +
      3 * mt * t2 * seg.p2.x +
      t2 * t * seg.p3.x,
    y:
      mt2 * mt * seg.p0.y +
      3 * mt2 * t * seg.p1.y +
      3 * mt * t2 * seg.p2.y +
      t2 * t * seg.p3.y,
  };
}

function sampleCurves(curves: CubicSegment[], stepsPerCurve = 28): Vec2[] {
  const pts: Vec2[] = [];
  curves.forEach((seg, sIdx) => {
    for (let i = sIdx === 0 ? 0 : 1; i <= stepsPerCurve; i += 1) {
      pts.push(evalCubic(seg, i / stepsPerCurve));
    }
  });
  return pts;
}

function buildOrganicFilament(
  start: Vec2,
  end: Vec2,
  displace: number,
  iterations: number,
  rng: () => number,
): Vec2[] {
  let pts: Vec2[] = [start, end];
  let currDisp = displace;
  for (let iter = 0; iter < iterations; iter += 1) {
    const next: Vec2[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const shift = (rng() - 0.5) * 2 * currDisp;
      next.push({ x: mx + nx * shift, y: my + ny * shift }, b);
    }
    pts = next;
    currDisp *= 0.55;
  }
  return pts;
}

function buildReferenceNetwork(): {
  strands: DendriteStrand[];
  mistPuffs: MistPuff[];
  sparks: SparkDot[];
} {
  const rng = createRng(772419);
  const strands: DendriteStrand[] = [];
  const mistPuffs: MistPuff[] = [];
  const sparks: SparkDot[] = [];

  const addSparkSpray = (
    center: Vec2,
    radius: number,
    count: number,
    milestoneIndex?: number,
  ) => {
    for (let i = 0; i < count; i += 1) {
      const a = rng() * Math.PI * 2;
      const dist = Math.pow(rng(), 0.78) * radius;
      const rRoll = rng();
      sparks.push({
        x: center.x + Math.cos(a) * dist,
        y: center.y + Math.sin(a) * dist,
        r: 0.4 + rng() * 1.25,
        color:
          rRoll > 0.82
            ? '#FDBA74'
            : rRoll > 0.6
              ? '#FB923C'
              : rRoll > 0.25
                ? '#FED7AA'
                : '#FFFBF5',
        phase: rng() * Math.PI * 2,
        driftSpeed: 0,
        milestoneIndex,
      });
    }
  };

  const spawnLightningWeb = (
    origin: Vec2,
    angle: number,
    length: number,
    depth: number,
    width: number,
    milestoneIndex?: number,
  ) => {
    if (depth <= 0 || length < 8) return;

    const end: Vec2 = {
      x: origin.x + Math.cos(angle) * length,
      y: origin.y + Math.sin(angle) * length,
    };

    const pts = buildOrganicFilament(
      origin,
      end,
      length * 0.17,
      depth >= 3 ? 3 : 2,
      rng,
    );

    const roll = rng();
    const colorType: DendriteStrand['colorType'] =
      roll > 0.86
        ? 'magenta'
        : roll > 0.68
          ? 'violet'
          : roll > 0.38
            ? 'blue'
            : roll > 0.14
              ? 'ice'
              : 'white';

    strands.push({
      pts,
      width,
      colorType,
      alpha:
        depth === 4
          ? 0.92
          : depth === 3
            ? 0.76
            : depth === 2
              ? 0.56
              : 0.36,
      phase: rng() * Math.PI * 2,
      milestoneIndex,
    });

    if (depth >= 3) {
      mistPuffs.push({
        x: (origin.x + end.x) * 0.5,
        y: (origin.y + end.y) * 0.5,
        r: length * 0.65,
        hue:
          roll > 0.84
            ? 'magenta'
            : roll > 0.6
              ? 'violet'
              : roll > 0.3
                ? 'blue'
                : 'cyan',
        alpha: depth === 4 ? 0.13 : 0.08,
        milestoneIndex,
      });
    }

    if (depth <= 2) {
      addSparkSpray(end, 18, depth === 2 ? 8 : 5, milestoneIndex);
    }

    if (depth > 1) {
      const forkCount = depth >= 3 ? 3 : 2;
      for (let f = 0; f < forkCount; f += 1) {
        const anchorPt =
          pts[Math.floor((0.3 + rng() * 0.62) * (pts.length - 1))];
        const spread =
          f === 0
            ? (rng() - 0.5) * 0.28
            : (f % 2 === 1 ? -1 : 1) * (0.24 + rng() * 0.55);
        spawnLightningWeb(
          anchorPt,
          angle + spread,
          length * (0.52 + rng() * 0.25),
          depth - 1,
          width * 0.62,
          milestoneIndex,
        );
      }
    }
  };

  // 1. Dense multi-strand fibrous plasma trunks + feathery lightning clusters along all 5 milestones
  MILESTONE_SPECS.forEach((spec, idx) => {
    const pts = sampleCurves(spec.mainCurve, 34);
    const isUp = spec.cy < 480;

    // 6 braided fibrous strands wrapping the main branch trunk (matches ref 2 fibrous bark!)
    for (let b = 0; b < 6; b += 1) {
      const offsetPts = pts.map((pt, i) => {
        const t = i / (pts.length - 1);
        const taper = (1 - t * 0.55) * Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5);
        const wave =
          Math.sin(i * (0.42 + b * 0.11) + b * 1.7 + idx) * (5 + b * 2.6) * taper;
        return { x: pt.x + wave, y: pt.y + wave * 0.4 };
      });
      strands.push({
        pts: offsetPts,
        width: b < 2 ? 1.5 : b < 4 ? 1.05 : 0.75,
        colorType:
          b === 5
            ? 'magenta'
            : b === 4
              ? 'violet'
              : b < 2
                ? 'ice'
                : 'blue',
        alpha: b < 2 ? 0.72 : 0.54,
        phase: b * 1.2 + idx,
        milestoneIndex: idx,
      });
    }

    // Feathery ionized mist along the trunk base & mid-section
    [0.2, 0.45, 0.72, 0.92].forEach((t) => {
      const p = pts[Math.floor(t * (pts.length - 1))];
      mistPuffs.push({
        x: p.x,
        y: p.y,
        r: 62,
        hue: t < 0.35 ? 'cyan' : 'blue',
        alpha: 0.14,
        milestoneIndex: idx,
      });
    });

    // Blazing lightning crown at branch apex
    const tip = pts[pts.length - 1];
    const apexAngle = isUp ? -Math.PI * 0.42 : Math.PI * 0.42;
    spawnLightningWeb(tip, apexAngle - 0.35, 92, 4, 1.5, idx);
    spawnLightningWeb(tip, apexAngle + 0.24, 98, 4, 1.55, idx);
    addSparkSpray(tip, 52, 26, idx);

    // Dense lateral plasma crackles all along the trunk (matches ref 2 snowy-electric fuzz)
    [0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86, 0.94].forEach((t, k) => {
      const p = pts[Math.floor(t * (pts.length - 1))];
      const sideAngle = isUp
        ? -Math.PI * (0.22 + (k % 3) * 0.12)
        : Math.PI * (0.22 + (k % 3) * 0.12);
      const flip = k % 2 === 0 ? -0.48 : 0.52;
      spawnLightningWeb(p, sideAngle + flip, 58 + (k % 3) * 18, 3, 1.15, idx);
      addSparkSpray(p, 26, 10, idx);
    });

    // Sub-curves with dense tips
    spec.subCurves.forEach((sub, sIdx) => {
      const sPts = sampleCurves([sub], 20);
      for (let b = 0; b < 3; b += 1) {
        const subOffsets = sPts.map((pt, i) => {
          const w = Math.sin(i * 0.6 + b * 2.1) * (3.5 + b * 1.6);
          return { x: pt.x + w, y: pt.y + w * 0.35 };
        });
        strands.push({
          pts: subOffsets,
          width: 0.9,
          colorType: b === 2 ? 'violet' : 'blue',
          alpha: 0.58,
          phase: b + sIdx,
          milestoneIndex: idx,
        });
      }
      const sTip = sPts[sPts.length - 1];
      spawnLightningWeb(
        sTip,
        isUp ? (sIdx === 0 ? -0.85 : -0.15) : sIdx === 0 ? 2.2 : 0.32,
        74,
        3,
        1.2,
        idx,
      );
      addSparkSpray(sTip, 34, 16, idx);
    });

    addSparkSpray({ x: spec.cx, y: spec.cy }, 38, 18, idx);
  });

  // 2. Extra organic branches & horizontal river tendrils matching Ref 1 & 2 density
  const extraRoots: Array<{ origin: Vec2; angle: number; len: number; depth: number }> = [
    { origin: { x: 75, y: 510 }, angle: -2.02, len: 118, depth: 3 },
    { origin: { x: 118, y: 518 }, angle: 2.15, len: 120, depth: 3 },
    { origin: { x: 265, y: 504 }, angle: -1.48, len: 112, depth: 3 },
    { origin: { x: 325, y: 500 }, angle: 2.22, len: 125, depth: 3 },
    { origin: { x: 635, y: 486 }, angle: -1.08, len: 115, depth: 3 },
    { origin: { x: 710, y: 498 }, angle: 1.88, len: 108, depth: 3 },
    { origin: { x: 890, y: 518 }, angle: -1.28, len: 145, depth: 4 },
    { origin: { x: 1055, y: 522 }, angle: 1.42, len: 135, depth: 3 },
    { origin: { x: 1235, y: 504 }, angle: 1.08, len: 125, depth: 3 },
    { origin: { x: 1345, y: 494 }, angle: -0.78, len: 126, depth: 3 },
    { origin: { x: 1385, y: 488 }, angle: 0.45, len: 95, depth: 3 },
  ];

  extraRoots.forEach((root) => {
    spawnLightningWeb(root.origin, root.angle, root.len, root.depth, 1.35);
  });

  // 3. Ambient glowing cosmic dust across the midnight backdrop
  for (let i = 0; i < 120; i += 1) {
    const r = rng();
    sparks.push({
      x: rng() * LOGICAL_WIDTH,
      y: 20 + rng() * (LOGICAL_HEIGHT - 40),
      r: 0.55 + rng() * 1.45,
      color:
        r > 0.78
          ? '#FDBA74'
          : r > 0.55
            ? '#FB923C'
            : r > 0.25
              ? '#FED7AA'
              : '#FFFBF5',
      phase: rng() * Math.PI * 2,
      driftSpeed: 6 + rng() * 14,
    });
  }

  return { strands, mistPuffs, sparks };
}

const NETWORK_DETAIL = buildReferenceNetwork();

// Exact Reference 1 horizontal river curve: dips/swells smoothly around y ~ 495
function centralStreamY(x: number, timeSec: number, animated: boolean): number {
  const base =
    498 +
    Math.sin(x * 0.0034 - 0.3) * 16 +
    Math.cos(x * 0.0068 + 0.5) * 9;
  if (!animated) return base;
  return base + Math.sin(x * 0.0055 - timeSec * 1.1) * 2.4;
}

function strandStrokeColor(
  colorType: DendriteStrand['colorType'],
  alpha: number,
): string {
  switch (colorType) {
    case 'white':
      return `rgba(255, 251, 245, ${alpha})`;
    case 'ice':
      return `rgba(254, 215, 170, ${alpha})`;
    case 'violet':
      return `rgba(245, 158, 11, ${alpha})`;
    case 'magenta':
      return `rgba(249, 115, 22, ${alpha})`;
    default:
      return `rgba(251, 146, 60, ${alpha})`;
  }
}

const PALETTE_VERSION = 'light-orange-v3';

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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const cacheKeyRef = useRef<string>('');

  const activeIdRef = useRef<string | null>(hoveredId ?? selectedId);
  const isActivatingRef = useRef<boolean>(isActivating);
  const milestonesRef = useRef<DepathonMilestone[]>(milestones);
  const modeRef = useRef<'preview' | 'interactive'>(mode);

  useEffect(() => {
    activeIdRef.current = hoveredId ?? selectedId;
    isActivatingRef.current = isActivating;
    milestonesRef.current = milestones;
    modeRef.current = mode;
  }, [hoveredId, selectedId, isActivating, milestones, mode]);

  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const glowFilterId = `dp-blue-glow-${uid}`;
  const activeId = hoveredId ?? selectedId;
  const paletteVersion = PALETTE_VERSION;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
    }
    const staticCanvas = offscreenRef.current;
    const staticCtx = staticCanvas.getContext('2d');
    if (!staticCtx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    const startTime = performance.now();

    const drawStrokePath = (targetCtx: CanvasRenderingContext2D, pts: Vec2[]) => {
      if (pts.length < 2) return;
      targetCtx.beginPath();
      targetCtx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) {
        targetCtx.lineTo(pts[i].x, pts[i].y);
      }
      targetCtx.stroke();
    };

    const rebuildStaticLayer = (activeIndex: number) => {
      const nextKey = `light-orange-v1:${Math.round(width)}x${Math.round(height)}@${dpr}:${activeIndex}`;
      if (cacheKeyRef.current === nextKey) return;
      cacheKeyRef.current = nextKey;

      staticCanvas.width = Math.round(width * dpr);
      staticCanvas.height = Math.round(height * dpr);

      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      staticCtx.clearRect(0, 0, width, height);

      // 1. Deep warm obsidian-amber cosmic backdrop
      const bgGrad = staticCtx.createRadialGradient(
        width * 0.5,
        height * 0.58,
        width * 0.04,
        width * 0.5,
        height * 0.54,
        Math.max(width, height) * 0.85,
      );
      bgGrad.addColorStop(0, '#3D1905');
      bgGrad.addColorStop(0.35, '#210D03');
      bgGrad.addColorStop(0.72, '#0C0502');
      bgGrad.addColorStop(1, '#050201');
      staticCtx.fillStyle = bgGrad;
      staticCtx.fillRect(0, 0, width, height);

      // Smooth atmospheric vertical aurora wisps in warm amber / light orange
      const auroraWisps = [
        { x: 0.14, y: 0.45, rx: 0.15, ry: 0.55, color: 'rgba(234, 88, 12, 0.09)' },
        { x: 0.36, y: 0.5, rx: 0.18, ry: 0.58, color: 'rgba(251, 146, 60, 0.12)' },
        { x: 0.62, y: 0.48, rx: 0.18, ry: 0.58, color: 'rgba(245, 158, 11, 0.09)' },
        { x: 0.82, y: 0.24, rx: 0.1, ry: 0.38, color: 'rgba(220, 38, 38, 0.07)' },
        { x: 0.9, y: 0.52, rx: 0.14, ry: 0.52, color: 'rgba(251, 146, 60, 0.08)' },
      ];
      auroraWisps.forEach((w) => {
        staticCtx.save();
        staticCtx.translate(width * w.x, height * w.y);
        staticCtx.scale(width * w.rx, height * w.ry);
        const g = staticCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, w.color);
        g.addColorStop(1, 'rgba(10, 4, 1, 0)');
        staticCtx.fillStyle = g;
        staticCtx.beginPath();
        staticCtx.arc(0, 0, 1, 0, Math.PI * 2);
        staticCtx.fill();
        staticCtx.restore();
      });

      const scale = Math.min(width / LOGICAL_WIDTH, height / LOGICAL_HEIGHT);
      const offsetX = (width - LOGICAL_WIDTH * scale) / 2;
      const offsetY = (height - LOGICAL_HEIGHT * scale) / 2;

      staticCtx.save();
      staticCtx.translate(offsetX, offsetY);
      staticCtx.scale(scale, scale);

      const minX = -offsetX / scale - 80;
      const maxX = (width - offsetX) / scale + 80;

      staticCtx.globalCompositeOperation = 'lighter';
      staticCtx.lineCap = 'round';
      staticCtx.lineJoin = 'round';

      // 2. Massive wide horizontal plasma haze + horizontal lens-flare rays
      const streamHaze = staticCtx.createLinearGradient(0, 340, 0, 660);
      streamHaze.addColorStop(0, 'rgba(234, 88, 12, 0)');
      streamHaze.addColorStop(0.28, 'rgba(234, 88, 12, 0.24)');
      streamHaze.addColorStop(0.5, 'rgba(253, 186, 116, 0.56)');
      streamHaze.addColorStop(0.72, 'rgba(245, 158, 11, 0.24)');
      streamHaze.addColorStop(1, 'rgba(234, 88, 12, 0)');
      staticCtx.fillStyle = streamHaze;
      staticCtx.fillRect(minX, 340, maxX - minX, 320);

      // Sharp horizontal lens-flare streaks passing through the river core
      [476, 488, 496, 504, 514].forEach((hy, hIdx) => {
        const rayGrad = staticCtx.createLinearGradient(minX, hy, maxX, hy);
        rayGrad.addColorStop(0, 'rgba(253, 186, 116, 0)');
        rayGrad.addColorStop(0.22, 'rgba(253, 186, 116, 0.16)');
        rayGrad.addColorStop(0.5, 'rgba(255, 247, 237, 0.3)');
        rayGrad.addColorStop(0.78, 'rgba(251, 146, 60, 0.16)');
        rayGrad.addColorStop(1, 'rgba(253, 186, 116, 0)');
        staticCtx.strokeStyle = rayGrad;
        staticCtx.lineWidth = hIdx === 2 ? 2.4 : 1.1;
        staticCtx.beginPath();
        staticCtx.moveTo(minX, hy);
        staticCtx.lineTo(maxX, hy);
        staticCtx.stroke();
      });

      // 3. Ionized mist puffs around fractal clusters
      NETWORK_DETAIL.mistPuffs.forEach((puff) => {
        const isMatched =
          activeIndex !== -1 && puff.milestoneIndex === activeIndex;
        const dim = activeIndex !== -1 && !isMatched ? 0.55 : isMatched ? 1.5 : 1;
        const a = Math.min(0.45, puff.alpha * dim);
        const g = staticCtx.createRadialGradient(puff.x, puff.y, 0, puff.x, puff.y, puff.r);
        const rgb =
          puff.hue === 'magenta'
            ? '249, 115, 22'
            : puff.hue === 'violet'
              ? '245, 158, 11'
              : puff.hue === 'cyan'
                ? '254, 215, 170'
                : '251, 146, 60';
        g.addColorStop(0, `rgba(${rgb}, ${a})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        staticCtx.fillStyle = g;
        staticCtx.beginPath();
        staticCtx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
        staticCtx.fill();
      });

      // 4. Dense organic fractal lightning filaments
      NETWORK_DETAIL.strands.forEach((strand) => {
        const isMatched =
          activeIndex !== -1 && strand.milestoneIndex === activeIndex;
        const dim = activeIndex !== -1 && !isMatched ? 0.55 : isMatched ? 1.45 : 1;
        const a = Math.min(1, strand.alpha * dim);

        if (strand.width >= 0.85 || isMatched) {
          staticCtx.strokeStyle =
            strand.colorType === 'magenta'
              ? `rgba(249, 115, 22, ${a * 0.28})`
              : strand.colorType === 'violet'
                ? `rgba(245, 158, 11, ${a * 0.28})`
                : `rgba(234, 88, 12, ${a * 0.34})`;
          staticCtx.lineWidth = strand.width * (isMatched ? 4.6 : 3.2);
          drawStrokePath(staticCtx, strand.pts);
        }

        staticCtx.strokeStyle = strandStrokeColor(strand.colorType, a);
        staticCtx.lineWidth = strand.width * (isMatched ? 1.25 : 1);
        drawStrokePath(staticCtx, strand.pts);
      });

      // 5. Major milestone trunks + sub-branches
      MILESTONE_SPECS.forEach((spec, idx) => {
        const isActive = activeIndex === idx;
        const dim = activeIndex !== -1 && !isActive ? 0.62 : 1;
        const mainPts = sampleCurves(spec.mainCurve, 32);

        // Soft wide light-orange bloom
        staticCtx.strokeStyle = `rgba(234, 88, 12, ${(isActive ? 0.56 : 0.38) * dim})`;
        staticCtx.lineWidth = isActive ? 26 : 18;
        drawStrokePath(staticCtx, mainPts);

        // Mid light-orange plasma
        staticCtx.strokeStyle = `rgba(251, 146, 60, ${(isActive ? 0.92 : 0.74) * dim})`;
        staticCtx.lineWidth = isActive ? 9 : 6;
        drawStrokePath(staticCtx, mainPts);

        // Warm amber edge plasma
        staticCtx.strokeStyle = `rgba(245, 158, 11, ${(isActive ? 0.72 : 0.44) * dim})`;
        staticCtx.lineWidth = isActive ? 4.5 : 3.2;
        drawStrokePath(staticCtx, mainPts);

        // Bright warm-white core
        staticCtx.strokeStyle = `rgba(255, 249, 240, ${(isActive ? 1 : 0.88) * dim})`;
        staticCtx.lineWidth = isActive ? 3.2 : 2.1;
        drawStrokePath(staticCtx, mainPts);

        // Sub-curves
        spec.subCurves.forEach((sub) => {
          const sPts = sampleCurves([sub], 20);
          staticCtx.strokeStyle = `rgba(251, 146, 60, ${(isActive ? 0.75 : 0.52) * dim})`;
          staticCtx.lineWidth = isActive ? 4.2 : 2.8;
          drawStrokePath(staticCtx, sPts);

          staticCtx.strokeStyle = `rgba(254, 215, 170, ${(isActive ? 0.92 : 0.68) * dim})`;
          staticCtx.lineWidth = isActive ? 1.8 : 1.2;
          drawStrokePath(staticCtx, sPts);
        });
      });

      // 6. Dense ionized micro-sparks around branches & tips
      NETWORK_DETAIL.sparks.forEach((sp) => {
        if (sp.driftSpeed > 0) return;
        const isMatched =
          activeIndex !== -1 && sp.milestoneIndex === activeIndex;
        const dim = activeIndex !== -1 && !isMatched ? 0.55 : isMatched ? 1.35 : 1;
        staticCtx.globalAlpha = Math.min(1, 0.78 * dim);
        staticCtx.fillStyle = sp.color;
        staticCtx.beginPath();
        staticCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        staticCtx.fill();
      });
      staticCtx.globalAlpha = 1;

      staticCtx.restore();
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cacheKeyRef.current = '';
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const renderFrame = (now: number) => {
      const elapsedSec = prefersReducedMotion ? 0 : Math.max(0, (now - startTime) / 1000);
      const motionSec = modeRef.current === 'preview' ? elapsedSec * 3.4 : elapsedSec;
      const animated = !prefersReducedMotion;
      const currentActiveId = activeIdRef.current;
      const activeIndex = currentActiveId
        ? milestonesRef.current.findIndex((m) => m.id === currentActiveId)
        : -1;
      const activating = isActivatingRef.current;

      rebuildStaticLayer(activeIndex);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticCanvas, 0, 0, width, height);

      const scale = Math.min(width / LOGICAL_WIDTH, height / LOGICAL_HEIGHT);
      const offsetX = (width - LOGICAL_WIDTH * scale) / 2;
      const offsetY = (height - LOGICAL_HEIGHT * scale) / 2;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      const minX = -offsetX / scale - 80;
      const maxX = (width - offsetX) / scale + 80;

      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 1. Massive braided central energy river in light orange / warm amber / peach-white
      const streamRibbons = [
        { offsetY: 0, amp: 7, freq: 0.007, speed: 1.0, width: 42, color: 'rgba(234, 88, 12, 0.34)' },
        { offsetY: -4, amp: 10, freq: 0.009, speed: 1.4, width: 22, color: 'rgba(251, 146, 60, 0.48)' },
        { offsetY: 6, amp: 12, freq: 0.011, speed: 1.2, width: 12, color: 'rgba(245, 158, 11, 0.34)' },
        { offsetY: -3, amp: 9, freq: 0.014, speed: 1.8, width: 6, color: 'rgba(249, 115, 22, 0.28)' },
        { offsetY: 3, amp: 6, freq: 0.013, speed: 1.9, width: 9, color: 'rgba(253, 186, 116, 0.64)' },
        { offsetY: -2, amp: 5, freq: 0.017, speed: 2.3, width: 5.5, color: 'rgba(254, 215, 170, 0.88)' },
        { offsetY: 0, amp: 3, freq: 0.02, speed: 2.7, width: 3.4, color: 'rgba(255, 251, 245, 0.98)' },
        { offsetY: 9, amp: 11, freq: 0.016, speed: 2.1, width: 1.8, color: 'rgba(254, 215, 170, 0.56)' },
        { offsetY: -9, amp: 11, freq: 0.015, speed: 1.6, width: 1.8, color: 'rgba(253, 186, 116, 0.48)' },
        { offsetY: 14, amp: 13, freq: 0.019, speed: 2.5, width: 1.2, color: 'rgba(253, 186, 116, 0.4)' },
        { offsetY: -13, amp: 12, freq: 0.018, speed: 2.2, width: 1.2, color: 'rgba(245, 158, 11, 0.35)' },
      ];

      streamRibbons.forEach((rib) => {
        ctx.beginPath();
        for (let x = minX; x <= maxX; x += 22) {
          const y =
            centralStreamY(x, motionSec, animated) +
            rib.offsetY +
            Math.sin(x * rib.freq - motionSec * rib.speed) * rib.amp;
          if (x === minX) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rib.color;
        ctx.lineWidth = activating ? rib.width * 1.25 : rib.width;
        ctx.stroke();
      });

      // Blazing core flares along the central river
      [185, 515, 765, 1020].forEach((fx, idx) => {
        const fy = centralStreamY(fx, motionSec, animated);
        const pulse = animated ? 0.88 + 0.12 * Math.sin(motionSec * 2 + idx) : 1;
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 115 * pulse);
        g.addColorStop(0, 'rgba(255, 251, 245, 0.82)');
        g.addColorStop(0.28, 'rgba(254, 215, 170, 0.48)');
        g.addColorStop(0.62, 'rgba(251, 146, 60, 0.2)');
        g.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 115 * pulse, 28 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Traveling horizontal plasma surges across the central stream
      if (animated) {
        for (let p = 0; p < 6; p += 1) {
          const progress = (((motionSec * 0.16 + p * 0.18) % 1.2) + 1.2) % 1.2 - 0.1;
          const px = minX + progress * (maxX - minX);
          const py = centralStreamY(px, motionSec, true);
          const g = ctx.createRadialGradient(px, py, 0, px, py, 95);
          g.addColorStop(0, 'rgba(255, 251, 245, 0.72)');
          g.addColorStop(0.35, 'rgba(253, 186, 116, 0.32)');
          g.addColorStop(0.7, 'rgba(245, 158, 11, 0.16)');
          g.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(px, py, 95, 18, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Traveling pulse packets & junction flares on each milestone branch
      MILESTONE_SPECS.forEach((spec, idx) => {
        const isActive = activeIndex === idx;
        const dim = activeIndex !== -1 && !isActive ? 0.62 : 1;
        const mainPts = sampleCurves(spec.mainCurve, 28);

        if (animated && mainPts.length > 0) {
          const speed = isActive ? 0.52 : 0.22;
          const t = (((motionSec * speed + idx * 0.22) % 1) + 1) % 1;
          const pIdx = Math.max(
            0,
            Math.min(mainPts.length - 1, Math.floor(t * (mainPts.length - 1))),
          );
          const pt = mainPts[pIdx];
          if (pt) {
            const glowR = isActive ? 28 : 17;
            const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, glowR);
            g.addColorStop(0, 'rgba(255, 251, 245, 0.98)');
            g.addColorStop(0.4, isActive ? 'rgba(253, 186, 116, 0.75)' : 'rgba(251, 146, 60, 0.6)');
            g.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, glowR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        const jPulse = animated
          ? 0.85 + 0.15 * Math.sin(motionSec * 2.4 + idx * 1.1)
          : 1;
        const jRadius = (isActive ? 42 : 30) * jPulse;
        const jGrad = ctx.createRadialGradient(
          spec.junction.x,
          spec.junction.y,
          0,
          spec.junction.x,
          spec.junction.y,
          jRadius,
        );
        jGrad.addColorStop(0, `rgba(255, 251, 245, ${0.95 * dim})`);
        jGrad.addColorStop(0.32, `rgba(254, 215, 170, ${0.6 * dim})`);
        jGrad.addColorStop(0.68, `rgba(251, 146, 60, ${0.26 * dim})`);
        jGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = jGrad;
        ctx.beginPath();
        ctx.arc(spec.junction.x, spec.junction.y, jRadius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Drifting luminous cosmic particles
      NETWORK_DETAIL.sparks.forEach((sp) => {
        if (sp.driftSpeed <= 0) return;
        const px = animated
          ? (sp.x + motionSec * sp.driftSpeed) % LOGICAL_WIDTH
          : sp.x;
        const tw = animated
          ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(motionSec * 2.0 + sp.phase))
          : 0.55;
        ctx.globalAlpha = tw * 0.72;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(px, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.restore();

      if (animated) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReducedMotion) {
      renderFrame(startTime);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [prefersReducedMotion, paletteVersion]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full select-none overflow-hidden bg-[#060301] ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />

      {/* Precision-Aligned SVG Milestone Junctions & Large High-Contrast Labels */}
      <svg
        viewBox={`0 0 ${LOGICAL_WIDTH} ${LOGICAL_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="relative z-10 block h-full w-full overflow-visible"
        role="img"
        aria-label="DePATHON temporal energy network timeline"
      >
        <defs>
          <filter id={glowFilterId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {milestones.slice(0, MILESTONE_SPECS.length).map((milestone, index) => {
          const spec = MILESTONE_SPECS[index];
          const isSelected = selectedId === milestone.id;
          const isHovered = hoveredId === milestone.id;
          const isHighlighted = activeId === milestone.id;
          const isFinale = index === 4;

          const labelText =
            MILESTONE_LABELS[index] ??
            `${milestone.eventNumber} — ${milestone.title.toUpperCase()}`;

          const labelX = spec.cx + spec.labelOffset.x;
          const labelY = spec.cy + spec.labelOffset.y;
          const pillW = Math.min(430, Math.max(310, labelText.length * 12.6 + 40));
          const pillH = 44;
          const pillX =
            spec.labelAlign === 'center'
              ? labelX - pillW / 2
              : spec.labelAlign === 'right'
                ? labelX - pillW
                : labelX;
          const clampedPillX = Math.max(16, Math.min(LOGICAL_WIDTH - pillW - 16, pillX));
          const pillY = labelY - pillH / 2;

          return (
            <g key={milestone.id}>
              <g
                role={mode === 'interactive' ? 'button' : undefined}
                tabIndex={mode === 'interactive' ? 0 : undefined}
                aria-pressed={mode === 'interactive' ? isSelected : undefined}
                aria-label={
                  mode === 'interactive'
                    ? `Milestone ${milestone.eventNumber}: ${milestone.title} (${milestone.status})`
                    : undefined
                }
                onClick={mode === 'interactive' ? () => onSelectMilestone?.(milestone) : undefined}
                onMouseEnter={
                  mode === 'interactive' ? () => onHoverMilestone?.(milestone.id) : undefined
                }
                onMouseLeave={mode === 'interactive' ? () => onHoverMilestone?.(null) : undefined}
                onFocus={
                  mode === 'interactive' ? () => onHoverMilestone?.(milestone.id) : undefined
                }
                onBlur={mode === 'interactive' ? () => onHoverMilestone?.(null) : undefined}
                onKeyDown={
                  mode === 'interactive'
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectMilestone?.(milestone);
                        }
                      }
                    : undefined
                }
                className={mode === 'interactive' ? 'cursor-pointer focus:outline-none' : undefined}
              >
                {/* Generous invisible hit area aligned with the energy intersection */}
                {mode === 'interactive' && (
                  <circle cx={spec.cx} cy={spec.cy} r="46" fill="transparent" />
                )}

                {/* Fine electrical filaments radiating outward from the junction */}
                <g
                  stroke={isHighlighted ? '#FFFBF5' : '#FED7AA'}
                  strokeOpacity={isHighlighted ? 0.98 : 0.72}
                  strokeWidth={isHighlighted ? '1.6' : '1.15'}
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d={`M ${spec.cx - 21} ${spec.cy - 12} L ${spec.cx - 34} ${spec.cy - 22} L ${spec.cx - 42} ${spec.cy - 18}`} />
                  <path d={`M ${spec.cx + 21} ${spec.cy - 14} L ${spec.cx + 34} ${spec.cy - 24} L ${spec.cx + 42} ${spec.cy - 21}`} />
                  <path d={`M ${spec.cx - 20} ${spec.cy + 17} L ${spec.cx - 33} ${spec.cy + 27}`} />
                  <path d={`M ${spec.cx + 21} ${spec.cy + 16} L ${spec.cx + 35} ${spec.cy + 26}`} />
                </g>

                {/* Hover / Selected outward luminous pulse ring */}
                {isHighlighted && (
                  <circle
                    cx={spec.cx}
                    cy={spec.cy}
                    r={isHovered ? 38 : 33}
                    fill="none"
                    stroke={isFinale ? '#FBBF24' : '#FDBA74'}
                    strokeOpacity="0.85"
                    strokeWidth="2"
                    filter={`url(#${glowFilterId})`}
                  />
                )}

                {/* Subtle circular luminous boundary */}
                <circle
                  cx={spec.cx}
                  cy={spec.cy}
                  r={isHighlighted ? 32 : isFinale ? 29 : 27}
                  fill="rgba(22, 10, 3, 0.64)"
                  stroke={isHighlighted ? '#FFFBF5' : isFinale ? '#FBBF24' : '#FDBA74'}
                  strokeOpacity={isHighlighted ? 1 : 0.85}
                  strokeWidth={isHighlighted ? 2.6 : 1.9}
                  filter={`url(#${glowFilterId})`}
                />

                {/* Bright warm-white & light-orange energy core */}
                <circle
                  cx={spec.cx}
                  cy={spec.cy}
                  r={isHighlighted ? 21 : isFinale ? 19 : 17.5}
                  fill={isHighlighted ? '#FFFBF5' : '#FED7AA'}
                  fillOpacity={isHighlighted ? 0.96 : 0.4}
                  stroke="#FFEDD5"
                  strokeWidth="1.6"
                  filter={`url(#${glowFilterId})`}
                />

                {/* Large Milestone Number inside the luminous junction */}
                <text
                  x={spec.cx}
                  y={spec.cy + 7.5}
                  textAnchor="middle"
                  fill={isHighlighted ? '#1C0A02' : '#FFFBF5'}
                  fontSize="21"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="800"
                >
                  {milestone.eventNumber}
                </text>

                {/* Large, always-legible Milestone Title Label */}
                {mode === 'interactive' && (
                  <g>
                    <line
                      x1={spec.cx}
                      y1={spec.cy + (spec.labelOffset.y < 0 ? -30 : 30)}
                      x2={clampedPillX + pillW / 2}
                      y2={spec.labelOffset.y < 0 ? pillY + pillH : pillY}
                      stroke={isHighlighted ? '#FFFBF5' : '#FDBA74'}
                      strokeOpacity={isHighlighted ? 0.95 : 0.68}
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <rect
                      x={clampedPillX}
                      y={pillY}
                      width={pillW}
                      height={pillH}
                      rx="7"
                      fill="#120702"
                      fillOpacity={isHighlighted ? '0.95' : '0.88'}
                      stroke={isHighlighted ? '#FFFBF5' : isFinale ? '#FBBF24' : '#FB923C'}
                      strokeOpacity={isHighlighted ? 0.98 : 0.72}
                      strokeWidth={isHighlighted ? '2' : '1.4'}
                    />
                    <text
                      x={clampedPillX + pillW / 2}
                      y={pillY + 28.5}
                      textAnchor="middle"
                      fill={isHighlighted ? '#FFFFFF' : '#FFF7ED'}
                      fontSize="18.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      letterSpacing="0.05em"
                    >
                      {labelText}
                    </text>
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
