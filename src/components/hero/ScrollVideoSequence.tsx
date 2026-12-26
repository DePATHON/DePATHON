import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVideoScrubAnimation } from '../../animations/videoScrubbing';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import { useVideoMetadata } from '../../hooks/useVideoMetadata';

export interface ScrollVideoSequenceHandle {
  video: HTMLVideoElement | null;
  progressBar: HTMLDivElement | null;
  setProgressText: (progress: number) => void;
  hasMetadata: boolean;
  hasError: boolean;
}

interface ScrollVideoSequenceProps {
  id?: string;
  src: string;
  sequenceLabel?: string;
  scrollDistance?: string;
  ariaLabel?: string;
  standalone?: boolean;
  videoScale?: number;
  onMetadataChange?: (ready: boolean, hasError: boolean) => void;
}

/**
 * Reusable scroll-controlled, frame-by-frame video scrubbing sequence.
 * Does not autoplay; playback is driven strictly by scroll position.
 * Can run standalone (self-pinned) or coordinated inside a parent cloud-dissolve stage.
 */
export const ScrollVideoSequence = forwardRef<
  ScrollVideoSequenceHandle,
  ScrollVideoSequenceProps
>(function ScrollVideoSequence(
  {
    id = 'sequence-02',
    src,
    sequenceLabel = 'Sequence 02',
    scrollDistance = '+=240%',
    ariaLabel = 'Scroll-controlled cinematic sequence',
    standalone = true,
    videoScale = 1,
    onMetadataChange,
  },
  ref,
) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);

  const prefersReducedMotion = usePrefersReducedMotion();
  const { isMetadataLoaded, hasError } = useVideoMetadata(videoRef, src);

  useImperativeHandle(
    ref,
    () => ({
      video: videoRef.current,
      progressBar: progressBarRef.current,
      setProgressText: (progress: number) => {
        if (progressTextRef.current) {
          progressTextRef.current.textContent = `${Math.round(progress * 100)}%`;
        }
      },
      hasMetadata: isMetadataLoaded,
      hasError,
    }),
    [isMetadataLoaded, hasError],
  );

  useEffect(() => {
    if (isMetadataLoaded && videoRef.current) {
      videoRef.current.pause();
      if (videoRef.current.currentTime !== 0) {
        videoRef.current.currentTime = 0;
      }
      ScrollTrigger.refresh();
    } else if (hasError) {
      ScrollTrigger.refresh();
    }
    onMetadataChange?.(isMetadataLoaded, hasError);
  }, [isMetadataLoaded, hasError, onMetadataChange]);

  useEffect(() => {
    if (!standalone) return;
    const triggerEl = sectionRef.current;
    if (!triggerEl) return;

    const cleanup = createVideoScrubAnimation({
      triggerEl,
      videoEl: videoRef.current,
      progressBarEl: progressBarRef.current,
      scrollDistance,
      prefersReducedMotion,
      hasVideoAsset: isMetadataLoaded && !hasError,
      onProgressUpdate: (progress) => {
        if (progressTextRef.current) {
          progressTextRef.current.textContent = `${Math.round(progress * 100)}%`;
        }
      },
    });

    return cleanup;
  }, [standalone, isMetadataLoaded, hasError, prefersReducedMotion, scrollDistance]);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-label={ariaLabel}
      className="relative h-dvh w-full overflow-hidden bg-[#050505]"
    >
      {/* Scrubbed Video Element — never autoplays */}
      {!hasError && (
        <video
          ref={videoRef}
          src={src}
          muted
          playsInline
          preload="auto"
          aria-label={ariaLabel}
          style={videoScale !== 1 ? { transform: `scale(${videoScale})` } : undefined}
          className="cinematic-video-layer"
        />
      )}

      {/* Clean architectural placeholder when sequence-02.mp4 is not yet supplied */}
      {hasError && (
        <div
          role="region"
          aria-label={`${sequenceLabel} placeholder`}
          className="cinematic-atmosphere-fallback flex h-full w-full flex-col items-center justify-center px-6 text-center"
        >
          <div className="max-w-lg border border-[#B99A55]/20 bg-[#050505]/75 px-6 py-5 backdrop-blur-sm">
            <p className="font-mono-tech text-[11px] tracking-[0.28em] text-[#B99A55] uppercase">
              {sequenceLabel} — Scrub Engine Ready
            </p>
            <p className="mt-2 font-mono-tech text-xs text-[#A7A7A7]">
              Awaiting video asset at <code className="text-[#F5F5F5]">public{src}</code>
            </p>
            <p className="mt-3 font-mono-tech text-[11px] tracking-[0.2em] text-[#A7A7A7]/80 uppercase">
              Scroll Scrub Progress:{' '}
              <span ref={progressTextRef} className="text-[#F5F5F5]">
                0%
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Subtle atmospheric vignette */}
      <div
        aria-hidden="true"
        className="cinematic-vignette pointer-events-none absolute inset-0 z-10"
      />

      {/* Minimal bottom hairline progress indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[#173B24]/40"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-[#B99A55]/85 transition-none"
        />
      </div>
    </section>
  );
});
