import type { ReactElement } from 'react';

export interface HorizontalNavFrameSvgProps {
  activeIndex: number | null; // 0 = REGISTER, 1 = TIMELINE, 2 = PROBLEM STATEMENT
  hoveredIndex: number | null;
}

interface WashBounds {
  index: number;
  x: number;
  width: number;
}

// ViewBox: 0 0 600 60
// Glass body bounds: top y=4, bottom y=43, chamfered top (34,4)-(566,4), sides (20,16)->(36,43) and (580,16)->(564,43)
// Exact matching CSS clip-path for .depathon-hnav__glass:
//   polygon(5.67% 6.67%, 94.33% 6.67%, 96.67% 26.67%, 94% 71.67%, 6% 71.67%, 3.33% 26.67%)
const WASH_SEGMENTS: WashBounds[] = [
  { index: 0, x: 20, width: 184 },
  { index: 1, x: 208, width: 184 },
  { index: 2, x: 396, width: 184 },
];

export function HorizontalNavFrameSvg({
  activeIndex,
  hoveredIndex,
}: HorizontalNavFrameSvgProps): ReactElement {
  const isLit = (index: number) =>
    index === hoveredIndex || index === activeIndex;

  const segOuterFill = (index: number) =>
    isLit(index) ? 'url(#dhn-plate-outer-lit)' : 'url(#dhn-plate-outer)';

  const segInnerFill = (index: number) =>
    isLit(index) ? 'url(#dhn-plate-inner-lit)' : 'url(#dhn-plate-inner)';

  const segStroke = (index: number) =>
    isLit(index) ? '#6BE09E' : '#2C8A5C';

  return (
    <svg
      viewBox="0 0 600 60"
      preserveAspectRatio="none"
      className="depathon-hnav__frame"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Exact glass clip path matching .depathon-hnav__glass */}
        <clipPath id="dhn-glass-clip">
          <polygon points="34,4 566,4 580,16 564,43 36,43 20,16" />
        </clipPath>

        {/* Near-black smoky translucent emerald-gold glass body */}
        <linearGradient id="dhn-body-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#091C13" stopOpacity="0.34" />
          <stop offset="50%" stopColor="#0C1B12" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#05110B" stopOpacity="0.42" />
        </linearGradient>

        {/* Soft feathered inner ambient sheen (blurs harsh vector edges into scene) */}
        <linearGradient id="dhn-inner-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B99A55" stopOpacity="0.09" />
          <stop offset="35%" stopColor="#36B878" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#040D09" stopOpacity="0.18" />
        </linearGradient>

        {/* Subtle antique-gold + emerald top hairline ridge */}
        <linearGradient id="dhn-top-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#176B45" stopOpacity="0.12" />
          <stop offset="22%" stopColor="#36B878" stopOpacity="0.32" />
          <stop offset="50%" stopColor="#C9AA63" stopOpacity="0.48" />
          <stop offset="78%" stopColor="#36B878" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#176B45" stopOpacity="0.12" />
        </linearGradient>

        {/* Outer metallic emerald-bronze armor gradient */}
        <linearGradient id="dhn-plate-outer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2C8A5C" stopOpacity="0.72" />
          <stop offset="38%" stopColor="#16573A" stopOpacity="0.82" />
          <stop offset="78%" stopColor="#0B3322" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8E7338" stopOpacity="0.65" />
        </linearGradient>

        {/* Smooth warm emerald + antique-gold hover/active outer metallic bevel */}
        <linearGradient id="dhn-plate-outer-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6BE09E" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#34A86D" stopOpacity="0.92" />
          <stop offset="80%" stopColor="#185C3D" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#C9AA63" stopOpacity="0.88" />
        </linearGradient>

        {/* Recessed darker metallic core inside each stepped bracket */}
        <linearGradient id="dhn-plate-inner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071810" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#0E291C" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#0B3825" stopOpacity="0.85" />
        </linearGradient>

        {/* Active/hovered inner recessed face */}
        <linearGradient id="dhn-plate-inner-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C3523" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#196643" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#36B878" stopOpacity="0.62" />
        </linearGradient>

        {/* Left/right wing lip metallic sheen with warm antique gold blend */}
        <linearGradient id="dhn-wing-lip" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B99A55" stopOpacity="0.68" />
          <stop offset="50%" stopColor="#36B878" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#176B45" stopOpacity="0.75" />
        </linearGradient>

        {/* Soft bottom-up emerald + subtle gold ambient wash on hovered/active segment */}
        <linearGradient id="dhn-seg-wash" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#36B878" stopOpacity="0.18" />
          <stop offset="35%" stopColor="#B99A55" stopOpacity="0.08" />
          <stop offset="75%" stopColor="#176B45" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#071A12" stopOpacity="0" />
        </linearGradient>

        {/* Horizontal mask so segment wash fades softly at dividers without hard vertical cuts */}
        <linearGradient id="dhn-wash-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="18%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="82%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <mask id="dhn-wash-mask-0">
          <rect x="20" y="4" width="184" height="39" fill="url(#dhn-wash-fade)" />
        </mask>
        <mask id="dhn-wash-mask-1">
          <rect x="208" y="4" width="184" height="39" fill="url(#dhn-wash-fade)" />
        </mask>
        <mask id="dhn-wash-mask-2">
          <rect x="396" y="4" width="184" height="39" fill="url(#dhn-wash-fade)" />
        </mask>

        {/* Soft wide-bounds atmospheric bloom (prevents rectangular edge clipping) */}
        <filter id="dhn-glow" x="-30%" y="-90%" width="160%" height="280%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Translucent dark emerald glass body (backs the CSS backdrop-filter layer) */}
      <polygon
        points="34,4 566,4 580,16 564,43 36,43 20,16"
        fill="url(#dhn-body-bg)"
      />
      <polygon
        points="34,4 566,4 580,16 564,43 36,43 20,16"
        fill="url(#dhn-inner-mist)"
      />

      {/* Clipped segment hover/active inner wash (always mounted, smoothly faded via CSS) */}
      <g clipPath="url(#dhn-glass-clip)">
        {WASH_SEGMENTS.map((seg) => (
          <rect
            key={`wash-${seg.index}`}
            x={seg.x}
            y={4}
            width={seg.width}
            height={39}
            fill="url(#dhn-seg-wash)"
            mask={`url(#dhn-wash-mask-${seg.index})`}
            className={`depathon-hnav__wash${isLit(seg.index) ? ' depathon-hnav__wash--lit' : ''}`}
          />
        ))}
        {/* Subtle vertical hairline dividers between the 3 compartments */}
        <line
          x1="207"
          y1="14"
          x2="207"
          y2="34"
          stroke="#36B878"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
        <line
          x1="393"
          y1="14"
          x2="393"
          y2="34"
          stroke="#36B878"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
      </g>

      {/* Subtle top chamfer rim (emerald + antique gold center accent) */}
      <polyline
        points="20,16 34,4 566,4 580,16"
        fill="none"
        stroke="url(#dhn-top-rim)"
        strokeWidth="1.05"
      />

      {/* =================================================================
          SEGMENT 0 (LEFT WING + REGISTER BRACKET) — x: 2..203
          Faithful 1:1 silhouette of Techfest IIT Bombay bottom-left armor
          ================================================================= */}
      <g
        className="depathon-hnav__seg"
        filter={isLit(0) ? 'url(#dhn-glow)' : undefined}
      >
        {/* Outward left horizontal wing flare lip */}
        <polyline
          points="2,13 13,13 20,20"
          fill="none"
          stroke={isLit(0) ? '#6BE09E' : 'url(#dhn-wing-lip)'}
          strokeWidth="1.7"
          strokeLinejoin="miter"
        />
        {/* Thick angled left elbow sweeping under segment 0 */}
        <polygon
          points="19,19 25,27 25,35 37,49 90,49 98,43 86,43 82,45 41,45 31,34 31,26 20,16"
          fill={segOuterFill(0)}
          stroke="#071A12"
          strokeWidth="0.6"
        />
        {/* Recessed darker metallic core inside left elbow */}
        <polygon
          points="23,23 27.5,28.5 27.5,34 39,47 88,47 93,43.5 85,43.5 81,45.2 40.5,45.2 29.8,33.5 29.8,27.5 22,19.5"
          fill={segInnerFill(0)}
          stroke={segStroke(0)}
          strokeWidth="0.45"
          strokeOpacity={isLit(0) ? 0.92 : 0.5}
        />
        {/* Stepped inner bridge rail across x=98..148 */}
        <polyline
          points="98,43 122,43 127,40.5 144,40.5 149,43"
          fill="none"
          stroke={segStroke(0)}
          strokeWidth="1.35"
          strokeOpacity={isLit(0) ? 0.95 : 0.78}
        />
        {/* Inner left trapezoidal protrusion (x=148..203) */}
        <polygon
          points="148,43 156,50 190,50 197,43 191,43 187,46 159,46 154,43"
          fill={segOuterFill(0)}
          stroke="#071A12"
          strokeWidth="0.5"
        />
        <polygon
          points="154,44 157.5,48.2 188.5,48.2 192.5,44 188.5,44 186,46.2 160,46.2 157,44"
          fill={segInnerFill(0)}
        />
        <line
          x1="196"
          y1="43"
          x2="203"
          y2="43"
          stroke={segStroke(0)}
          strokeWidth="1.35"
          strokeOpacity={isLit(0) ? 0.95 : 0.72}
        />
      </g>

      {/* Gap 1 at x=203..211 */}

      {/* =================================================================
          SEGMENT 1 (CENTER TIMELINE BRACKET) — x: 211..389
          Symmetrical double-protrusion stepped armor mirroring Techfest
          ================================================================= */}
      <g
        className="depathon-hnav__seg"
        filter={isLit(1) ? 'url(#dhn-glow)' : undefined}
      >
        <line
          x1="211"
          y1="43"
          x2="225"
          y2="43"
          stroke={segStroke(1)}
          strokeWidth="1.35"
          strokeOpacity={isLit(1) ? 0.95 : 0.72}
        />
        {/* Left center protrusion (x=225..275) */}
        <polygon
          points="225,43 233,50 267,50 275,43 269,43 264,46 236,46 231,43"
          fill={segOuterFill(1)}
          stroke="#071A12"
          strokeWidth="0.5"
        />
        <polygon
          points="231,44 234.5,48.2 265.5,48.2 269.5,44 265.5,44 263,46.2 237,46.2 234,44"
          fill={segInnerFill(1)}
        />
        {/* Elevated central bridge step (antique gold micro-accent when idle) */}
        <polyline
          points="275,43 283,40.5 317,40.5 325,43"
          fill="none"
          stroke={isLit(1) ? '#6BE09E' : '#B99A55'}
          strokeWidth="1.45"
          strokeOpacity={isLit(1) ? 0.95 : 0.78}
        />
        {/* Right center protrusion (x=325..375) */}
        <polygon
          points="325,43 333,50 367,50 375,43 369,43 364,46 336,46 331,43"
          fill={segOuterFill(1)}
          stroke="#071A12"
          strokeWidth="0.5"
        />
        <polygon
          points="331,44 334.5,48.2 365.5,48.2 369.5,44 365.5,44 363,46.2 337,46.2 334,44"
          fill={segInnerFill(1)}
        />
        <line
          x1="375"
          y1="43"
          x2="389"
          y2="43"
          stroke={segStroke(1)}
          strokeWidth="1.35"
          strokeOpacity={isLit(1) ? 0.95 : 0.72}
        />
      </g>

      {/* Gap 2 at x=389..397 */}

      {/* =================================================================
          SEGMENT 2 (PROBLEM STATEMENT + RIGHT WING) — x: 397..598
          Exact horizontal mirror of Segment 0
          ================================================================= */}
      <g
        className="depathon-hnav__seg"
        filter={isLit(2) ? 'url(#dhn-glow)' : undefined}
      >
        <line
          x1="397"
          y1="43"
          x2="404"
          y2="43"
          stroke={segStroke(2)}
          strokeWidth="1.35"
          strokeOpacity={isLit(2) ? 0.95 : 0.72}
        />
        {/* Inner right trapezoidal protrusion (x=403..452) */}
        <polygon
          points="403,43 410,50 444,50 452,43 446,43 441,46 413,46 409,43"
          fill={segOuterFill(2)}
          stroke="#071A12"
          strokeWidth="0.5"
        />
        <polygon
          points="407.5,44 411.5,48.2 442.5,48.2 446,44 443,44 440,46.2 414,46.2 411.5,44"
          fill={segInnerFill(2)}
        />
        {/* Stepped inner bridge rail across x=452..502 */}
        <polyline
          points="451,43 456,40.5 473,40.5 478,43 502,43"
          fill="none"
          stroke={segStroke(2)}
          strokeWidth="1.35"
          strokeOpacity={isLit(2) ? 0.95 : 0.78}
        />
        {/* Thick angled right elbow sweeping up right side */}
        <polygon
          points="581,19 575,27 575,35 563,49 510,49 502,43 514,43 518,45 559,45 569,34 569,26 580,16"
          fill={segOuterFill(2)}
          stroke="#071A12"
          strokeWidth="0.6"
        />
        {/* Recessed darker metallic core inside right elbow */}
        <polygon
          points="577,23 572.5,28.5 572.5,34 561,47 512,47 507,43.5 515,43.5 519,45.2 559.5,45.2 570.2,33.5 570.2,27.5 578,19.5"
          fill={segInnerFill(2)}
          stroke={segStroke(2)}
          strokeWidth="0.45"
          strokeOpacity={isLit(2) ? 0.92 : 0.5}
        />
        {/* Outward right horizontal wing flare lip */}
        <polyline
          points="598,13 587,13 580,20"
          fill="none"
          stroke={isLit(2) ? '#6BE09E' : 'url(#dhn-wing-lip)'}
          strokeWidth="1.7"
          strokeLinejoin="miter"
        />
      </g>
    </svg>
  );
}
