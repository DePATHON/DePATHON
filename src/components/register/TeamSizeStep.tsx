import React from 'react';
import { ArrowRight, Shield, User, Users, Crown, Search } from 'lucide-react';

export type TeamSizeOption = 1 | 2 | 3 | 4;

interface TeamSizeStepProps {
  selectedSize: TeamSizeOption | null;
  onSelectSize: (size: TeamSizeOption) => void;
  onContinue: () => void;
  onLookupId?: (idOrNumber: string) => void;
  lookupError?: string | null;
  isLookingUp?: boolean;
}

const TEAM_CARDS: {
  size: TeamSizeOption;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    size: 1,
    title: 'INDIVIDUAL',
    subtitle: '1 Participant',
    description: 'Enter the arena solo and command every decision.',
    icon: User,
  },
  {
    size: 2,
    title: 'DUO',
    subtitle: '2 Participants',
    description: 'Two builders aligned in strategy and execution.',
    icon: Users,
  },
  {
    size: 3,
    title: 'SQUAD',
    subtitle: '3 Participants',
    description: 'Balanced tactical unit across code, design, and pitch.',
    icon: Shield,
  },
  {
    size: 4,
    title: 'FULL TEAM',
    subtitle: '4 Participants',
    description: 'Maximum firepower for full-scale hackathon warfare.',
    icon: Crown,
  },
];

export const TeamSizeStep: React.FC<TeamSizeStepProps> = ({
  selectedSize,
  onSelectSize,
  onContinue,
  onLookupId,
  lookupError,
  isLookingUp,
}) => {
  const [lookupInput, setLookupInput] = React.useState('');

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupInput.trim() && onLookupId) {
      onLookupId(lookupInput.trim());
    }
  };

  return (
    <section aria-labelledby="team-size-heading" className="space-y-8">
      <div className="space-y-2 text-center">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
          STEP 01 // SQUAD CONFIGURATION
        </p>
        <h2
          id="team-size-heading"
          className="font-display text-xl font-semibold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-2xl"
        >
          HOW MANY PARTICIPANTS ARE IN YOUR TEAM?
        </h2>
        <p className="mx-auto max-w-xl text-sm text-[#DBD8CC]/70">
          Select your squad size. Registration fee remains{' '}
          <span className="font-mono-tech font-medium text-[#04FC9D]">₹60 TOTAL PER TEAM</span>{' '}
          regardless of 1–4 participants.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM_CARDS.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedSize === card.size;

          return (
            <button
              key={card.size}
              type="button"
              onClick={() => onSelectSize(card.size)}
              aria-pressed={isSelected}
              className={`group relative flex flex-col items-start justify-between rounded-sm border p-5 text-left backdrop-blur-md transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#04FC9D] ${
                isSelected
                  ? 'scale-[1.01] border-[#04FC9D] bg-[#152416]/90 shadow-[0_0_28px_rgba(4,252,157,0.18)]'
                  : 'border-[#585855]/45 bg-[#050606]/80 hover:-translate-y-0.5 hover:border-[#07C894]/70 hover:bg-[#152416]/45 hover:shadow-[0_0_20px_rgba(7,200,148,0.12)]'
              }`}
            >
              {/* Top corner accent */}
              <span
                aria-hidden="true"
                className={`absolute right-3 top-3 h-2 w-2 rounded-full transition-all duration-300 ${
                  isSelected
                    ? 'bg-[#04FC9D] shadow-[0_0_10px_#04FC9D]'
                    : 'bg-[#585855]/40 group-hover:bg-[#07C894]/70'
                }`}
              />

              <div className="w-full space-y-4">
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-sm border transition-colors duration-300 ${
                    isSelected
                      ? 'border-[#04FC9D]/70 bg-[#1D761C]/35 text-[#04FC9D]'
                      : 'border-[#78461B]/60 bg-[#050606]/90 text-[#B07D37] group-hover:border-[#07C894]/50 group-hover:text-[#07C894]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div>
                  <div className="font-display text-base font-semibold tracking-[0.12em] text-[#DBD8CC]">
                    {card.title}
                  </div>
                  <div
                    className={`mt-0.5 font-mono-tech text-xs tracking-wider ${
                      isSelected ? 'text-[#04FC9D]' : 'text-[#07C894]'
                    }`}
                  >
                    {card.title} – {card.subtitle}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#DBD8CC]/65">{card.description}</p>
              </div>

              <div className="mt-5 flex w-full items-center justify-between border-t border-[#585855]/25 pt-3">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#585855] uppercase">
                  FEE: ₹60
                </span>
                <span
                  className={`font-mono-tech text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    isSelected
                      ? 'text-[#04FC9D]'
                      : 'text-[#B07D37] group-hover:text-[#07C894]'
                  }`}
                >
                  {isSelected ? 'SELECTED' : 'SELECT'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center justify-between gap-4 border-t border-[#585855]/25 pt-6 sm:flex-row">
        {onLookupId ? (
          <form onSubmit={handleLookupSubmit} className="flex w-full flex-col gap-1.5 sm:w-auto">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#585855]" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Already registered? DEP-2026-XXXX"
                  aria-label="Lookup existing registration ID"
                  className="w-full rounded-sm border border-[#585855]/50 bg-[#050606]/90 py-2 pl-8 pr-3 font-mono-tech text-xs text-[#DBD8CC] placeholder-[#585855] transition-colors focus:border-[#07C894] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isLookingUp || !lookupInput.trim()}
                className="rounded-sm border border-[#78461B]/70 bg-[#050606]/90 px-3 py-2 font-mono-tech text-[11px] tracking-[0.14em] text-[#B07D37] uppercase transition-colors hover:border-[#B07D37] hover:text-[#DBD8CC] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isLookingUp ? 'CHECKING...' : 'VIEW STATUS'}
              </button>
            </div>
            {lookupError && (
              <p className="font-mono-tech text-[11px] text-rose-400">{lookupError}</p>
            )}
          </form>
        ) : (
          <div />
        )}

        <button
          type="button"
          disabled={!selectedSize}
          onClick={onContinue}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-[#07C894]/70 bg-gradient-to-r from-[#152416] via-[#1D761C]/80 to-[#152416] px-7 py-3 font-mono-tech text-xs font-medium tracking-[0.2em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.3)] disabled:cursor-not-allowed disabled:border-[#585855]/40 disabled:from-[#050606] disabled:to-[#050606] disabled:text-[#585855] disabled:shadow-none sm:w-auto"
        >
          <span>CONTINUE TO DETAILS</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
