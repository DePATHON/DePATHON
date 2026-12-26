import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MEANINGFUL_TIME_DELTA = 0.015;

export interface VideoScrubController {
  setProgress: (progress: number) => void;
  dispose: () => void;
}

/**
 * Creates a requestAnimationFrame-synchronized, seek-guarded controller
 * for scrubbing an HTML5 video frame by frame without autoplay.
 */
export function createVideoScrubController(
  videoEl: HTMLVideoElement | null,
  hasVideoAsset: boolean,
  prefersReducedMotion: boolean,
): VideoScrubController {
  let rafId: number | null = null;
  let pendingProgress = 0;
  let needsSeek = false;
  let isDestroyed = false;

  const applyVideoTime = () => {
    rafId = null;
    if (isDestroyed || !videoEl || !hasVideoAsset) return;
    if (videoEl.readyState < 1 || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) {
      return;
    }

    if (!videoEl.paused) {
      videoEl.pause();
    }

    const clamped = Math.max(0, Math.min(1, pendingProgress));
    const targetTime = clamped * videoEl.duration;

    if (Math.abs(videoEl.currentTime - targetTime) <= MEANINGFUL_TIME_DELTA) {
      needsSeek = false;
      return;
    }

    if (videoEl.seeking) {
      needsSeek = true;
      return;
    }

    needsSeek = false;
    videoEl.currentTime = targetTime;
  };

  const handleSeeked = () => {
    if (isDestroyed || !needsSeek) return;
    if (rafId === null) {
      rafId = window.requestAnimationFrame(applyVideoTime);
    }
  };

  if (videoEl) {
    videoEl.pause();
    videoEl.addEventListener('seeked', handleSeeked);
  }

  const setProgress = (progress: number) => {
    pendingProgress = Math.max(0, Math.min(1, progress));
    if (prefersReducedMotion || !hasVideoAsset || !videoEl) return;
    if (rafId === null) {
      rafId = window.requestAnimationFrame(applyVideoTime);
    }
  };

  const dispose = () => {
    isDestroyed = true;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (videoEl) {
      videoEl.removeEventListener('seeked', handleSeeked);
    }
  };

  return { setProgress, dispose };
}

export interface VideoScrubConfig {
  triggerEl: HTMLElement;
  videoEl: HTMLVideoElement | null;
  progressBarEl?: HTMLElement | null;
  scrollDistance?: string;
  prefersReducedMotion: boolean;
  hasVideoAsset: boolean;
  onProgressUpdate?: (progress: number) => void;
}

/**
 * Standalone pinned ScrollTrigger wrapper for additional scroll-scrubbed sequences.
 */
export function createVideoScrubAnimation({
  triggerEl,
  videoEl,
  progressBarEl,
  scrollDistance = '+=240%',
  prefersReducedMotion,
  hasVideoAsset,
  onProgressUpdate,
}: VideoScrubConfig): () => void {
  const controller = createVideoScrubController(videoEl, hasVideoAsset, prefersReducedMotion);

  const ctx = gsap.context(() => {
    ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: scrollDistance,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onEnter: () => {
        if (videoEl && !videoEl.paused) {
          videoEl.pause();
        }
      },
      onUpdate: (self) => {
        if (progressBarEl) {
          progressBarEl.style.transform = `scaleX(${Math.max(0, Math.min(1, self.progress))})`;
        }
        onProgressUpdate?.(self.progress);
        controller.setProgress(self.progress);
      },
    });
  }, triggerEl);

  const handleResize = () => {
    ScrollTrigger.refresh();
  };

  window.addEventListener('resize', handleResize, { passive: true });

  return () => {
    controller.dispose();
    window.removeEventListener('resize', handleResize);
    ctx.revert();
  };
}
