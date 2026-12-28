import React from 'react';

interface CornerBracketsSvgProps {
  accent?: 'emerald' | 'gold';
}

/**
 * Angular mechanical corner brackets for Doctor Doom fortress cards & panels.
 */
export const CornerBracketsSvg: React.FC<CornerBracketsSvgProps> = ({
  accent = 'emerald',
}) => {
  const stroke = accent === 'gold' ? '#B99A55' : '#07C894';

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      preserveAspectRatio="none"
    >
      {/* Top-left bracket */}
      <path
        d="M 1 14 L 1 1 L 14 1"
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeOpacity="0.85"
      />
      {/* Top-right bracket */}
      <svg x="100%" y="0" width="16" height="16" overflow="visible">
        <path
          d="M -14 1 L -1 1 L -1 14"
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />
      </svg>
      {/* Bottom-left bracket */}
      <svg x="0" y="100%" width="16" height="16" overflow="visible">
        <path
          d="M 1 -14 L 1 -1 L 14 -1"
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />
      </svg>
      {/* Bottom-right bracket */}
      <svg x="100%" y="100%" width="16" height="16" overflow="visible">
        <path
          d="M -14 -1 L -1 -1 L -1 -14"
          fill="none"
          stroke={stroke}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />
      </svg>
    </svg>
  );
};
