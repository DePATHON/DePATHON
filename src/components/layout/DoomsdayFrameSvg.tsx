import type { ReactElement } from 'react';

export interface DoomsdayFrameSvgProps {
  activeIndex: number | null; // 0 = REGISTER, 1 = TIMELINE, 2 = PROBLEM STATEMENT
  hoveredIndex: number | null;
}

interface SectionBounds {
  index: number;
  yStart: number;
  yEnd: number;
}

// ViewBox: 0 0 206 294
// Top mechanical cap:    y = 0..16
// Row 0 (REGISTER):      y = 16..104 (h = 88)
// Row 1 (TIMELINE):      y = 104..190 (h = 86)
// Row 2 (PROBLEM STMT):  y = 190..278 (h = 88)
// Bottom mechanical cap: y = 278..294
const SECTIONS: SectionBounds[] = [
  { index: 0, yStart: 16, yEnd: 104 },
  { index: 1, yStart: 104, yEnd: 190 },
  { index: 2, yStart: 190, yEnd: 278 },
];

const DIVIDER_YS = [104, 190] as const;

export function DoomsdayFrameSvg({
  activeIndex,
  hoveredIndex,
}: DoomsdayFrameSvgProps): ReactElement {
  const isLit = (index: number) =>
    index === hoveredIndex || index === activeIndex;

  return (
    <svg
      viewBox="0 0 206 294"
      preserveAspectRatio="none"
      className="depathon-vnav__frame"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Dark translucent matte chamfered body */}
        <linearGradient id="dvf3-body" x1="0" y1="0" x2="1" y2="0.1">
          <stop offset="0%" stopColor="#080F0B" stopOpacity="0.80" />
          <stop offset="52%" stopColor="#0A1610" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#0C1C14" stopOpacity="0.92" />
        </linearGradient>

        {/* Outer metallic bevel plate (rich emerald steel replacing Techfest silver) */}
        <linearGradient id="dvf3-plate-outer" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4AC98B" />
          <stop offset="32%" stopColor="#1E7A52" />
          <stop offset="72%" stopColor="#0E3B28" />
          <stop offset="100%" stopColor="#2E9F6C" />
        </linearGradient>

        {/* Recessed darker metallic face inside each thick armor block */}
        <linearGradient id="dvf3-plate-inner" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#081E15" />
          <stop offset="55%" stopColor="#0E3B28" />
          <stop offset="100%" stopColor="#16573B" />
        </linearGradient>

        {/* Active/hovered bright outer bevel plate */}
        <linearGradient id="dvf3-plate-outer-lit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#76FF9B" />
          <stop offset="40%" stopColor="#4AC98B" />
          <stop offset="80%" stopColor="#1E7A52" />
          <stop offset="100%" stopColor="#76FF9B" />
        </linearGradient>

        {/* Active/hovered inner recessed face */}
        <linearGradient id="dvf3-plate-inner-lit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0E3B28" />
          <stop offset="50%" stopColor="#1E7A52" />
          <stop offset="100%" stopColor="#4AC98B" stopOpacity="0.82" />
        </linearGradient>

        {/* Horizontal reflective sheen across top/bottom wing flares */}
        <linearGradient id="dvf3-wing-ridge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1E7A52" />
          <stop offset="55%" stopColor="#4AC98B" />
          <stop offset="100%" stopColor="#76FF9B" stopOpacity="0.88" />
        </linearGradient>

        {/* Subtle inner bevel hairline framing dark body */}
        <linearGradient id="dvf3-body-bevel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4AC98B" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#1E7A52" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#4AC98B" stopOpacity="0.58" />
        </linearGradient>

        {/* Horizontal divider seam fading gently toward left */}
        <linearGradient id="dvf3-divider" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#4AC98B" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#1E7A52" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#1E7A52" stopOpacity="0" />
        </linearGradient>

        {/* Row hover inner emerald wash */}
        <linearGradient id="dvf3-row-wash" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#4AC98B" stopOpacity="0.19" />
          <stop offset="38%" stopColor="#1E7A52" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#080F0B" stopOpacity="0" />
        </linearGradient>

        {/* Tight controlled specular glow on hovered armor rail */}
        <filter
          id="dvf3-glow"
          x="-40%"
          y="-20%"
          width="180%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Drop shadow silhouette anchoring the solid armor panel */}
      <path
        d="M 18 16 L 184 16 L 194 7 L 205 7 L 205 287 L 194 287 L 184 278 L 18 278 L 4 264 L 4 30 Z"
        fill="#020805"
        fillOpacity="0.48"
      />

      {/* Dark translucent matte chamfered body */}
      <polygon
        points="18,16 184,16 184,278 18,278 4,264 4,30"
        fill="url(#dvf3-body)"
        stroke="url(#dvf3-body-bevel)"
        strokeWidth="1"
      />

      {/* Subtle left-edge structural hairline */}
      <line
        x1="4"
        y1="38"
        x2="4"
        y2="256"
        stroke="#1E7A52"
        strokeOpacity="0.34"
        strokeWidth="1"
      />

      {/* Row hover/active subtle inner emerald wash */}
      {SECTIONS.map((sec) =>
        isLit(sec.index) ? (
          <rect
            key={`wash-${sec.index}`}
            x="5"
            y={sec.yStart + 0.5}
            width="178"
            height={sec.yEnd - sec.yStart - 1}
            fill="url(#dvf3-row-wash)"
          />
        ) : null
      )}

      {/* Subtle horizontal hairline dividers between stacked rows */}
      {DIVIDER_YS.map((y) => (
        <line
          key={`div-${y}`}
          x1="16"
          y1={y}
          x2="183"
          y2={y}
          stroke="url(#dvf3-divider)"
          strokeWidth="0.9"
        />
      ))}

      {/* ================================================================
          BOLD TECHFEST-STYLE RIGHT-EDGE ARMOR STRUCTURE
          Two-tone thick filled polygonal blocks with recessed inner cuts
          and crisp mechanical gaps between segments
          ================================================================ */}

      {/* TOP CORNER FLARE WING + HEAVY GUSSET PLATE */}
      <g className="depathon-vnav__gusset-top">
        {/* Horizontal flare wing tab */}
        <polyline
          points="178,16 186,8 205,8"
          fill="none"
          stroke={isLit(0) ? '#76FF9B' : 'url(#dvf3-wing-ridge)'}
          strokeWidth="2"
          strokeLinejoin="miter"
        />
        {/* Outer bold thick corner armor plate */}
        <polygon
          points="184,12 192,12 196,20 202,26 202,58 193,64 184,64"
          fill={isLit(0) ? 'url(#dvf3-plate-outer-lit)' : 'url(#dvf3-plate-outer)'}
          stroke="#081E15"
          strokeWidth="0.7"
          filter={isLit(0) ? 'url(#dvf3-glow)' : undefined}
        />
        {/* Recessed darker metallic inner cutout plate */}
        <polygon
          points="187,16 190.5,16 193.5,22 198.5,27.5 198.5,55 192,59.5 187,59.5"
          fill={isLit(0) ? 'url(#dvf3-plate-inner-lit)' : 'url(#dvf3-plate-inner)'}
          stroke={isLit(0) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="0.75"
          strokeOpacity={isLit(0) ? 0.9 : 0.55}
        />
        {/* Subtle dark bevel step line down the top spine */}
        <line
          x1="184"
          y1="16"
          x2="184"
          y2="64"
          stroke={isLit(0) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="1.2"
          strokeOpacity={isLit(0) ? 0.95 : 0.65}
        />
      </g>

      {/* Mechanical bridge notch between top gusset & row 0/1 rail */}
      <polyline
        points="184,64 191,64 191,72 186,78 186,98"
        fill="none"
        stroke={isLit(0) ? '#76FF9B' : '#4AC98B'}
        strokeWidth="1.5"
        strokeOpacity={isLit(0) ? 0.92 : 0.72}
      />

      {/* ROW 0 LOWER INTERLOCKING STEPPED BLOCK (spans y=76..101) */}
      <g>
        <polygon
          points="185,78 194,82 194,99 185,102"
          fill={isLit(0) ? 'url(#dvf3-plate-outer-lit)' : 'url(#dvf3-plate-outer)'}
          stroke="#081E15"
          strokeWidth="0.6"
        />
        <polygon
          points="187.5,81.5 191.5,83.5 191.5,96.5 187.5,98"
          fill={isLit(0) ? 'url(#dvf3-plate-inner-lit)' : 'url(#dvf3-plate-inner)'}
        />
      </g>

      {/* Subtle intentional gap between Row 0 and Row 1 (y=102..108) */}

      {/* ROW 1 BOLD CENTER TRAPEZOIDAL ARMOR BLOCK (y=109..185) */}
      <g>
        {/* Top connector rail */}
        <polyline
          points="186,109 186,118 192,123"
          fill="none"
          stroke={isLit(1) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="1.5"
          strokeOpacity={isLit(1) ? 0.95 : 0.74}
        />
        {/* Main outer thick beveled plate */}
        <polygon
          points="184,119 193,119 201,127 201,167 193,175 184,175"
          fill={isLit(1) ? 'url(#dvf3-plate-outer-lit)' : 'url(#dvf3-plate-outer)'}
          stroke="#081E15"
          strokeWidth="0.7"
          filter={isLit(1) ? 'url(#dvf3-glow)' : undefined}
        />
        {/* Recessed darker metallic inner cutout plate */}
        <polygon
          points="187.5,123 191.5,123 197.5,129 197.5,165 191.5,171 187.5,171"
          fill={isLit(1) ? 'url(#dvf3-plate-inner-lit)' : 'url(#dvf3-plate-inner)'}
          stroke={isLit(1) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="0.75"
          strokeOpacity={isLit(1) ? 0.9 : 0.55}
        />
        {/* Bottom connector rail */}
        <polyline
          points="192,171 186,176 186,185"
          fill="none"
          stroke={isLit(1) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="1.5"
          strokeOpacity={isLit(1) ? 0.95 : 0.74}
        />
      </g>

      {/* Subtle intentional gap between Row 1 and Row 2 (y=186..192) */}

      {/* ROW 2 UPPER INTERLOCKING STEPPED BLOCK (spans y=192..216) */}
      <g>
        <polygon
          points="185,192 194,195 194,212 185,216"
          fill={isLit(2) ? 'url(#dvf3-plate-outer-lit)' : 'url(#dvf3-plate-outer)'}
          stroke="#081E15"
          strokeWidth="0.6"
        />
        <polygon
          points="187.5,196 191.5,197.5 191.5,210.5 187.5,212.5"
          fill={isLit(2) ? 'url(#dvf3-plate-inner-lit)' : 'url(#dvf3-plate-inner)'}
        />
      </g>

      {/* Mechanical bridge notch between row 2 block & bottom gusset */}
      <polyline
        points="186,196 186,216 191,222 191,230 184,230"
        fill="none"
        stroke={isLit(2) ? '#76FF9B' : '#4AC98B'}
        strokeWidth="1.5"
        strokeOpacity={isLit(2) ? 0.92 : 0.72}
      />

      {/* BOTTOM CORNER FLARE WING + HEAVY GUSSET PLATE */}
      <g className="depathon-vnav__gusset-bottom">
        {/* Outer bold thick corner armor plate */}
        <polygon
          points="184,230 193,230 202,236 202,268 196,274 192,282 184,282"
          fill={isLit(2) ? 'url(#dvf3-plate-outer-lit)' : 'url(#dvf3-plate-outer)'}
          stroke="#081E15"
          strokeWidth="0.7"
          filter={isLit(2) ? 'url(#dvf3-glow)' : undefined}
        />
        {/* Recessed darker metallic inner cutout plate */}
        <polygon
          points="187,234.5 192,234.5 198.5,239 198.5,266.5 193.5,272 190.5,278 187,278"
          fill={isLit(2) ? 'url(#dvf3-plate-inner-lit)' : 'url(#dvf3-plate-inner)'}
          stroke={isLit(2) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="0.75"
          strokeOpacity={isLit(2) ? 0.9 : 0.55}
        />
        {/* Horizontal flare wing tab */}
        <polyline
          points="178,278 186,286 205,286"
          fill="none"
          stroke={isLit(2) ? '#76FF9B' : 'url(#dvf3-wing-ridge)'}
          strokeWidth="2"
          strokeLinejoin="miter"
        />
        {/* Subtle inner bevel down bottom spine */}
        <line
          x1="184"
          y1="230"
          x2="184"
          y2="278"
          stroke={isLit(2) ? '#76FF9B' : '#4AC98B'}
          strokeWidth="1.2"
          strokeOpacity={isLit(2) ? 0.95 : 0.65}
        />
      </g>

      {/* Top/Bottom crisp angled corner accent bars */}
      <line x1="18" y1="16" x2="54" y2="16" stroke="#4AC98B" strokeOpacity="0.62" strokeWidth="1.4" />
      <line x1="18" y1="278" x2="54" y2="278" stroke="#4AC98B" strokeOpacity="0.62" strokeWidth="1.4" />

      {/* Highlighted row inner edge rail + restrained energy pulse */}
      {SECTIONS.map((sec) =>
        isLit(sec.index) ? (
          <g key={`pulse-${sec.index}`}>
            <line
              x1="183.5"
              y1={sec.yStart + 4}
              x2="183.5"
              y2={sec.yEnd - 4}
              stroke="#76FF9B"
              strokeWidth="1.6"
              strokeOpacity="0.92"
            />
            <line
              x1="183.5"
              y1={sec.yStart + 6}
              x2="183.5"
              y2={sec.yEnd - 6}
              stroke="#76FF9B"
              strokeWidth="2.2"
              strokeLinecap="square"
              className="depathon-vnav__energy-pulse"
            />
          </g>
        ) : null
      )}
    </svg>
  );
}
