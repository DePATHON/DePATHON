import { useEffect, useRef, useState } from 'react';
import { CurvedLoop, type CurvedLoopBendState } from './CurvedLoop';
import { MarqueeWalkerCharacter } from './MarqueeWalkerCharacter';
import './CurvedLoop.css';

interface ResponsiveWaveConfig {
  fontSize: number;
  curveAmount: number;
  letterSpacing: number;
  edgeFade: number;
}

function getWaveConfig(width: number): ResponsiveWaveConfig {
  if (width < 640) {
    return { fontSize: 19, curveAmount: 60, letterSpacing: 1.0, edgeFade: 0.05 };
  }
  if (width < 1024) {
    return { fontSize: 22, curveAmount: 90, letterSpacing: 1.2, edgeFade: 0.14 };
  }
  return { fontSize: 26, curveAmount: 115, letterSpacing: 1.4, edgeFade: 0.14 };
}

export function HeroEnergyWave() {
  const bendStateRef = useRef<CurvedLoopBendState>({ x: 72, depth: 0, joltY: 0, crackEndX: 0 });
  const [waveConfig, setWaveConfig] = useState<ResponsiveWaveConfig>(() =>
    typeof window !== 'undefined'
      ? getWaveConfig(window.innerWidth)
      : { fontSize: 26, curveAmount: 115, letterSpacing: 1.4, edgeFade: 0.14 },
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
      {/* Localized obsidian-emerald atmospheric scrim behind left curved text & walker lane */}
      <div className="depathon-hero-wave__left-scrim" />

      {/* Compact upper-spire band: soft glow + CurvedLoop sweeping behind pillar */}
      <div className="depathon-hero-wave__band relative z-10 flex w-full max-w-none flex-col items-center">
        {/* Soft volumetric Cloak/Doomsday Green glow (kept subdued on the bright left beam) */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center overflow-hidden">
          <div
            className="h-24 w-full max-w-none rounded-full blur-2xl sm:h-28"
            style={{
              background:
                'radial-gradient(ellipse at 68% 50%, rgba(7, 200, 148, 0.14) 0%, rgba(29, 118, 28, 0.10) 42%, rgba(21, 36, 22, 0) 72%)',
            }}
          />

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
            marqueeText="TIME IS THE WEAPON ✦ INNOVATION IS THE POWER ✦ THE FUTURE IS FORGED AT DePATHON"
            shape="left-drop"
            speed={1.3}
            curveAmount={waveConfig.curveAmount}
            direction="left"
            fontSize={waveConfig.fontSize}
            fontWeight={400}
            letterSpacing={waveConfig.letterSpacing}
            separator="✦"
            separatorColor="#04FC9D"
            outline={false}
            scrollBoost={0}
            edgeFade={waveConfig.edgeFade}
            interactive={false}
            pauseOnHover={false}
            color="#E5E2D6"
            bendStateRef={bendStateRef}
          />
        </div>
      </div>

      {/* Character walking along the moving text line and sitting before the curve */}
      <div className="relative z-20 -mt-[16.666667%] aspect-[1440/240] w-full max-w-none">
        <MarqueeWalkerCharacter
          curveAmount={waveConfig.curveAmount}
          fontSize={waveConfig.fontSize}
          bendStateRef={bendStateRef}
        />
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
