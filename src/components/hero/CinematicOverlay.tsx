import { forwardRef } from 'react';

interface CinematicOverlayProps {
  scrollCueRef: React.RefObject<HTMLDivElement | null>;
}

export const CinematicOverlay = forwardRef<HTMLDivElement, CinematicOverlayProps>(
  function CinematicOverlay({ scrollCueRef }, overlayRef) {
    return (
      <>
        {/* Subtle edge vignette — keeps the video sharp and detailed */}
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="cinematic-vignette pointer-events-none absolute inset-0 z-10"
        />

        {/* Minimal scroll cue — does not compete with the throne composition */}
        <div
          ref={scrollCueRef}
          className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-3 sm:bottom-10"
        >
          <span className="font-mono-tech text-[10px] tracking-[0.34em] text-[#A7A7A7]/85 uppercase">
            Scroll to Focus
          </span>
          <div className="relative h-9 w-px overflow-hidden bg-[#A7A7A7]/20" aria-hidden="true">
            <div className="scroll-cue-line h-full w-full bg-gradient-to-b from-transparent via-[#B99A55] to-transparent" />
          </div>
        </div>
      </>
    );
  },
);
