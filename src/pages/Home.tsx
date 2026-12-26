import { useCallback, useEffect, useState } from 'react';
import { CinematicHero } from '../components/hero/CinematicHero';
import { Navbar } from '../components/layout/Navbar';
import { TimeControlRoom } from '../components/timeline/TimeControlRoom';
import { LoadingScreen } from '../components/ui/LoadingScreen';

export function Home() {
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const handleHeroReady = useCallback(() => {
    setHeroReady(true);
  }, []);

  return (
    <div className="cinematic-stage min-h-dvh bg-[#050505] text-[#F5F5F5]">
      <LoadingScreen isReady={heroReady} />
      <Navbar />

      <main>
        {/* Sharp looping intro -> WebGL cloud dissolve -> DePATHON reveal */}
        <CinematicHero introSrc="/videos/intro.mp4" onReady={handleHeroReady} />

        {/* DePATHON Time Control Room & Interactive Branching Timeline */}
        <TimeControlRoom />
      </main>
    </div>
  );
}
