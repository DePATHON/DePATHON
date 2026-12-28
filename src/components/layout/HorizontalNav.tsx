import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { navigate } from '../../utils/navigation';
import '../../styles/horizontalNav.css';
import { triggerCloudTransition } from '../../animations/cloudDissolveShader';
import { HorizontalNavFrameSvg } from './HorizontalNavFrameSvg';

type ModalKind = 'problem' | null;

interface ModalConfig {
  kicker: string;
  title: string;
  status: string;
  description: string;
}

const MODAL_CONTENT: Record<Exclude<ModalKind, null>, ModalConfig> = {
  problem: {
    kicker: '03 // MISSION BRIEF',
    title: 'Problem Statements',
    status: 'COMING SOON',
    description:
      'Official DePATHON 2027 challenge tracks and problem statements are currently sealed. Full technical briefs and evaluation rubrics will unlock ahead of kickoff.',
  },
};

const FADE_START = 0.05;
const FADE_END = 0.28;

export function HorizontalNav() {
  const navRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [openModal, setOpenModal] = useState<ModalKind>(null);
  const [isHidden, setIsHidden] = useState(false);

  // Scroll-linked fade/hide using individual `translate` so mobile `transform: translateX(-50%)` stays intact
  useEffect(() => {
    let rafId = 0;

    const applyScrollState = () => {
      rafId = 0;
      const nav = navRef.current;
      if (!nav) return;

      const vh = Math.max(1, window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / vh));

      if (p <= FADE_START) {
        nav.style.opacity = '1';
        nav.style.translate = '0px 0px';
        nav.style.visibility = 'visible';
        nav.style.pointerEvents = 'auto';
        setIsHidden(false);
      } else if (p >= FADE_END) {
        nav.style.opacity = '0';
        nav.style.translate = '0px -10px';
        nav.style.visibility = 'hidden';
        nav.style.pointerEvents = 'none';
        setIsHidden(true);
        setHoveredIndex(null);
        setOpenModal((prev) => (prev !== null ? null : prev));
      } else {
        const t = (p - FADE_START) / (FADE_END - FADE_START);
        const s = t * t * (3 - 2 * t);
        const opacity = 1 - s;
        const shiftY = -10 * s;

        nav.style.opacity = opacity.toFixed(4);
        nav.style.translate = `0px ${shiftY.toFixed(2)}px`;
        nav.style.visibility = 'visible';
        nav.style.pointerEvents = opacity > 0.15 ? 'auto' : 'none';
        setIsHidden(false);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyScrollState);
      }
    };

    applyScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  // Close placeholder modal on Escape and move focus to Close button when opened
  useEffect(() => {
    if (!openModal) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenModal(null);
        setActiveIndex((prev) => (prev === 0 || prev === 2 ? null : prev));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openModal]);

  const handleCloseModal = useCallback(() => {
    setOpenModal(null);
    setActiveIndex((prev) => (prev === 0 || prev === 2 ? null : prev));
  }, []);

  const handleRegisterClick = useCallback(() => {
    setOpenModal(null);
    setActiveIndex(0);
    triggerCloudTransition({
      variant: 'emerald-neon',
      onMidpoint: () => navigate('/register'),
    });
  }, []);

  const handleTimelineClick = useCallback(() => {
    setOpenModal(null);
    setActiveIndex(1);

    triggerCloudTransition({
      variant: 'amber-gold',
      onMidpoint: () => {
        const timelineSection = document.getElementById('depathon-timeline');
        if (timelineSection) {
          timelineSection.scrollIntoView({
            behavior: 'auto',
            block: 'start',
          });
        }
      },
    });
  }, []);

  const handleProblemClick = useCallback(() => {
    setActiveIndex(2);
    triggerCloudTransition({
      variant: 'violet-crimson',
      onMidpoint: () => setOpenModal('problem'),
    });
  }, []);

  const modalContent = openModal ? MODAL_CONTENT[openModal] : null;

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Event navigation"
        aria-hidden={isHidden || undefined}
        className={`depathon-hnav${isHidden ? ' depathon-hnav--hidden' : ''}`}
      >
        {/* Translucent glass backdrop clipped strictly to the SVG body polygon */}
        <div className="depathon-hnav__glass" aria-hidden="true" />

        {/* Techfest-inspired horizontal Doomsday emerald + antique gold SVG frame */}
        <HorizontalNavFrameSvg activeIndex={activeIndex} hoveredIndex={hoveredIndex} />

        {/* Three evenly distributed uppercase actions */}
        <div className="depathon-hnav__items">
          <button
            type="button"
            onClick={handleRegisterClick}
            onMouseEnter={() => setHoveredIndex(0)}
            onMouseLeave={() => setHoveredIndex((prev) => (prev === 0 ? null : prev))}
            onFocus={() => setHoveredIndex(0)}
            onBlur={() => setHoveredIndex((prev) => (prev === 0 ? null : prev))}
            className={[
              'depathon-hnav__item',
              hoveredIndex === 0 ? 'depathon-hnav__item--hovered' : '',
              activeIndex === 0 ? 'depathon-hnav__item--active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            REGISTER
          </button>

          <button
            type="button"
            onClick={handleTimelineClick}
            onMouseEnter={() => setHoveredIndex(1)}
            onMouseLeave={() => setHoveredIndex((prev) => (prev === 1 ? null : prev))}
            onFocus={() => setHoveredIndex(1)}
            onBlur={() => setHoveredIndex((prev) => (prev === 1 ? null : prev))}
            aria-current={activeIndex === 1 ? 'location' : undefined}
            className={[
              'depathon-hnav__item',
              hoveredIndex === 1 ? 'depathon-hnav__item--hovered' : '',
              activeIndex === 1 ? 'depathon-hnav__item--active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            TIMELINE
          </button>

          <button
            type="button"
            onClick={handleProblemClick}
            onMouseEnter={() => setHoveredIndex(2)}
            onMouseLeave={() => setHoveredIndex((prev) => (prev === 2 ? null : prev))}
            onFocus={() => setHoveredIndex(2)}
            onBlur={() => setHoveredIndex((prev) => (prev === 2 ? null : prev))}
            className={[
              'depathon-hnav__item',
              hoveredIndex === 2 ? 'depathon-hnav__item--hovered' : '',
              activeIndex === 2 ? 'depathon-hnav__item--active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            PROBLEM STATEMENT
          </button>
        </div>
      </nav>

      {/* Compact Doomsday emerald placeholder modal for Register & Problem Statement */}
      {modalContent && (
        <div
          className="depathon-hnav__modal-backdrop"
          role="presentation"
          onClick={handleCloseModal}
        >
          <div
            className="depathon-hnav__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="depathon-hnav-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.24em] text-[#76FF9B]/85">
                  {modalContent.kicker}
                </p>
                <h2
                  id="depathon-hnav-modal-title"
                  className="mt-1 font-display text-xl font-semibold uppercase tracking-[0.08em] text-[#E8EDE8]"
                >
                  {modalContent.title}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseModal}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[#176B45]/80 bg-[#071A12]/80 text-[#E8EDE8]/80 transition-colors hover:border-[#76FF9B]/80 hover:text-[#76FF9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#76FF9B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 h-px w-full bg-gradient-to-r from-[#36B878]/60 via-[#176B45]/35 to-transparent" />

            <p className="mt-4 text-sm leading-relaxed text-[#E8EDE8]/82">
              {modalContent.description}
            </p>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[#36B878]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#76FF9B] shadow-[0_0_8px_#76FF9B]" />
                {modalContent.status}
              </span>

              <button
                type="button"
                onClick={handleCloseModal}
                className="cursor-pointer border border-[#36B878]/70 bg-[#0B3D29]/75 px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8EDE8] transition-colors hover:border-[#76FF9B] hover:bg-[#176B45]/80 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#76FF9B]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
