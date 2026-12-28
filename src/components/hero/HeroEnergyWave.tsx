import { useEffect, useState } from 'react';
import { CurvedLoop } from './CurvedLoop';
import './CurvedLoop.css';

interface ResponsiveWaveConfig {
  fontSize: number;
  curveAmount: number;
}

function getWaveConfig(width: number): ResponsiveWaveConfig {
  if (width < 640) {
    return { fontSize: 22, curveAmount: 60 };
  }
  if (width < 1024) {
    return { fontSize: 30, curveAmount: 90 };
  }
  return { fontSize: 36, curveAmount: 115 };
}

export function HeroEnergyWave() {
  const [waveConfig, setWaveConfig] = useState<ResponsiveWaveConfig>(() =>
    typeof window !== 'undefined'
      ? getWaveConfig(window.innerWidth)
      : { fontSize: 36, curveAmount: 115 },
  );

  useEffect(() => {
    const handleResize = () => {
      setWaveConfig(getWaveConfig(window.innerWidth));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div aria-hidden="true" className="depathon-hero-wave">
      {/* Compact upper-spire band: energy trails + CurvedLoop sweeping behind pillar */}
      <div className="relative flex w-full max-w-none flex-col items-center">
        {/* Multi-layered SVG/CSS Emerald Energy Trails */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center overflow-hidden">
          {/* Compact volumetric Cloak/Doomsday Green glow */}
          <div
            className="h-24 w-full max-w-none rounded-full blur-2xl sm:h-28"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(7, 200, 148, 0.16) 0%, rgba(29, 118, 28, 0.14) 44%, rgba(21, 36, 22, 0) 76%)',
            }}
          />

          {/* Primary & Secondary SVG Energy Trails */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            fill="none"
            className="depathon-energy-trail absolute h-24 w-full max-w-none sm:h-28"
          >
            <defs>
              <linearGradient id="dp-energy-grad-1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#152416" stopOpacity="0.1" />
                <stop offset="22%" stopColor="#1D761C" stopOpacity="0.7" />
                <stop offset="50%" stopColor="#07C894" stopOpacity="0.88" />
                <stop offset="78%" stopColor="#1D761C" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#152416" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="dp-energy-grad-2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#050606" stopOpacity="0" />
                <stop offset="26%" stopColor="#07C894" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#04FC9D" stopOpacity="0.65" />
                <stop offset="74%" stopColor="#07C894" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#050606" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Primary wave ribbon */}
            <path
              d="M -40 80 C 300 32, 560 32, 720 80 C 880 128, 1140 128, 1480 80"
              stroke="url(#dp-energy-grad-1)"
              strokeWidth="2"
            />

            {/* Secondary subtle Neon Emerald edge trail */}
            <path
              d="M -40 88 C 300 42, 560 42, 720 88 C 880 134, 1140 134, 1480 88"
              stroke="url(#dp-energy-grad-2)"
              strokeWidth="1"
              className="hidden sm:block"
            />
          </svg>

          {/* Subtle electrical particles (desktop/tablet) */}
          <span className="depathon-energy-particle absolute left-[16%] top-[28%] hidden h-1 w-1 rounded-full bg-[#04FC9D]/70 shadow-[0_0_8px_#04FC9D] sm:block" />
          <span
            className="depathon-energy-particle absolute right-[18%] top-[58%] hidden h-1 w-1 rounded-full bg-[#07C894]/70 shadow-[0_0_8px_#07C894] sm:block"
            style={{ animationDelay: '1.6s' }}
          />
        </div>

        {/* Full-width CurvedLoop Marquee sweeping right -> left behind the spire */}
        <div className="relative z-10 w-full max-w-none">
          <CurvedLoop
            marqueeText="THE WORLD CHANGES ✦ THE FUTURE IS FORGED ✦ DEPATHON"
            shape="wave"
            speed={1.3}
            curveAmount={waveConfig.curveAmount}
            direction="left"
            fontSize={waveConfig.fontSize}
            fontWeight={700}
            letterSpacing={2}
            separator="✦"
            separatorColor="#04FC9D"
            outline={false}
            scrollBoost={0}
            edgeFade={0.14}
            interactive={false}
            pauseOnHover={false}
            color="#DBD8CC"
          />
        </div>
      </div>
    </div>
  );
}

export function HeroHeadline() {
  return (
    <div aria-label="DEPATHON Hero Headline" className="depathon-hero-headline">
      <h1 className="depathon-hero-wave__heading">FORGE THE FUTURE.</h1>
      <p className="depathon-hero-wave__subtitle">
        Where Innovation Meets Imagination.
      </p>
    </div>
  );
}
