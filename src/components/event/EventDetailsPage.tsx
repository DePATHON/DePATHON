import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X } from 'lucide-react';
import { triggerCloudTransition } from '../../animations/cloudDissolveShader';
import { EVENT_DETAIL_CARDS, type EventDetailCardData } from '../../data/eventDetails';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';
import { navigate } from '../../utils/navigation';
import { EventCard } from './EventCard';
import { HerbieRobot } from './HerbieRobot';

gsap.registerPlugin(ScrollTrigger);

export interface EventDetailsPageProps {
  isUnlocked: boolean;
}

interface HerbieLine {
  beepCode: string;
  translated: string;
  audioSrc?: string;
}

const HERBIE_AUDIO_BASE = '/audio/herbie';

const HERBIE_INTRO_LINES: readonly HerbieLine[] = [
  {
    beepCode: 'BEEP-BOOP // SCENE_01',
    translated: 'Welcome to the Fantastic Four headquarters, traveller!',
    audioSrc: `${HERBIE_AUDIO_BASE}/scene-1.mp3`,
  },
  {
    beepCode: 'WHIRR-CLICK // SCENE_02',
    translated:
      'Now, take a look around! See those cards right in front of you? Each one holds an important piece of the DePATHON mission!',
    audioSrc: `${HERBIE_AUDIO_BASE}/scene-2.mp3`,
  },
  {
    beepCode: 'BEEP-SCAN // SCENE_03',
    translated:
      "Go ahead! Explore each card and discover everything you need to know. Don't just stand there looking fantastic... start exploring!",
    audioSrc: `${HERBIE_AUDIO_BASE}/scene-3.mp3`,
  },
];

const HERBIE_CLICK_LINES: readonly HerbieLine[] = [
  {
    beepCode: 'CHIRP-BEEP // CLICK_01',
    translated:
      'All circuits nominal! Tap any of the four gold-framed cards to preview each DePATHON briefing slot!',
    audioSrc: `${HERBIE_AUDIO_BASE}/click-1.mp3`,
  },
  {
    beepCode: 'BOOP-WHIRR // CLICK_02',
    translated:
      'Need to head back to Miss Minutes? Just hit Back to Workstation anytime!',
    audioSrc: `${HERBIE_AUDIO_BASE}/click-2.mp3`,
  },
];

export function EventDetailsPage({ isUnlocked }: EventDetailsPageProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardsContainerRef = useRef<HTMLDivElement | null>(null);
  const topFadeRef = useRef<HTMLDivElement | null>(null);
  const introCancelledRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const introStepRef = useRef(0);
  const [hasEntered, setHasEntered] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [modalCard, setModalCard] = useState<EventDetailCardData | null>(null);
  const [lineIndex, setLineIndex] = useState(0);
  const [activeLine, setActiveLine] = useState<HerbieLine>(HERBIE_INTRO_LINES[0]);
  const [typedLength, setTypedLength] = useState(() =>
    prefersReducedMotion ? HERBIE_INTRO_LINES[0].translated.length : 0,
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Scroll-driven pinned 3D card rise-in animation (matching reference video)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const cardsEl = cardsContainerRef.current;
    if (!isUnlocked || !sectionEl || !cardsEl) return;

    const cards = Array.from(cardsEl.querySelectorAll<HTMLElement>('.event-3d-card'));

    const ctx = gsap.context(() => {
      // Visibility trigger for HERBIE dialogue & audio
      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top 55%',
        end: 'bottom top',
        onEnter: () => setHasEntered(true),
        onEnterBack: () => setHasEntered(true),
        onLeaveBack: () => {
          setHasEntered(false);
          setIsSpeaking(false);
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }
        },
      });

      if (prefersReducedMotion || cards.length === 0) {
        gsap.set(cards, { opacity: 1, y: 0, rotationX: 0, scale: 1 });
        return;
      }

      if (topFadeRef.current) {
        const fadeEl = topFadeRef.current;
        gsap.set(fadeEl, { opacity: 1 });
        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            const fadeOpacity =
              p < 0.88 ? 1 : Math.max(0, 1 - (p - 0.88) / 0.12);
            fadeEl.style.opacity = String(fadeOpacity);
          },
          onLeave: () => {
            fadeEl.style.opacity = '0';
          },
          onLeaveBack: () => {
            fadeEl.style.opacity = '1';
          },
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Cards rise up from below with 3D perspective & stagger as user scrolls
      tl.fromTo(
        cards,
        {
          opacity: 0,
          y: 110,
          rotationX: 24,
          scale: 0.85,
          transformPerspective: 1000,
        },
        {
          opacity: 1,
          y: 0,
          rotationX: 0,
          scale: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: 'power2.out',
        },
        0,
      );

      // Hold cards cleanly in place at end of scroll
      tl.to(cards, { duration: 0.25 }, 0.9);
    }, sectionEl);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
  }, [isUnlocked, prefersReducedMotion]);

  // Progressive text reveal + speaking LED & audio-synced intro progression
  useEffect(() => {
    if (!isUnlocked || !hasEntered || prefersReducedMotion) {
      return;
    }

    const text = activeLine.translated;
    let idx = 0;
    let fallbackTimer: number | null = null;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const advanceIntroIfCurrent = () => {
      if (introCancelledRef.current) return;
      const nextStep = introStepRef.current + 1;
      if (nextStep < HERBIE_INTRO_LINES.length && activeLine === HERBIE_INTRO_LINES[introStepRef.current]) {
        introStepRef.current = nextStep;
        setActiveLine(HERBIE_INTRO_LINES[nextStep]);
      }
    };

    let retryCleanup: (() => void) | null = null;

    if (activeLine.audioSrc) {
      const audio = new Audio(activeLine.audioSrc);
      audioRef.current = audio;
      audio.onended = () => {
        setIsSpeaking(false);
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        advanceIntroIfCurrent();
      };
      audio.onerror = () => {
        fallbackTimer = window.setTimeout(
          advanceIntroIfCurrent,
          Math.max(2800, text.length * 40 + 800),
        );
      };
      audio.play().catch(() => {
        // Retry once on the next user gesture if autoplay was blocked
        const retryPlay = () => {
          window.removeEventListener('pointerdown', retryPlay, true);
          window.removeEventListener('keydown', retryPlay, true);
          if (audioRef.current === audio) {
            void audio.play().then(() => setIsSpeaking(true)).catch(() => {});
          }
        };
        window.addEventListener('pointerdown', retryPlay, { capture: true, once: true });
        window.addEventListener('keydown', retryPlay, { capture: true, once: true });
        retryCleanup = () => {
          window.removeEventListener('pointerdown', retryPlay, true);
          window.removeEventListener('keydown', retryPlay, true);
        };

        fallbackTimer = window.setTimeout(
          advanceIntroIfCurrent,
          Math.max(2800, text.length * 40 + 800),
        );
      });
    }

    const startTimeout = window.setTimeout(() => {
      setTypedLength(0);
      setIsSpeaking(true);
    }, 0);

    const interval = window.setInterval(() => {
      idx += 1;
      setTypedLength(idx);
      if (idx >= text.length) {
        window.clearInterval(interval);
        if (!activeLine.audioSrc || audioRef.current?.paused) {
          setIsSpeaking(false);
        }
      }
    }, 18);

    return () => {
      retryCleanup?.();
      window.clearTimeout(startTimeout);
      window.clearInterval(interval);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [activeLine, hasEntered, isUnlocked, prefersReducedMotion]);

  const handleSelectCard = useCallback((card: EventDetailCardData) => {
    introCancelledRef.current = true;
    setSelectedCardId(card.id);
    setActiveLine({
      beepCode: `BEEP-SCAN // SECTOR_${card.slot}`,
      translated: `${card.title}: ${card.summary}`,
    });
  }, []);

  const handleCardAction = useCallback((card: EventDetailCardData) => {
    introCancelledRef.current = true;
    setSelectedCardId(card.id);
    setActiveLine({
      beepCode: `BEEP-OPEN // SECTOR_${card.slot}`,
      translated: `Opening ${card.actionLabel ?? card.title}!`,
    });

    if (card.id === 'card-02') {
      triggerCloudTransition({
        variant: 'violet-crimson',
        onMidpoint: () => navigate('/problem-statements'),
      });
      return;
    }

    if (card.id === 'card-03') {
      triggerCloudTransition({
        variant: 'astral-silver',
        onMidpoint: () => setModalCard(card),
      });
      return;
    }

    setModalCard(card);
  }, []);

  const handleRegisterClick = useCallback(() => {
    introCancelledRef.current = true;
    triggerCloudTransition({
      variant: 'fantastic-blue',
      onMidpoint: () => navigate('/register'),
    });
  }, []);

  const handleHerbieClick = useCallback(() => {
    if (lineIndex >= HERBIE_CLICK_LINES.length) return;
    introCancelledRef.current = true;
    const next = HERBIE_CLICK_LINES[lineIndex];
    setLineIndex((prev) => prev + 1);
    setActiveLine(next);
  }, [lineIndex]);

  if (!isUnlocked) return null;

  const leftCards = EVENT_DETAIL_CARDS.slice(0, 2);
  const rightCards = EVENT_DETAIL_CARDS.slice(2, 4);
  const displayedText = prefersReducedMotion
    ? activeLine.translated
    : activeLine.translated.slice(0, typedLength);

  return (
    <section
      id="event-details"
      ref={sectionRef}
      aria-label="DePATHON Event Details"
      className="relative z-10 min-h-dvh w-full overflow-hidden bg-[#0B1622] md:h-dvh"
    >
      {/* 3rd Image: Bright, Colorful Mid-Century Futuristic Lounge Background (no black vignette) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src="/images/event-details-bg.jpg"
          alt="DePATHON Event Lounge"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Strong top-to-bottom fade from #050505 while clouds are present; fades out once clouds clear */}
      {!prefersReducedMotion && (
        <div
          ref={topFadeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(to bottom, #050505 0%, #050505 32%, rgba(5, 5, 5, 0.96) 58%, rgba(5, 5, 5, 0.78) 82%, rgba(5, 5, 5, 0.35) 100%)',
          }}
        />
      )}

      {/* Top Header (compact horizontal bar on left + glowing Register button on right) */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-16 sm:px-8 sm:pt-24">
        <div className="inline-flex flex-row items-center gap-3 rounded-[2px] bg-[#07111B]/60 px-3 py-1 backdrop-blur-xs">
          <span className="font-mono-tech text-[9px] font-semibold uppercase tracking-[0.24em] text-sky-300">
            DEPATHON // HEADQUARTERS
          </span>
          <span className="h-3 w-px bg-sky-400/35" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold tracking-wider text-[#F5F5F5] drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] sm:text-base">
            Event Details
          </h2>
        </div>

        <button
          type="button"
          onClick={handleRegisterClick}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#FCE7A2] bg-gradient-to-r from-[#C89B3C] via-[#F2D37D] to-[#C89B3C] px-5 py-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A0804] shadow-[0_0_24px_rgba(212,175,55,0.75)] transition-all duration-200 hover:scale-[1.04] hover:brightness-110 hover:shadow-[0_0_32px_rgba(242,211,125,0.95)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE7A2]"
        >
          <span
            className="h-2 w-2 animate-pulse rounded-full bg-[#0A0804]"
            aria-hidden="true"
          />
          <span>Register</span>
        </button>
      </header>

      {/* Two Equal Partitions (Left of Pole & Right of Pole), Centered Vertically & Horizontally */}
      <div
        ref={cardsContainerRef}
        className="relative z-10 grid w-full grid-cols-1 gap-4 px-3 pt-5 pb-4 sm:gap-6 sm:px-4 sm:pt-6 md:pointer-events-none md:absolute md:inset-x-0 md:top-16 md:bottom-32 md:grid-cols-2 md:gap-0 md:p-0"
      >
        {/* Left Partition: 1st & 2nd cards centered H & V */}
        <div className="flex flex-row flex-wrap items-center justify-center gap-3 sm:gap-5 md:pointer-events-auto md:flex-nowrap md:gap-5 md:px-4 lg:gap-7">
          {leftCards.map((card) => (
            <EventCard
              key={card.id}
              card={card}
              isSelected={selectedCardId === card.id}
              onSelect={handleSelectCard}
              onAction={handleCardAction}
            />
          ))}
        </div>

        {/* Right Partition: 3rd & 4th cards centered H & V */}
        <div className="flex flex-row flex-wrap items-center justify-center gap-3 sm:gap-5 md:pointer-events-auto md:flex-nowrap md:gap-5 md:px-4 lg:gap-7">
          {rightCards.map((card) => (
            <EventCard
              key={card.id}
              card={card}
              isSelected={selectedCardId === card.id}
              onSelect={handleSelectCard}
              onAction={handleCardAction}
            />
          ))}
        </div>
      </div>

      {/* H.E.R.B.I.E. Robot standing cleanly on the left floor */}
      <div className="relative z-20 flex justify-center md:pointer-events-none md:absolute md:bottom-[1.2%] md:left-[7%] lg:left-[9%]">
        <HerbieRobot
          isSpeaking={isSpeaking}
          onInteract={handleHerbieClick}
          prefersReducedMotion={prefersReducedMotion}
          className="md:pointer-events-auto"
        />
      </div>

      {/* HERBIE Translated Dialogue Box at the bottom (matching Workstation style, sky-blue theme) */}
      <div className="px-4 pb-8 md:pointer-events-none md:absolute md:bottom-5 md:left-1/2 md:z-30 md:w-[min(90vw,660px)] md:-translate-x-1/2 md:p-0">
        <div
          role="status"
          aria-live="polite"
          className="relative rounded-[2px] border border-sky-400/60 bg-[#07111B]/90 px-4 py-3 shadow-[0_14px_34px_-12px_rgba(56,189,248,0.28)] backdrop-blur-sm md:pointer-events-auto"
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-sky-300">
              H.E.R.B.I.E. // TRANSLATED
            </span>
            <span className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#E5C985]/90">
              [{activeLine.beepCode}]
            </span>
          </div>

          <p className="min-h-[2rem] font-mono-tech text-xs leading-relaxed text-[#E2EEF8] sm:text-[13.5px]">
            {displayedText}
            {displayedText.length < activeLine.translated.length && (
              <span
                className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-sky-300 align-middle"
                aria-hidden="true"
              />
            )}
          </p>
        </div>
      </div>

      {/* Modal for VIEW PROBLEM STATEMENTS / VIEW ALL RULES */}
      {modalCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalCard.title}
          onClick={() => setModalCard(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[85dvh] w-full overflow-y-auto rounded-[4px] border border-[#D4AF37]/80 bg-[#07111B]/95 p-5 shadow-[0_0_40px_rgba(212,175,55,0.25)] sm:p-6 ${
              modalCard.detailedSections ? 'max-w-2xl' : 'max-w-lg'
            }`}
          >
            <button
              type="button"
              onClick={() => setModalCard(null)}
              aria-label="Close modal"
              className="sticky top-0 float-right ml-3 cursor-pointer rounded-full border border-[#FCE7A2] bg-gradient-to-r from-[#C89B3C] via-[#F2D37D] to-[#C89B3C] p-1.5 text-[#0A0804] shadow-[0_0_12px_rgba(212,175,55,0.45)] transition-transform hover:scale-105 hover:brightness-110"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E5C985]">
              SECTOR // {modalCard.slot}
            </span>
            <h3 className="mt-1 font-display text-lg font-bold tracking-wide text-[#F5F5F5] sm:text-xl">
              {modalCard.detailedSections
                ? `DEPATHON – ${modalCard.title}`
                : modalCard.title}
            </h3>

            {modalCard.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                {modalCard.description}
              </p>
            )}

            {modalCard.detailedSections ? (
              <div className="mt-4 space-y-4">
                {modalCard.detailedSections.map((section) => (
                  <div
                    key={section.number}
                    className="rounded-[4px] border border-sky-400/20 bg-[#0B1B2B]/55 p-3.5 sm:p-4"
                  >
                    <h4 className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#F2D37D] sm:text-sm">
                      {section.number}. {section.title}
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#E2E8F0] sm:text-sm">
                      {section.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-[#E5C985]" aria-hidden="true">
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {modalCard.detailedNote && (
                  <p className="rounded-[4px] border border-[#D4AF37]/45 bg-[#1B1406]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[#FCE7A2] sm:text-sm">
                    <span className="font-bold tracking-wide uppercase">NOTE: </span>
                    {modalCard.detailedNote}
                  </p>
                )}
              </div>
            ) : (
              modalCard.bullets && (
                <ul className="mt-4 space-y-2 text-sm text-[#E2E8F0]">
                  {modalCard.bullets.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#E5C985]" aria-hidden="true">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>
        </div>
      )}
    </section>
  );
}
