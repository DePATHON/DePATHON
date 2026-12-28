import { useCallback, useEffect, useRef, useState } from 'react';
import { SkipForward } from 'lucide-react';
import './CinematicIntro.css';

const INTRO_SESSION_KEY = 'depathon_cinematic_intro_seen';
const INTRO_HOLD_MS = 2300;
const OVERLAY_FADE_MS = 550;

interface CinematicIntroProps {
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

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (prefersReducedMotion()) {
      markIntroSeen();
      return false;
    }
    return !hasSeenIntro();
  });

  const [isExiting, setIsExiting] = useState(false);
  const hasExitedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const beginExit = useCallback(() => {
    if (hasExitedRef.current) return;
    hasExitedRef.current = true;
    markIntroSeen();
    clearAllTimers();
    setIsExiting(true);

    const unmountTimer = window.setTimeout(() => {
      setShouldRender(false);
      onComplete?.();
    }, OVERLAY_FADE_MS);

    timersRef.current.push(unmountTimer);
  }, [clearAllTimers, onComplete]);

  // Lock background scroll while overlay is active
  useEffect(() => {
    if (!shouldRender) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [shouldRender]);

  // Schedule automatic fade-out after choreographed reveal (~2.85s total)
  useEffect(() => {
    if (!shouldRender) return;
    const holdTimer = window.setTimeout(() => {
      beginExit();
    }, INTRO_HOLD_MS);
    timersRef.current.push(holdTimer);
    return clearAllTimers;
  }, [shouldRender, beginExit, clearAllTimers]);

  // Allow Escape key to skip intro anytime
  useEffect(() => {
    if (!shouldRender) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        beginExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shouldRender, beginExit]);

  if (!shouldRender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DEPATHON Intro"
      className={`depathon-intro-overlay ${
        isExiting ? 'depathon-intro-overlay--exiting' : ''
      }`}
    >
      {/* Atmospheric Doomsday radial lighting & faint metallic grid */}
      <div aria-hidden="true" className="depathon-intro-atmosphere" />
      <div aria-hidden="true" className="depathon-intro-grid" />

      {/* Geometric Doomsday perimeter frame with Dark Bronze / Torchlight Gold corners */}
      <div aria-hidden="true" className="depathon-intro-frame">
        <span className="depathon-intro-corner depathon-intro-corner--tl" />
        <span className="depathon-intro-corner depathon-intro-corner--tr" />
        <span className="depathon-intro-corner depathon-intro-corner--bl" />
        <span className="depathon-intro-corner depathon-intro-corner--br" />
      </div>

      {/* Concentric SVG portal reticle */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        fill="none"
        className="depathon-intro-reticle"
      >
        <circle
          cx="200"
          cy="200"
          r="176"
          stroke="rgba(7, 200, 148, 0.22)"
          strokeWidth="1"
          className="depathon-intro-ring-outer"
        />
        <circle
          cx="200"
          cy="200"
          r="142"
          stroke="rgba(176, 125, 55, 0.2)"
          strokeWidth="1"
          strokeDasharray="6 6"
          className="depathon-intro-ring-inner"
        />
        <line
          x1="24"
          y1="200"
          x2="62"
          y2="200"
          stroke="rgba(7, 200, 148, 0.35)"
          strokeWidth="1"
        />
        <line
          x1="338"
          y1="200"
          x2="376"
          y2="200"
          stroke="rgba(7, 200, 148, 0.35)"
          strokeWidth="1"
        />
      </svg>

      {/* Center Stage Reveal */}
      <div className="depathon-intro-stage">
        <div className="depathon-intro-logo-wrap">
          <img
            src="/images/depathon-logo.png"
            alt="DEPATHON"
            className="depathon-intro-logo"
          />
          <div aria-hidden="true" className="depathon-intro-sheen" />
        </div>

        <p className="depathon-intro-label">
          <span>DEPATHON</span>
          <span className="depathon-intro-label-slash" aria-hidden="true">
            //
          </span>
          <span className="depathon-intro-label-edition">SECOND EDITION</span>
        </p>

        <div aria-hidden="true" className="depathon-intro-progress-track">
          <div className="depathon-intro-progress-fill" />
        </div>
      </div>

      {/* Subtle edge vignette */}
      <div aria-hidden="true" className="depathon-intro-vignette" />

      {/* Accessible Skip Intro button */}
      <button
        type="button"
        onClick={beginExit}
        aria-label="Skip intro"
        className="depathon-intro-skip"
      >
        <span>SKIP INTRO</span>
        <SkipForward className="h-3.5 w-3.5 text-[#07C894]" aria-hidden="true" />
      </button>
    </div>
  );
}
