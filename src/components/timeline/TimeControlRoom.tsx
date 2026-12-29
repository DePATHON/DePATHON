import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Lock, LockOpen, Volume2, VolumeX } from 'lucide-react';
import { DEPATHON_MILESTONES, type DepathonMilestone } from '../../data/depathonTimeline';
import { useMissMinutesVoice } from '../../hooks/useMissMinutesVoice';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import '../../styles/timeControlRoom.css';
import { CloudDissolveCanvas } from '../hero/CloudDissolveCanvas';
import { EventDetailsPage } from '../event/EventDetailsPage';
import { CharacterDialogue } from './CharacterDialogue';
import { MissMinutes, type MissMinutesPoseReaction } from './MissMinutes';
import {
  DEFAULT_MONITOR_HOTSPOT_BOUNDS,
  Monitor,
  type MonitorHotspotBounds,
} from './Monitor';
import { TimelineScreen } from './TimelineScreen';

gsap.registerPlugin(ScrollTrigger);

type TransitionState = 'idle' | 'activating' | 'expanding' | 'timeline-open' | 'closing';

interface MascotSpot {
  id: 'book' | 'table' | 'hourglass';
  leftPct: number;
  bottomPct: number;
}

const MASCOT_SPOTS: readonly MascotSpot[] = [
  { id: 'book', leftPct: 73.5, bottomPct: 21.8 },
  { id: 'table', leftPct: 51.0, bottomPct: 17.8 },
  { id: 'hourglass', leftPct: 44.3, bottomPct: 34.8 },
];

interface SceneBeat {
  text: string;
  audioSrc: string;
  fallbackDurationMs: number;
  poseReaction?: MissMinutesPoseReaction;
}

const AUDIO_BASE = '/audio/miss-minutes';

const INTRO_SEQUENCE: readonly SceneBeat[] = [
  {
    text: 'Well, well, well! Look who just arrived! Welcome to DePATHON!',
    audioSrc: `${AUDIO_BASE}/scene-1a.mp3`,
    fallbackDurationMs: 2800,
    poseReaction: 'wave',
  },
  {
    text: "You're right on time… or perhaps a little late. Time gets confusing around here!",
    audioSrc: `${AUDIO_BASE}/scene-2a.mp3`,
    fallbackDurationMs: 3100,
  },
  {
    text: "See that big screen over there? Go ahead, click on the monitor and I'll show you what's coming up!",
    audioSrc: `${AUDIO_BASE}/scene-3a.mp3`,
    fallbackDurationMs: 2450,
    poseReaction: 'point-monitor',
  },
];

const SCENE_4_DIALOGUE =
  "HEY! What was that for?! Careful with those clicks! I'm working here!";
const SCENE_5_DIALOGUE =
  "AGAIN?! Seriously?! Okay, that's enough! Stop bothering me and check out the timeline!";
const NOT_THIS_TIME_DIALOGUE = 'Not this time, buddy.';
const SCENE_6_DIALOGUE =
  "OHHH! Finally! You found it! Let's see what the future has in store for you! Here we go… LET'S MAKE HISTORY!";

interface DialogueState {
  text: string;
  tone: 'default' | 'alert' | 'excited';
}

export interface TimeControlRoomProps {
  environmentVideoSrc?: string;
  environmentImageSrc?: string;
  hotspotBounds?: MonitorHotspotBounds;
}

export function TimeControlRoom({
  environmentVideoSrc = '/videos/time-control-room.mp4',
  environmentImageSrc = '/images/time-control-room.jpg',
  hotspotBounds = DEFAULT_MONITOR_HOTSPOT_BOUNDS,
}: TimeControlRoomProps = {}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const deskDimRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hotspotRef = useRef<HTMLButtonElement | null>(null);
  const portalRef = useRef<HTMLDivElement | null>(null);
  const sourceRectRef = useRef<DOMRect | null>(null);
  const introTriggeredRef = useRef(false);
  const transitionStateRef = useRef<TransitionState>('idle');
  const stepTimersRef = useRef<number[]>([]);
  const sceneTimerRef = useRef<number | null>(null);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const sceneActiveRef = useRef(false);
  const clickCountRef = useRef(0);

  const prefersReducedMotion = usePrefersReducedMotion();

  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);
  const [dialogueKey, setDialogueKey] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [isMonitorHovered, setIsMonitorHovered] = useState(false);
  const [mascotSpotIndex, setMascotSpotIndex] = useState(0);
  const [isMascotLocked, setIsMascotLocked] = useState(false);
  const [poseReaction, setPoseReaction] = useState<MissMinutesPoseReaction | undefined>('wave');
  const [transitionState, setTransitionState] = useState<TransitionState>('idle');
  const [fallbackTalking, setFallbackTalking] = useState(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(null);
  const [dialogue, setDialogue] = useState<DialogueState | null>({
    text: INTRO_SEQUENCE[0].text,
    tone: 'default',
  });

  const {
    playLine,
    stop: stopVoice,
    unlockAudio,
    isAudioPlaying,
    audioDurationMs,
    mouthAmplitudeRef,
    audioBlocked,
  } = useMissMinutesVoice({
    muted: isMuted,
    prefersReducedMotion,
  });

  const [isEventUnlocked, setIsEventUnlocked] = useState(false);
  const [showUnlockPrompt, setShowUnlockPrompt] = useState(false);
  const eventCloudProgressRef = useRef<number>(0);
  const eventCloudWrapRef = useRef<HTMLDivElement>(null);
  const unlockPromptTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const showDialogue = Boolean(dialogue) && (hasEntered || prefersReducedMotion);
  const activeSpot = MASCOT_SPOTS[mascotSpotIndex] ?? MASCOT_SPOTS[0];
  const showMascotFallback = hasVideoError || !isVideoLoaded;
  const effectiveIsTalking = isAudioPlaying || fallbackTalking;

  const isTimelineVisible =
    transitionState === 'expanding' ||
    transitionState === 'timeline-open' ||
    transitionState === 'closing';

  const selectedMilestoneIndex = selectedMilestoneId
    ? DEPATHON_MILESTONES.findIndex((m) => m.id === selectedMilestoneId)
    : null;

  const clearStepTimers = useCallback(() => {
    stepTimersRef.current.forEach((id) => window.clearTimeout(id));
    stepTimersRef.current = [];
  }, []);

  const clearSceneTimers = useCallback(() => {
    sceneActiveRef.current = false;
    if (sceneTimerRef.current !== null) {
      window.clearTimeout(sceneTimerRef.current);
      sceneTimerRef.current = null;
    }
  }, []);

  const playBeatRef = useRef<(index: number) => void>(() => {});

  const scheduleNextBeat = useCallback(
    (nextIndex: number, delayMs: number) => {
      if (sceneTimerRef.current !== null) {
        window.clearTimeout(sceneTimerRef.current);
      }
      sceneTimerRef.current = window.setTimeout(() => {
        if (!sceneActiveRef.current) return;
        playBeatRef.current(nextIndex);
      }, delayMs);
    },
    [],
  );

  const playBeat = useCallback(
    (index: number) => {
      if (!sceneActiveRef.current || index >= INTRO_SEQUENCE.length) {
        sceneActiveRef.current = false;
        return;
      }

      const beat = INTRO_SEQUENCE[index];

      if (isMutedRef.current) {
        setDialogue({ text: beat.text, tone: 'default' });
        setDialogueKey((k) => k + 1);
        setPoseReaction(beat.poseReaction);
        scheduleNextBeat(index + 1, beat.fallbackDurationMs);
        return;
      }

      // Fallback timer in case MP3 file is missing
      scheduleNextBeat(index + 1, beat.fallbackDurationMs);

      playLine(
        beat.audioSrc,
        () => {
          if (!sceneActiveRef.current) return;
          // Advance cleanly 380ms after the voice line finishes
          scheduleNextBeat(index + 1, 380);
        },
        () => {
          // Cancel fallback timer and start text + pose simultaneously with audio
          if (sceneTimerRef.current !== null) {
            window.clearTimeout(sceneTimerRef.current);
            sceneTimerRef.current = null;
          }
          setDialogue({ text: beat.text, tone: 'default' });
          setDialogueKey((k) => k + 1);
          setPoseReaction(beat.poseReaction);
        },
        () => {
          // Autoplay blocked: pause sequence (do not skip scenes) and show text until first gesture unlocks audio
          if (sceneTimerRef.current !== null) {
            window.clearTimeout(sceneTimerRef.current);
            sceneTimerRef.current = null;
          }
          setDialogue({ text: beat.text, tone: 'default' });
          setPoseReaction(beat.poseReaction);
        },
      );
    },
    [playLine, scheduleNextBeat],
  );

  useEffect(() => {
    playBeatRef.current = playBeat;
  }, [playBeat]);

  const startIntroSequence = useCallback(() => {
    clearSceneTimers();

    if (prefersReducedMotion) {
      const lastBeat = INTRO_SEQUENCE[INTRO_SEQUENCE.length - 1];
      setDialogue({ text: lastBeat.text, tone: 'default' });
      setPoseReaction(lastBeat.poseReaction);
      return;
    }

    sceneActiveRef.current = true;
    playBeat(0);
  }, [clearSceneTimers, playBeat, prefersReducedMotion]);

  const playWorkstationVideo = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl || prefersReducedMotion || hasVideoError) return;
    if (videoEl.paused) {
      void videoEl.play().catch(() => {
        // Ignore autoplay restriction errors
      });
    }
  }, [hasVideoError, prefersReducedMotion]);

  const pauseWorkstationVideo = useCallback(() => {
    const videoEl = videoRef.current;
    if (videoEl && !videoEl.paused) {
      videoEl.pause();
    }
  }, []);

  useEffect(() => {
    transitionStateRef.current = transitionState;
  }, [transitionState]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Global gesture unlock anywhere on the page (hero, scroll keys, touch)
  useEffect(() => {
    const handleGlobalGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', handleGlobalGesture, true);
      window.removeEventListener('keydown', handleGlobalGesture, true);
      window.removeEventListener('touchstart', handleGlobalGesture, true);
    };

    window.addEventListener('pointerdown', handleGlobalGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGlobalGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleGlobalGesture, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleGlobalGesture, true);
      window.removeEventListener('keydown', handleGlobalGesture, true);
      window.removeEventListener('touchstart', handleGlobalGesture, true);
    };
  }, [unlockAudio]);

  // Fallback talking pulse when audio is muted/blocked
  useEffect(() => {
    if (!showDialogue || !dialogue?.text || prefersReducedMotion) {
      return;
    }
    const startId = window.setTimeout(() => setFallbackTalking(true), 0);
    const stopId = window.setTimeout(() => setFallbackTalking(false), 1800);
    return () => {
      window.clearTimeout(startId);
      window.clearTimeout(stopId);
    };
  }, [dialogue?.text, prefersReducedMotion, showDialogue]);

  // Lock body scroll while expanded CRT portal is open
  useEffect(() => {
    if (transitionState === 'idle') {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [transitionState]);

  // Cleanup timers, audio & GSAP tweens on unmount
  useEffect(() => {
    const portalEl = portalRef.current;
    const deskEl = deskDimRef.current;
    return () => {
      clearStepTimers();
      clearSceneTimers();
      stopVoice();
      if (transitionTlRef.current) {
        transitionTlRef.current.kill();
        transitionTlRef.current = null;
      }
      if (unlockPromptTimerRef.current !== null) {
        window.clearTimeout(unlockPromptTimerRef.current);
        unlockPromptTimerRef.current = null;
      }
      if (portalEl) gsap.killTweensOf(portalEl);
      if (deskEl) gsap.killTweensOf(deskEl);
    };
  }, [clearSceneTimers, clearStepTimers, stopVoice]);

  // ScrollTrigger: entrance reveal + start talk at end of workstation + stop talk on scroll up
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top 10%',
        end: 'bottom 50%',
        onEnter: () => {
          setHasEntered(true);
          if (!introTriggeredRef.current) {
            introTriggeredRef.current = true;
            startIntroSequence();
          }
          if (transitionStateRef.current === 'idle') {
            playWorkstationVideo();
          }
        },
        onEnterBack: () => {
          setHasEntered(true);
          if (!introTriggeredRef.current) {
            introTriggeredRef.current = true;
            startIntroSequence();
          }
          if (transitionStateRef.current === 'idle') {
            playWorkstationVideo();
          }
        },
        onLeave: () => {
          pauseWorkstationVideo();
          clearSceneTimers();
          stopVoice();
          setFallbackTalking(false);
          setDialogue(null);
        },
        onLeaveBack: () => {
          pauseWorkstationVideo();
          clearSceneTimers();
          stopVoice();
          setFallbackTalking(false);
          setDialogue(null);
        },
      });

      if (!prefersReducedMotion && stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 78%',
              once: true,
            },
          },
        );
      }
    }, sectionEl);

    return () => {
      ctx.revert();
    };
  }, [
    clearSceneTimers,
    pauseWorkstationVideo,
    playWorkstationVideo,
    prefersReducedMotion,
    startIntroSequence,
    stopVoice,
  ]);

  // Step C: Expand portal from exact monitor hotspot rect -> full viewport
  // Do NOT use ctx.revert() on cleanup here, or transitioning 'expanding' -> 'timeline-open' would revert portalEl!
  useLayoutEffect(() => {
    const portalEl = portalRef.current;
    const deskEl = deskDimRef.current;
    if (transitionState !== 'expanding' || !portalEl) return;

    transitionTlRef.current?.kill();

    const rect = sourceRectRef.current;
    if (prefersReducedMotion || !rect) {
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTlRef.current = null;
          setTransitionState('timeline-open');
        },
      });
      tl.fromTo(
        portalEl,
        { left: 0, top: 0, width: '100vw', height: '100dvh', borderRadius: 0, opacity: 0 },
        { opacity: 1, duration: 0.2, ease: 'power2.out' },
      );
      transitionTlRef.current = tl;
      return;
    }

    gsap.set(portalEl, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: 10,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        transitionTlRef.current = null;
        setTransitionState('timeline-open');
      },
    });

    tl.to(
      portalEl,
      {
        left: 0,
        top: 0,
        width: '100vw',
        height: '100dvh',
        borderRadius: 0,
        duration: 0.85,
        ease: 'power3.inOut',
      },
      0,
    );

    if (deskEl) {
      tl.to(
        deskEl,
        {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        0,
      );
    }

    transitionTlRef.current = tl;
  }, [prefersReducedMotion, transitionState]);

  // Reverse back transition: full viewport -> monitor hotspot rect + resume video
  useLayoutEffect(() => {
    const portalEl = portalRef.current;
    const deskEl = deskDimRef.current;
    if (transitionState !== 'closing' || !portalEl) return;

    transitionTlRef.current?.kill();

    const targetRect = hotspotRef.current?.getBoundingClientRect() ?? sourceRectRef.current;

    if (prefersReducedMotion || !targetRect) {
      if (deskEl) {
        gsap.set(deskEl, { opacity: 1 });
      }
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTlRef.current = null;
          setTransitionState('idle');
          setPoseReaction('point-monitor');
          setDialogue(null);
        },
      });
      tl.to(portalEl, { opacity: 0, duration: 0.2, ease: 'power2.in' });
      transitionTlRef.current = tl;
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        transitionTlRef.current = null;
        setTransitionState('idle');
        setPoseReaction('point-monitor');
        setDialogue(null);
        playWorkstationVideo();
      },
    });

    tl.to(
      portalEl,
      {
        left: targetRect.left,
        top: targetRect.top,
        width: targetRect.width,
        height: targetRect.height,
        borderRadius: 10,
        opacity: 0.15,
        duration: 0.68,
        ease: 'power3.inOut',
      },
      0,
    );

    if (deskEl) {
      tl.to(
        deskEl,
        {
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
        },
        0.12,
      );
    }

    transitionTlRef.current = tl;
  }, [playWorkstationVideo, prefersReducedMotion, transitionState]);

  // Scene 6: Monitor click cancels intro sequence, triggers excited reaction & CRT expansion
  const handleActivateMonitor = useCallback(() => {
    if (transitionState !== 'idle') return;

    unlockAudio();
    clearStepTimers();
    clearSceneTimers();
    setIsMonitorHovered(false);
    setPoseReaction('excited');
    setDialogue({ text: SCENE_6_DIALOGUE, tone: 'excited' });
    playLine(`${AUDIO_BASE}/scene-6.mp3`);
    sourceRectRef.current = hotspotRef.current?.getBoundingClientRect() ?? null;
    pauseWorkstationVideo();

    if (prefersReducedMotion) {
      setTransitionState('expanding');
      return;
    }

    // Step A (0-0.4s): Illuminate monitor hotspot while Miss Minutes celebrates
    setTransitionState('activating');

    // Step B (0.4-0.9s): Dim workstation gently
    const stepBTimer = window.setTimeout(() => {
      if (deskDimRef.current) {
        gsap.to(deskDimRef.current, {
          opacity: 0.48,
          duration: 0.45,
          ease: 'power2.out',
        });
      }
    }, 400);

    // Step C (0.9s+): Expand portal to full viewport
    const stepCTimer = window.setTimeout(() => {
      setTransitionState('expanding');
    }, 900);

    stepTimersRef.current = [stepBTimer, stepCTimer];
  }, [
    clearSceneTimers,
    clearStepTimers,
    pauseWorkstationVideo,
    playLine,
    prefersReducedMotion,
    transitionState,
    unlockAudio,
  ]);

  const handleCloseTimeline = useCallback(() => {
    if (transitionState !== 'timeline-open') return;
    setMascotSpotIndex(0);
    setSelectedMilestoneId(null);
    setTransitionState('closing');
  }, [transitionState]);

  const handleClearSelection = useCallback(() => {
    setSelectedMilestoneId(null);
  }, []);

  // Clicking Miss Minutes: Click 1 (table), Click 2 (hourglass), Click 3 (back to book & lock), Click 4+ (stay locked on book)
  const handleDodge = useCallback(
    (_fallbackMessage: string) => {
      unlockAudio();
      clearSceneTimers();
      clickCountRef.current += 1;
      const count = clickCountRef.current;

      if (count === 1) {
        setPoseReaction('point-visitor');
        setDialogue({ text: SCENE_4_DIALOGUE, tone: 'alert' });
        playLine(`${AUDIO_BASE}/scene-4.mp3`);
        return;
      }

      if (count === 2) {
        setPoseReaction('point-monitor');
        setDialogue({ text: SCENE_5_DIALOGUE, tone: 'alert' });
        playLine(`${AUDIO_BASE}/scene-5.mp3`);
        return;
      }

      if (count === 3) {
        setIsMascotLocked(true);
      }

      setPoseReaction('point-visitor');
      setDialogue({ text: NOT_THIS_TIME_DIALOGUE, tone: 'alert' });
      playLine(`${AUDIO_BASE}/not-this-time.mp3`);
    },
    [clearSceneTimers, playLine, unlockAudio],
  );

  const handleRelocateMascot = useCallback(() => {
    setMascotSpotIndex((prev) => (prev + 1) % MASCOT_SPOTS.length);
  }, []);

  const handleSelectMilestone = useCallback((milestone: DepathonMilestone) => {
    setSelectedMilestoneId(milestone.id);
  }, []);

  const handleToggleSound = useCallback(() => {
    unlockAudio();
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (nextMuted) {
        stopVoice();
      }
      return nextMuted;
    });
  }, [stopVoice, unlockAudio]);

  const triggerUnlockPrompt = useCallback(() => {
    setShowUnlockPrompt(true);
    if (unlockPromptTimerRef.current !== null) {
      window.clearTimeout(unlockPromptTimerRef.current);
    }
    unlockPromptTimerRef.current = window.setTimeout(() => {
      setShowUnlockPrompt(false);
      unlockPromptTimerRef.current = null;
    }, 3600);
  }, []);

  // Gate downward scrolling past the Temporal Workstation while locked
  useEffect(() => {
    if (isEventUnlocked || transitionState !== 'idle') return;

    const isAtWorkstationBottom = () => {
      const sectionEl = sectionRef.current;
      if (!sectionEl) return false;
      const rect = sectionEl.getBoundingClientRect();
      return rect.top <= 24 && rect.bottom <= window.innerHeight + 24;
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 0 && isAtWorkstationBottom()) {
        if (e.cancelable) e.preventDefault();
        triggerUnlockPrompt();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const startY = touchStartYRef.current;
      const currentY = e.touches[0]?.clientY;
      if (startY !== null && currentY !== undefined && startY - currentY > 8 && isAtWorkstationBottom()) {
        if (e.cancelable) e.preventDefault();
        triggerUnlockPrompt();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') &&
        isAtWorkstationBottom()
      ) {
        e.preventDefault();
        triggerUnlockPrompt();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEventUnlocked, transitionState, triggerUnlockPrompt]);

  // Scroll-driven Orange -> Light Blue WebGL cloud dissolve between Workstation & Event Details
  useEffect(() => {
    if (!isEventUnlocked || prefersReducedMotion) return;

    const triggerEl = document.getElementById('event-details');
    if (!triggerEl) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          eventCloudProgressRef.current = self.progress;
          const wrap = eventCloudWrapRef.current;
          if (wrap) {
            wrap.style.opacity = self.progress > 0.01 && self.progress < 0.99 ? '1' : '0';
          }
        },
        onLeave: () => {
          eventCloudProgressRef.current = 1;
          if (eventCloudWrapRef.current) eventCloudWrapRef.current.style.opacity = '0';
        },
        onLeaveBack: () => {
          eventCloudProgressRef.current = 0;
          if (eventCloudWrapRef.current) eventCloudWrapRef.current.style.opacity = '0';
        },
      });
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [isEventUnlocked, prefersReducedMotion]);

  const handleToggleEventLock = useCallback(() => {
    unlockAudio();
    setIsEventUnlocked((prev) => {
      const next = !prev;
      if (next) {
        setShowUnlockPrompt(false);
        if (unlockPromptTimerRef.current !== null) {
          window.clearTimeout(unlockPromptTimerRef.current);
          unlockPromptTimerRef.current = null;
        }
        window.setTimeout(() => {
          ScrollTrigger.refresh();
        }, 80);
      }
      return next;
    });
  }, [unlockAudio]);

  const effectivePoseReaction: MissMinutesPoseReaction | undefined =
    transitionState === 'activating'
      ? 'excited'
      : isMonitorHovered
        ? 'point-monitor'
        : poseReaction;

  return (
    <>
    <section
      id="depathon-timeline"
      ref={sectionRef}
      onPointerDown={unlockAudio}
      onKeyDown={unlockAudio}
      aria-label="DePATHON Time Control Room"
      className="tcr-room relative w-full scroll-mt-20 overflow-hidden bg-[#050505] md:h-dvh"
    >
      <div
        ref={deskDimRef}
        className={`relative h-full w-full ${
          transitionState === 'timeline-open' ? 'pointer-events-none opacity-0' : ''
        }`}
      >
        {/* Clean, subtle header overlay below fixed Navbar */}
        <header className="pointer-events-none relative z-20 flex flex-col items-center px-4 pt-16 pb-2 text-center md:absolute md:inset-x-0 md:top-20 md:p-0 sm:md:top-24">
          <span className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.28em] text-[#B99A55] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            DePATHON // TIME CONTROL ROOM
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-wide text-[#F5F5F5] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-3xl lg:text-4xl">
            Temporal Workstation
          </h2>
        </header>

        {/* Subtle TVA Sound Toggle Pill (centered below header on mobile, top-right on desktop) */}
        <div className="relative z-30 mb-3 flex justify-center md:mb-0 md:block">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Unmute Miss Minutes voice' : 'Mute Miss Minutes voice'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm transition-colors hover:border-[#F97316]/85 hover:text-[#FDBA74] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] md:absolute md:top-24 md:right-8 ${
              audioBlocked && !isMuted
                ? 'animate-pulse border-[#F97316] bg-[#120804]/95 text-[#FEF08A]'
                : 'border-[#C86D3B]/60 bg-[#120804]/88 text-[#F5EAD8]'
            }`}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#E88D4F]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#E88D4F]" aria-hidden="true" />
            )}
            <span>
              {isMuted ? 'SOUND: MUTED' : audioBlocked ? 'CLICK FOR VOICE' : 'SOUND: ON'}
            </span>
          </button>
        </div>

        {/* Full-bleed 16:9 Coordinate Stage (pixel-locked Monitor + MissMinutes + Dialogue) */}
        <div
          ref={stageRef}
          className="relative z-10 w-full md:h-full md:overflow-hidden"
        >
          <div className="tcr-video-stage relative aspect-video w-full overflow-hidden bg-[#050505] md:absolute md:left-1/2 md:top-1/2 md:min-h-full md:min-w-full md:-translate-x-1/2 md:-translate-y-1/2">
            {!hasVideoError ? (
              <video
                ref={videoRef}
                src={environmentVideoSrc}
                poster={environmentImageSrc}
                muted
                loop
                playsInline
                preload="metadata"
                onLoadedData={() => setIsVideoLoaded(true)}
                onError={() => setHasVideoError(true)}
                className="tcr-orange-grade h-full w-full object-cover object-center"
              />
            ) : (
              <img
                src={environmentImageSrc}
                alt="DePATHON Time Control Room workstation"
                className="tcr-orange-grade h-full w-full object-cover object-center"
              />
            )}

            {/* Warm amber-orange TVA atmospheric lighting overlay */}
            <div
              aria-hidden="true"
              className="tcr-orange-atmosphere pointer-events-none absolute inset-0 z-10"
            />

            {/* Clickable Monitor Screen Hotspot (left side of 16:9 frame) */}
            <Monitor
              screenRef={hotspotRef}
              bounds={hotspotBounds}
              onHoverChange={setIsMonitorHovered}
              onActivate={handleActivateMonitor}
              isActivated={transitionState === 'timeline-open'}
              isActivating={transitionState === 'activating'}
              prefersReducedMotion={prefersReducedMotion}
            />

            {/* Desktop Full-Body Mascot Fallback planted on book -> table -> hourglass (locks on book after Click 3) */}
            {showMascotFallback && (
              <div
                style={{
                  left: `${activeSpot.leftPct}%`,
                  bottom: `${activeSpot.bottomPct}%`,
                }}
                className="hidden overflow-visible md:absolute md:z-20 md:block md:-translate-x-1/2"
              >
                <MissMinutes
                  containerRef={stageRef}
                  isMonitorHovered={isMonitorHovered}
                  isTimelineOpen={transitionState === 'timeline-open'}
                  selectedMilestoneIndex={selectedMilestoneIndex}
                  isTalking={effectiveIsTalking}
                  mouthAmplitudeRef={mouthAmplitudeRef}
                  poseReaction={effectivePoseReaction}
                  spotKey={activeSpot.id}
                  canRelocate={!isMascotLocked}
                  onDodge={handleDodge}
                  onRelocate={handleRelocateMascot}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>
            )}
          </div>

          {/* Bottom-Center Subtitle Box (desktop overlay at bottom-5, mobile stacked at bottom) */}
          {showDialogue && dialogue && (
            <div className="px-4 pt-4 pb-2 md:pointer-events-none md:absolute md:bottom-5 md:left-1/2 md:z-30 md:w-[min(90vw,660px)] md:-translate-x-1/2 md:p-0">
              <CharacterDialogue
                key={dialogueKey}
                text={dialogue.text}
                speaker="MISS MINUTES"
                tone={dialogue.tone}
                isTalking={effectiveIsTalking}
                audioDurationMs={audioDurationMs}
                className="md:pointer-events-auto"
              />
            </div>
          )}

          {/* Event Details Lock / Unlock Gate (bottom-right on desktop, centered below on mobile) */}
          <div className="relative flex flex-col items-center px-4 pt-3 pb-4 md:absolute md:right-6 md:bottom-5 md:z-30 md:items-end md:p-0">
            {showUnlockPrompt && !isEventUnlocked && (
              <div
                role="status"
                aria-live="polite"
                className="mb-2.5 flex items-center gap-2 rounded-[2px] border border-amber-400/80 bg-[#140A04]/95 px-3.5 py-2 font-mono-tech text-[11px] font-semibold tracking-[0.12em] text-amber-200 shadow-[0_0_24px_rgba(245,158,11,0.35)] backdrop-blur-md animate-bounce"
              >
                <span>To scroll down, unlock this page</span>
                <ArrowDownRight className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              </div>
            )}
            <button
              type="button"
              onClick={handleToggleEventLock}
              aria-pressed={isEventUnlocked}
              aria-label={
                isEventUnlocked
                  ? 'Lock Event Details section'
                  : 'Unlock Event Details section to scroll down'
              }
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[2px] border px-4 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 ${
                isEventUnlocked
                  ? 'border-sky-400/80 bg-[#081520]/90 text-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.28)] focus-visible:ring-sky-400'
                  : showUnlockPrompt
                    ? 'border-amber-400 bg-[#1C0D05]/95 text-amber-200 shadow-[0_0_26px_rgba(245,158,11,0.45)] focus-visible:ring-amber-400'
                    : 'border-[#C86D3B]/75 bg-[#120804]/90 text-[#F5EAD8] hover:border-amber-400/80 hover:text-amber-200 hover:shadow-[0_0_20px_rgba(245,158,11,0.28)] focus-visible:ring-amber-400'
              }`}
            >
              {isEventUnlocked ? (
                <>
                  <LockOpen className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  <span>Unlocked • Scroll Down</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#E88D4F]" aria-hidden="true" />
                  <span>Locked</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Stack: Full-Body Mascot Fallback cleanly below */}
          {showMascotFallback && (
            <div className="flex w-full items-center justify-center overflow-visible px-4 pt-4 pb-10 md:hidden">
              <MissMinutes
                containerRef={stageRef}
                isMonitorHovered={isMonitorHovered}
                isTimelineOpen={transitionState === 'timeline-open'}
                selectedMilestoneIndex={selectedMilestoneIndex}
                isTalking={effectiveIsTalking}
                mouthAmplitudeRef={mouthAmplitudeRef}
                poseReaction={effectivePoseReaction}
                spotKey={activeSpot.id}
                canRelocate={!isMascotLocked}
                onDodge={handleDodge}
                onRelocate={handleRelocateMascot}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          )}
        </div>
      </div>

      {/* Fixed Expanding CRT Portal */}
      {isTimelineVisible && (
        <div
          ref={portalRef}
          style={
            transitionState === 'timeline-open'
              ? {
                  left: 0,
                  top: 0,
                  width: '100vw',
                  height: '100dvh',
                  borderRadius: 0,
                  opacity: 1,
                }
              : undefined
          }
          className={`tcr-expansion-portal ${
            transitionState === 'expanding' || transitionState === 'closing'
              ? 'tcr-expansion-portal--animating'
              : ''
          }`}
        >
          <TimelineScreen
            isOpen={isTimelineVisible}
            showDetails={transitionState === 'timeline-open'}
            milestones={DEPATHON_MILESTONES}
            selectedMilestoneId={selectedMilestoneId}
            onSelectMilestone={handleSelectMilestone}
            onClearSelection={handleClearSelection}
            onClose={handleCloseTimeline}
            isActivating={transitionState === 'expanding'}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      )}

    </section>

    {/* Event Details Lounge Section (mounted once unlocked, revealed on scroll) */}
    <EventDetailsPage isUnlocked={isEventUnlocked} />

    {/* Scroll-Driven Orange -> Light Blue WebGL Cloud Dissolve Overlay */}
    {isEventUnlocked && !prefersReducedMotion && (
      <div
        ref={eventCloudWrapRef}
        style={{ opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-40 h-dvh w-full transition-opacity duration-150"
      >
        <CloudDissolveCanvas
          progressRef={eventCloudProgressRef}
          variant="orange-blue"
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>
    )}
    </>
  );
}
