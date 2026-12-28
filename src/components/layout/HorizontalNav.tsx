import { useCallback, useEffect, useRef, useState } from 'react';
import { navigate } from '../../utils/navigation';
import '../../styles/horizontalNav.css';
import { triggerCloudTransition } from '../../animations/cloudDissolveShader';
import { HorizontalNavFrameSvg } from './HorizontalNavFrameSvg';

const FADE_START = 0.05;
const FADE_END = 0.28;

export function HorizontalNav() {
  const navRef = useRef<HTMLElement | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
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

  const handleRegisterClick = useCallback(() => {
    setActiveIndex(0);
    triggerCloudTransition({
      variant: 'emerald-neon',
      onMidpoint: () => navigate('/register'),
    });
  }, []);

  const handleTimelineClick = useCallback(() => {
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
      variant: 'emerald-teal',
      onMidpoint: () => navigate('/problem-statements'),
    });
  }, []);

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
    </>
  );
}
