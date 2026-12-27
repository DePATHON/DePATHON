import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, SkipForward } from 'lucide-react';
import './CinematicIntro.css';

const INTRO_SESSION_KEY = 'depathon_cinematic_intro_seen';
const VIDEO_FADE_LEAD_SECONDS = 0.55;
const OVERLAY_FADE_DURATION_MS = 650;
const VIDEO_FADE_WAIT_MS = 320;
const LOAD_TIMEOUT_MS = 6500;
const ERROR_POSTER_HOLD_MS = 600;

export interface CinematicIntroSources {
  webm1080?: string;
  mp41080: string;
  mp4720?: string;
  poster?: string;
}

const DEFAULT_SOURCES: CinematicIntroSources = {
  webm1080: '/videos/depathon-intro-1080p.webm',
  mp41080: '/videos/depathon-intro-1080p.mp4',
  poster: '/videos/depathon-intro-poster.jpg',
};

interface CinematicIntroProps {
  sources?: CinematicIntroSources;
  onComplete?: () => void;
}

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function CinematicIntro({
  sources = DEFAULT_SOURCES,
  onComplete,
}: CinematicIntroProps) {
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (prefersReducedMotion()) {
      markIntroSeen();
      return false;
    }
    return !hasSeenIntro();
  });

  const [videoFading, setVideoFading] = useState(false);
  const [overlayExiting, setOverlayExiting] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasExitedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const beginExit = useCallback(
    (fadeVideoFirst: boolean) => {
      if (hasExitedRef.current) return;
      hasExitedRef.current = true;
      markIntroSeen();

      if (fadeVideoFirst) {
        setVideoFading(true);
        const overlayTimer = window.setTimeout(() => {
          setOverlayExiting(true);
        }, VIDEO_FADE_WAIT_MS);
        const unmountTimer = window.setTimeout(() => {
          setShouldRender(false);
          onComplete?.();
        }, VIDEO_FADE_WAIT_MS + OVERLAY_FADE_DURATION_MS);
        timersRef.current.push(overlayTimer, unmountTimer);
      } else {
        setOverlayExiting(true);
        const unmountTimer = window.setTimeout(() => {
          setShouldRender(false);
          onComplete?.();
        }, OVERLAY_FADE_DURATION_MS);
        timersRef.current.push(unmountTimer);
      }
    },
    [onComplete],
  );

  // Track viewport width for responsive 720p vs 1080p MP4 source order
  useEffect(() => {
    if (!shouldRender) return;
    const handleResize = () => {
      setIsNarrowViewport(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [shouldRender]);

  // Lock background scroll while overlay is active
  useEffect(() => {
    if (!shouldRender) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [shouldRender]);

  // Cleanup pending timers on unmount
  useEffect(() => clearAllTimers, [clearAllTimers]);

  // Attempt native muted autoplay and guard against stalled loading
  useEffect(() => {
    if (!shouldRender) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const attemptPlay = async () => {
      try {
        await video.play();
        setAutoplayBlocked(false);
      } catch {
        setAutoplayBlocked(true);
      }
    };

    void attemptPlay();

    const stallTimer = window.setTimeout(() => {
      if (video.readyState === 0 && !hasExitedRef.current) {
        setLoadFailed(true);
        const exitTimer = window.setTimeout(() => {
          beginExit(false);
        }, ERROR_POSTER_HOLD_MS);
        timersRef.current.push(exitTimer);
      }
    }, LOAD_TIMEOUT_MS);
    timersRef.current.push(stallTimer);
  }, [shouldRender, beginExit]);

  // Allow Escape key to skip intro
  useEffect(() => {
    if (!shouldRender) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        beginExit(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shouldRender, beginExit]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || hasExitedRef.current) return;
    if (
      Number.isFinite(video.duration) &&
      video.duration > 1 &&
      video.currentTime >= video.duration - VIDEO_FADE_LEAD_SECONDS
    ) {
      setVideoFading(true);
    }
  };

  const handleEnded = () => {
    beginExit(true);
  };

  const handleSourceError = () => {
    if (hasExitedRef.current) return;
    setLoadFailed(true);
    const exitTimer = window.setTimeout(() => {
      beginExit(false);
    }, ERROR_POSTER_HOLD_MS);
    timersRef.current.push(exitTimer);
  };

  const handleManualEnter = () => {
    const video = videoRef.current;
    if (!video) {
      beginExit(false);
      return;
    }
    video.muted = true;
    void video
      .play()
      .then(() => {
        setAutoplayBlocked(false);
      })
      .catch(() => {
        beginExit(false);
      });
  };

  if (!shouldRender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DEPATHON Cinematic Intro"
      className={`cinematic-intro-overlay ${
        overlayExiting ? 'cinematic-intro-overlay--exiting' : ''
      }`}
    >
      {!loadFailed ? (
        <video
          ref={videoRef}
          className={`cinematic-intro-video ${
            videoFading ? 'cinematic-intro-video--fading' : ''
          }`}
          autoPlay
          muted
          playsInline
          preload="auto"
          poster={sources.poster}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        >
          {sources.webm1080 && (
            <source src={sources.webm1080} type="video/webm" />
          )}
          {isNarrowViewport && sources.mp4720 ? (
            <>
              <source src={sources.mp4720} type="video/mp4" />
              <source
                src={sources.mp41080}
                type="video/mp4"
                onError={handleSourceError}
              />
            </>
          ) : sources.mp4720 ? (
            <>
              <source src={sources.mp41080} type="video/mp4" />
              <source
                src={sources.mp4720}
                type="video/mp4"
                onError={handleSourceError}
              />
            </>
          ) : (
            <source
              src={sources.mp41080}
              type="video/mp4"
              onError={handleSourceError}
            />
          )}
        </video>
      ) : (
        sources.poster && (
          <img
            src={sources.poster}
            alt="DEPATHON"
            className="cinematic-intro-poster"
          />
        )
      )}

      <div aria-hidden="true" className="cinematic-intro-vignette" />

      {autoplayBlocked && !loadFailed && (
        <div className="cinematic-intro-autoplay-fallback">
          <button
            type="button"
            onClick={handleManualEnter}
            className="cinematic-intro-enter-btn"
          >
            <Play className="h-4 w-4 text-[#B99A55]" aria-hidden="true" />
            <span>Enter DEPATHON</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => beginExit(true)}
        aria-label="Skip intro"
        className="cinematic-intro-skip"
      >
        <span>Skip Intro</span>
        <SkipForward className="h-3.5 w-3.5 text-[#B99A55]" aria-hidden="true" />
      </button>
    </div>
  );
}
