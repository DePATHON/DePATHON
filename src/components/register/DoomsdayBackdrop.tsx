import React from 'react';

/**
 * Cinematic Doomsday backdrop for /register:
 * - Shadow Black (#050606) foundation with Cloak Green (#152416) & Doomsday Green (#1D761C) lighting
 * - Soft blurred portal-inspired arc at the top periphery (kept clear of form fields)
 * - Faint metallic grid texture, subtle ambient particles, and restrained DEPATHON watermark
 * - Respects prefers-reduced-motion via register.css
 */
export const DoomsdayBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050606] select-none"
    >
      {/* Primary Shadow Black + Cloak Green + subtle Bronze atmospheric radial lighting */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 72% 46% at 50% 0%, rgba(21, 36, 22, 0.78) 0%, rgba(5, 6, 6, 0) 72%),
            radial-gradient(circle at 14% 24%, rgba(29, 118, 28, 0.12) 0%, transparent 42%),
            radial-gradient(circle at 86% 20%, rgba(120, 70, 27, 0.11) 0%, transparent 40%),
            radial-gradient(circle at 50% 100%, rgba(21, 36, 22, 0.35) 0%, transparent 55%)
          `,
        }}
      />

      {/* Soft blurred portal-inspired concentric halo above hero */}
      <div
        className="dp-portal-ring absolute -top-44 left-1/2 h-[340px] w-[680px] max-w-[120vw] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(7, 200, 148, 0.14) 0%, rgba(29, 118, 28, 0.12) 38%, rgba(5, 6, 6, 0) 72%)',
        }}
      />

      {/* Subtle portal arc hairline */}
      <div
        className="absolute -top-56 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full border border-[#07C894]/10 sm:h-[520px] sm:w-[520px]"
        style={{
          boxShadow: 'inset 0 0 48px rgba(7, 200, 148, 0.05)',
        }}
      />

      {/* Faint metallic architectural grid texture */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #585855 1px, transparent 1px),
            linear-gradient(to bottom, #585855 1px, transparent 1px)
          `,
          backgroundSize: '56px 56px',
          maskImage:
            'radial-gradient(ellipse 85% 65% at 50% 18%, black 15%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 65% at 50% 18%, black 15%, transparent 95%)',
        }}
      />

      {/* Subtle DEPATHON watermark positioned in upper periphery, away from form inputs */}
      <img
        src="/images/depathon-logo.png"
        alt=""
        className="absolute right-[-4%] top-14 hidden h-28 w-auto opacity-[0.035] grayscale contrast-125 md:block lg:right-[3%] lg:h-36"
      />

      {/* Extremely subtle ambient particles */}
      <span className="dp-ember absolute left-[9%] top-[18%] h-1 w-1 rounded-full bg-[#04FC9D]/45 shadow-[0_0_8px_rgba(4,252,157,0.45)]" />
      <span
        className="dp-ember absolute right-[12%] top-[24%] h-1 w-1 rounded-full bg-[#B07D37]/45 shadow-[0_0_8px_rgba(176,125,55,0.4)]"
        style={{ animationDelay: '1.8s' }}
      />
      <span
        className="dp-ember absolute left-[16%] bottom-[16%] h-1 w-1 rounded-full bg-[#07C894]/35 shadow-[0_0_8px_rgba(7,200,148,0.35)]"
        style={{ animationDelay: '3.1s' }}
      />
      <span
        className="dp-ember absolute right-[18%] bottom-[20%] h-1 w-1 rounded-full bg-[#B07D37]/35 shadow-[0_0_8px_rgba(176,125,55,0.3)]"
        style={{ animationDelay: '4.2s' }}
      />

      {/* Controlled edge & bottom dark vignettes */}
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#050606] via-[#050606]/70 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(5,6,6,0.72)_100%)]" />
    </div>
  );
};
