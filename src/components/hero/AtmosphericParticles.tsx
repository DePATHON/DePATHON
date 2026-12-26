interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  opacity: number;
  tone: 'gold' | 'emerald';
}

const PARTICLES: ParticleSpec[] = [
  { id: 1, left: '12%', top: '22%', size: 3, opacity: 0.35, tone: 'gold' },
  { id: 2, left: '24%', top: '68%', size: 2, opacity: 0.25, tone: 'emerald' },
  { id: 3, left: '34%', top: '18%', size: 2, opacity: 0.28, tone: 'gold' },
  { id: 4, left: '42%', top: '78%', size: 3, opacity: 0.22, tone: 'gold' },
  { id: 5, left: '58%', top: '15%', size: 2, opacity: 0.3, tone: 'emerald' },
  { id: 6, left: '66%', top: '74%', size: 3, opacity: 0.32, tone: 'gold' },
  { id: 7, left: '78%', top: '28%', size: 2, opacity: 0.26, tone: 'gold' },
  { id: 8, left: '86%', top: '62%', size: 3, opacity: 0.24, tone: 'emerald' },
  { id: 9, left: '16%', top: '46%', size: 2, opacity: 0.2, tone: 'gold' },
  { id: 10, left: '82%', top: '44%', size: 2, opacity: 0.24, tone: 'gold' },
  { id: 11, left: '48%', top: '34%', size: 2, opacity: 0.16, tone: 'emerald' },
  { id: 12, left: '30%', top: '42%', size: 2, opacity: 0.18, tone: 'gold' },
  { id: 13, left: '70%', top: '52%', size: 2, opacity: 0.18, tone: 'emerald' },
  { id: 14, left: '52%', top: '84%', size: 2, opacity: 0.26, tone: 'gold' },
];

interface AtmosphericParticlesProps {
  prefersReducedMotion: boolean;
}

/**
 * Restrained foreground atmospheric dust/ember motes for 3D parallax depth separation.
 */
export function AtmosphericParticles({
  prefersReducedMotion,
}: AtmosphericParticlesProps) {
  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      {PARTICLES.map((particle) => (
        <span
          key={particle.id}
          style={{
            left: particle.left,
            top: particle.top,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            backgroundColor: particle.tone === 'gold' ? '#B99A55' : '#2D6B45',
            boxShadow:
              particle.tone === 'gold'
                ? '0 0 8px rgba(185, 154, 85, 0.45)'
                : '0 0 8px rgba(23, 59, 36, 0.6)',
          }}
          className="absolute rounded-full"
        />
      ))}
    </div>
  );
}

