import { useState, type RefObject } from 'react';
import { TimelineBranches } from './TimelineBranches';

export interface MonitorHotspotBounds {
  left: string;
  top: string;
  width: string;
  height: string;
  transform?: string;
  borderRadius?: string;
  clipPath?: string;
}

// oxlint-disable-next-line react/only-export-components
export const DEFAULT_MONITOR_HOTSPOT_BOUNDS: MonitorHotspotBounds = {
  left: '20.4%',
  top: '48.4%',
  width: '13.8%',
  height: '19.2%',
  borderRadius: '18% 18% 16% 16% / 14% 14% 14% 14%',
  transform: 'perspective(650px) rotateY(6deg) rotateX(1deg) rotate(1.5deg)',
};

export interface MonitorProps {
  screenRef?: RefObject<HTMLButtonElement | null>;
  bounds?: MonitorHotspotBounds;
  onHoverChange?: (hovered: boolean) => void;
  onActivate: () => void;
  isActivated?: boolean;
  isActivating?: boolean;
  prefersReducedMotion?: boolean;
  className?: string;
}

export function Monitor({
  screenRef,
  bounds = DEFAULT_MONITOR_HOTSPOT_BOUNDS,
  onHoverChange,
  onActivate,
  isActivated = false,
  isActivating = false,
  prefersReducedMotion = false,
  className = '',
}: MonitorProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handlePointerEnter = () => {
    setIsHovered(true);
    onHoverChange?.(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    onHoverChange?.(false);
  };

  const activeVisual = isHovered || isActivating || isActivated;

  return (
    <button
      ref={screenRef}
      type="button"
      onClick={onActivate}
      onMouseEnter={handlePointerEnter}
      onMouseLeave={handlePointerLeave}
      onFocus={handlePointerEnter}
      onBlur={handlePointerLeave}
      disabled={isActivating || isActivated}
      aria-label="Open DePATHON Interactive Branching Timeline"
      style={bounds}
      className={`tcr-crt-inlay tcr-monitor-hotspot group absolute z-20 flex cursor-pointer items-center justify-center overflow-hidden bg-[#050806] p-0 focus:outline-none disabled:cursor-default ${
        isActivating && !prefersReducedMotion ? 'tcr-crt-flicker tcr-crt-activation-bloom' : ''
      } ${className}`}
    >
      {/* Opaque dark phosphor backing + animated Sacred Timeline preview */}
      <div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden bg-[#060301]">
        <img
          src="/images/timeline-screen-ref.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-[1.24] object-cover object-center opacity-20 sepia saturate-200 hue-rotate-[-15deg]"
        />
        <TimelineBranches
          mode="preview"
          isActivating={isActivating}
          prefersReducedMotion={prefersReducedMotion}
          className="relative z-10 h-full w-full"
        />
      </div>

      {/* Light-orange / warm amber CRT phosphor rim glow */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 rounded-[10px] transition-opacity duration-300 ${
          activeVisual ? 'opacity-100' : 'opacity-45'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(251, 146, 60, 0.18) 0%, rgba(253, 186, 116, 0.08) 55%, transparent 85%)',
          boxShadow: activeVisual
            ? 'inset 0 0 18px rgba(251, 146, 60, 0.42), 0 0 24px rgba(253, 186, 116, 0.32)'
            : 'inset 0 0 12px rgba(6, 3, 1, 0.85)',
        }}
      />

      {/* CRT scanlines & glass reflection */}
      <span className="tcr-crt-scanlines pointer-events-none absolute inset-0 z-20 rounded-[10px]" aria-hidden="true" />
      <span className="tcr-crt-reflection pointer-events-none absolute inset-0 z-20 rounded-[10px]" aria-hidden="true" />

      {/* Hover / touch CTA badge */}
      <span
        className={`pointer-events-none absolute bottom-1.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-[2px] border px-2.5 py-0.5 font-mono-tech text-[8px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 sm:text-[9px] ${
          activeVisual
            ? 'border-[#C86D3B]/90 bg-[#120804]/92 text-[#F5EAD8] opacity-100 shadow-[0_0_14px_rgba(200,109,59,0.38)]'
            : 'border-[#C86D3B]/60 bg-[#120804]/88 text-[#F5EAD8]/90 opacity-85 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100'
        }`}
      >
        {isActivating ? 'INITIALIZING...' : 'CLICK TO VIEW TIMELINE'}
      </span>
    </button>
  );
}
