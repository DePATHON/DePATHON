import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import gsap from 'gsap';
import type { EventDetailCardData } from '../../data/eventDetails';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';

export interface EventCardProps {
  card: EventDetailCardData;
  isSelected?: boolean;
  onSelect?: (card: EventDetailCardData) => void;
  onAction?: (card: EventDetailCardData) => void;
  className?: string;
}

/**
 * 3D interactive Event Details card framed with the metallic gold & cyan border asset.
 * Styled with clean centered sans-serif typography and bright gold headings.
 */
export function EventCard({
  card,
  isSelected = false,
  onSelect,
  onAction,
  className = '',
}: EventCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

    gsap.to(el, {
      rotationY: nx * 12,
      rotationX: -ny * 10,
      y: -6,
      transformPerspective: 900,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handlePointerLeave = () => {
    if (prefersReducedMotion) return;
    const el = cardRef.current;
    if (!el) return;

    gsap.to(el, {
      rotationY: 0,
      rotationX: 0,
      y: 0,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(card);
    }
  };

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(card)}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ transformStyle: 'preserve-3d' }}
      className={`event-3d-card group relative aspect-[1103/1680] w-[min(43vw,11.5rem)] cursor-pointer font-sans opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:w-52 md:w-52 lg:w-56 xl:w-60 ${
        isSelected ? 'scale-[1.03]' : ''
      } ${className}`}
    >
      {/* Dark translucent interior behind the metallic gold & cyan frame */}
      <div
        className={`absolute inset-[9%_7.5%_6.5%_7.5%] flex flex-col items-center justify-between overflow-hidden rounded-xl bg-[#07111B]/76 px-2.5 pt-5 pb-3 text-center backdrop-blur-sm transition-colors duration-300 sm:px-4 sm:pt-8 sm:pb-5 ${
          isSelected
            ? 'shadow-[inset_0_0_24px_rgba(56,189,248,0.32)]'
            : 'group-hover:bg-[#091826]/84'
        }`}
      >
        {/* Top spacer for vertically balanced centering */}
        <div className="flex w-full flex-1 flex-col items-center justify-center gap-1 text-center sm:gap-1.5">
          <h3 className="font-sans text-xs font-bold tracking-tight text-[#FACC15] sm:text-base">
            {card.title}
          </h3>

          {card.subtitle && (
            <p className="font-sans text-[10px] font-semibold leading-snug text-[#FDE68A] sm:text-xs">
              {card.subtitle}
            </p>
          )}

          {card.subNote && (
            <p className="font-sans text-[9.5px] leading-snug text-sky-200/95 sm:text-[11px]">
              {card.subNote}
            </p>
          )}

          {card.description && (
            <p className="font-sans text-[10px] leading-relaxed text-[#F1F5F9]/95 sm:text-xs">
              {card.description}
            </p>
          )}

          {card.detailsLabel && (
            <span className="mt-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-300">
              {card.detailsLabel}
            </span>
          )}

          {card.bullets && card.bullets.length > 0 && (
            <ul className="w-full space-y-1 font-sans text-[10.5px] leading-snug text-[#F1F5F9]/95 sm:text-[11.5px]">
              {card.bullets.map((item) => (
                <li key={item} className="text-center">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Bottom Footer Tag or Golden Curved Pill Button */}
        {card.actionLabel ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAction?.(card);
            }}
            className="relative z-20 mx-auto mt-2 w-[90%] cursor-pointer rounded-full border border-[#FCE7A2] bg-gradient-to-r from-[#C89B3C] via-[#F2D37D] to-[#C89B3C] px-3 py-1.5 text-center font-sans text-[9.5px] font-bold tracking-wide text-[#0A0804] shadow-[0_0_20px_rgba(212,175,55,0.65)] transition-all duration-200 hover:scale-[1.03] hover:brightness-110 hover:shadow-[0_0_28px_rgba(242,211,125,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE7A2] sm:text-[10px]"
          >
            {card.actionLabel}
          </button>
        ) : card.footerTag ? (
          <p className="mt-1.5 w-full border-t border-sky-400/20 px-2 pt-1 text-center font-sans text-[9px] font-semibold tracking-wide text-[#FACC15] sm:text-[9.5px]">
            {card.footerTag}
          </p>
        ) : null}
      </div>

      {/* Ornate metallic gold & cyan frame image stretched vertically */}
      <img
        src="/images/event-card-frame.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none relative z-10 h-full w-full object-fill drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)]"
      />
    </div>
  );
}
