import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  isReady: boolean;
}

export function LoadingScreen({ isReady }: LoadingScreenProps) {
  const [timedOut, setTimedOut] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const fading = isReady || timedOut;

  useEffect(() => {
    if (fading) return;
    // Short ceiling so missing video assets never trap the user on the veil
    const fallbackTimer = window.setTimeout(() => {
      setTimedOut(true);
    }, 900);

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, [fading]);

  useEffect(() => {
    if (!fading) return;
    const hideTimer = window.setTimeout(() => {
      setDismissed(true);
    }, 550);

    return () => {
      window.clearTimeout(hideTimer);
    };
  }, [fading]);

  if (dismissed) return null;

  return (
    <div
      aria-hidden={fading}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-500 ease-out ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        <span className="font-display text-xl tracking-[0.38em] text-[#F5F5F5] uppercase sm:text-2xl">
          DEPATHON
        </span>
        <div className="h-px w-36 overflow-hidden bg-[#173B24]/60">
          <div className="h-full w-full origin-left animate-pulse bg-[#B99A55]/80" />
        </div>
        <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#A7A7A7]/70 uppercase">
          Initializing Sequence
        </span>
      </div>
    </div>
  );
}
