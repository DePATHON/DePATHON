import { useEffect } from 'react';
import { CinematicHero } from '../components/hero/CinematicHero';
import { HeroBrandLogo } from '../components/layout/HeroBrandLogo';
import { HomePptDownloadLink } from '../components/layout/HomePptDownloadLink';
import { HomeWhatsAppLink } from '../components/layout/HomeWhatsAppLink';
import { HorizontalNav } from '../components/layout/HorizontalNav';
import { Navbar } from '../components/layout/Navbar';
import { TimeControlRoom } from '../components/timeline/TimeControlRoom';

export function Home() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="cinematic-stage min-h-dvh bg-[#050505] text-[#F5F5F5]">
      <Navbar />
      <HeroBrandLogo />
      <HorizontalNav />
      <HomePptDownloadLink />
      <HomeWhatsAppLink />

      <main>
        {/* Sharp looping intro -> WebGL cloud dissolve -> DePATHON reveal */}
        <CinematicHero introSrc="/videos/intro.mp4" />

        {/* DePATHON Time Control Room & Interactive Branching Timeline */}
        <TimeControlRoom />
      </main>
    </div>
  );
}
