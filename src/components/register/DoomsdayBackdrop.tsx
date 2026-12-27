import React from 'react';

/**
 * Atmospheric Doomsday backdrop with Cloak Green fog, subtle emerald glow,
 * bronze torchlight accents, and restrained drifting particles.
 */
export const DoomsdayBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050606]"
    >
      {/* Primary cloak-green & emerald atmospheric radial gradients */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 75% 55% at 50% 10%, rgba(21, 36, 22, 0.72) 0%, rgba(5, 6, 6, 0) 68%),
            radial-gradient(circle at 18% 78%, rgba(29, 118, 28, 0.14) 0%, transparent 45%),
            radial-gradient(circle at 84% 72%, rgba(120, 70, 27, 0.14) 0%, transparent 44%),
            radial-gradient(circle at 50% 50%, rgba(7, 200, 148, 0.04) 0%, transparent 60%)
          `,
        }}
      />

      {/* Subtle architectural grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #585855 1px, transparent 1px),
            linear-gradient(to bottom, #585855 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
          maskImage:
            'radial-gradient(ellipse 80% 70% at 50% 35%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 35%, black 20%, transparent 100%)',
        }}
      />

      {/* Subtle floating emerald & torchlight embers */}
      <div className="absolute left-[12%] top-[22%] h-1 w-1 animate-pulse rounded-full bg-[#04FC9D]/45 shadow-[0_0_10px_#04FC9D]" />
      <div className="absolute left-[82%] top-[18%] h-1.5 w-1.5 animate-pulse rounded-full bg-[#B07D37]/40 shadow-[0_0_12px_#B07D37] [animation-delay:1.2s]" />
      <div className="absolute left-[26%] top-[68%] h-1 w-1 animate-pulse rounded-full bg-[#07C894]/40 shadow-[0_0_10px_#07C894] [animation-delay:0.7s]" />
      <div className="absolute left-[74%] top-[64%] h-1 w-1 animate-pulse rounded-full bg-[#04FC9D]/35 shadow-[0_0_8px_#04FC9D] [animation-delay:1.9s]" />

      {/* Bottom vignette */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050606] to-transparent" />
    </div>
  );
};
