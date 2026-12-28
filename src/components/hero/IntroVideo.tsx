import { forwardRef, useEffect, useState } from 'react';
import { Play } from 'lucide-react';

interface IntroVideoProps {
  src: string;
  hasError: boolean;
}

export const IntroVideo = forwardRef<HTMLVideoElement, IntroVideoProps>(
  function IntroVideo({ src, hasError }, ref) {
    const [autoplayBlocked, setAutoplayBlocked] = useState(false);

    useEffect(() => {
      const video = typeof ref === 'object' && ref !== null ? ref.current : null;
      if (!video || hasError) return;

      const attemptPlay = async () => {
        try {
          await video.play();
          setAutoplayBlocked(false);
        } catch {
          setAutoplayBlocked(true);
        }
      };

      void attemptPlay();
    }, [ref, hasError]);

    const handleManualPlay = () => {
      const video = typeof ref === 'object' && ref !== null ? ref.current : null;
      if (!video) return;
      void video
        .play()
        .then(() => {
          setAutoplayBlocked(false);
        })
        .catch(() => {
          // Keep accessible fallback visible if playback remains restricted
        });
    };

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#050505]">
        {!hasError ? (
          <video
            ref={ref}
            src={src}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label="DEPATHON opening cinematic scene"
            className="cinematic-video-layer"
          />
        ) : (
          <div
            role="img"
            aria-label="DEPATHON atmospheric backdrop — awaiting intro video asset"
            className="cinematic-atmosphere-fallback h-full w-full"
          >
            <div className="flex h-full w-full items-center justify-center px-6 text-center">
              <div className="max-w-md border border-[#B99A55]/20 bg-[#050505]/65 px-5 py-4 backdrop-blur-sm">
                <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B99A55] uppercase">
                  Intro Video Asset Missing
                </p>
                <p className="mt-1.5 font-mono-tech text-[11px] text-[#A7A7A7]">
                  Place 4K intro clip at <code className="text-[#F5F5F5]">public/videos/intro.mp4</code>
                </p>
              </div>
            </div>
          </div>
        )}

        {autoplayBlocked && !hasError && (
          <button
            type="button"
            onClick={handleManualPlay}
            className="absolute bottom-36 left-1/2 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-2 border border-[#36B878]/45 bg-[#05120C]/82 px-4 py-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#E8EDE8] uppercase backdrop-blur-md transition-colors hover:border-[#B99A55]/85 hover:text-[#76FF9B] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B99A55] sm:bottom-40"
          >
            <Play className="h-3.5 w-3.5 text-[#B99A55]" />
            Play Scene
          </button>
        )}
      </div>
    );
  },
);

