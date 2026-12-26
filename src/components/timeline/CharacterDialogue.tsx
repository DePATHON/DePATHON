import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/useScrollProgress';

export interface CharacterDialogueProps {
  text: string;
  speaker?: string;
  tone?: 'default' | 'alert' | 'excited';
  isTalking?: boolean;
  typingSpeedMs?: number;
  audioDurationMs?: number | null;
  className?: string;
}

export function CharacterDialogue({
  text,
  speaker = 'MISS MINUTES',
  tone = 'default',
  isTalking = false,
  typingSpeedMs = 13,
  audioDurationMs = null,
  className = '',
}: CharacterDialogueProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const [typedLength, setTypedLength] = useState<number>(text.length);

  const effectiveTypingSpeedMs =
    audioDurationMs && audioDurationMs > 0
      ? Math.max(10, Math.min(46, (audioDurationMs * 0.85) / Math.max(1, text.length)))
      : typingSpeedMs;

  // Subtle entrance/update pop animation
  useEffect(() => {
    const bubbleEl = bubbleRef.current;
    if (!bubbleEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bubbleEl,
        { opacity: 0.45, y: 6 },
        { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' },
      );
    }, bubbleEl);

    return () => {
      ctx.revert();
    };
  }, [text, prefersReducedMotion]);

  // Progressive text reveal (instant when prefersReducedMotion is enabled)
  useEffect(() => {
    if (prefersReducedMotion || effectiveTypingSpeedMs <= 0) {
      return;
    }

    let index = 0;
    const intervalId = window.setInterval(() => {
      index += 1;
      setTypedLength(index);
      if (index >= text.length) {
        window.clearInterval(intervalId);
      }
    }, effectiveTypingSpeedMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [text, effectiveTypingSpeedMs, prefersReducedMotion]);

  const displayedText =
    prefersReducedMotion || effectiveTypingSpeedMs <= 0
      ? text
      : text.slice(0, Math.min(typedLength, text.length));

  const isSpeaking = isTalking || displayedText.length < text.length;

  const borderClass =
    tone === 'alert'
      ? 'border-[#F97316]/80 shadow-[0_12px_32px_-10px_rgba(249,115,22,0.42)]'
      : 'border-[#C86D3B]/60 shadow-[0_12px_32px_-10px_rgba(200,109,59,0.28)]';

  return (
    <div
      ref={bubbleRef}
      role="status"
      aria-live="polite"
      className={`relative rounded-[2px] border bg-[#120804]/88 px-4 py-3 backdrop-blur-sm ${borderClass} ${className}`}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E88D4F]">
          {speaker}
        </span>

        {/* Subtle animated speaking-indicator bars */}
        <div
          className={`flex h-3.5 items-end gap-0.5 transition-opacity duration-200 ${
            isSpeaking ? 'opacity-100' : 'opacity-30'
          }`}
          aria-hidden="true"
        >
          <span
            className={`tcr-voice-bar w-0.5 rounded-full bg-[#E88D4F] ${
              isSpeaking && !prefersReducedMotion ? 'tcr-voice-bar--active' : 'h-1'
            }`}
          />
          <span
            className={`tcr-voice-bar w-0.5 rounded-full bg-[#FDBA74] ${
              isSpeaking && !prefersReducedMotion ? 'tcr-voice-bar--active tcr-voice-bar--d2' : 'h-2'
            }`}
          />
          <span
            className={`tcr-voice-bar w-0.5 rounded-full bg-[#F97316] ${
              isSpeaking && !prefersReducedMotion ? 'tcr-voice-bar--active tcr-voice-bar--d3' : 'h-1.5'
            }`}
          />
        </div>
      </div>

      <p className="min-h-[2rem] font-mono-tech text-xs leading-relaxed text-[#F5EAD8] sm:text-[13.5px]">
        {displayedText}
        {displayedText.length < text.length && (
          <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#E88D4F] align-middle" aria-hidden="true" />
        )}
      </p>
    </div>
  );
}
