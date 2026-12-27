import React from 'react';
import { ArrowRight, Check, Crown, Search, Shield, User, Users } from 'lucide-react';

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
  countLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    size: 1,
    title: 'INDIVIDUAL',
    countLabel: '01 PARTICIPANT',
    description: 'Solo operative entering the arena as Team Leader.',
    icon: User,
  },
  {
    size: 2,
    title: 'DUO',
    countLabel: '02 PARTICIPANTS',
    description: 'Team Leader paired with one tactical partner.',
    icon: Users,
  },
  {
    size: 3,
    title: 'SQUAD',
    countLabel: '03 PARTICIPANTS',
    description: 'Team Leader and two specialists across build and pitch.',
    icon: Shield,
  },
  {
    size: 4,
    title: 'FULL TEAM',
    countLabel: '04 PARTICIPANTS',
    description: 'Maximum four-warrior unit led by your Team Leader.',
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
    <section
      aria-labelledby="team-size-heading"
      className="space-y-8 font-['Space_Grotesk',var(--sans),sans-serif]"
    >
      <div className="space-y-2.5 text-center">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
          STEP 01 // SQUAD CONFIGURATION
        </p>
        <h2
          id="team-size-heading"
          className="text-2xl font-bold tracking-[0.12em] text-[#DBD8CC] uppercase sm:text-3xl"
        >
          HOW MANY WARRIORS ARE JOINING?
        </h2>
        <p className="mx-auto max-w-xl text-sm text-[#DBD8CC]/75">
          Choose your participation format.
        </p>
        <p className="mx-auto max-w-xl font-mono-tech text-[11px] tracking-[0.1em] text-[#DBD8CC]/60">
          Team Leader is included in the participant count (min 1, max 4) ·{' '}
          <span className="text-[#07C894]">₹60 TOTAL PER TEAM</span>
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="team-size-heading"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {TEAM_CARDS.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedSize === card.size;

          return (
            <button
              key={card.size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectSize(card.size)}
              className={`group relative flex h-full min-h-[228px] flex-col justify-between rounded-sm border p-5 text-left backdrop-blur-md transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] ${
                isSelected
                  ? 'border-[#07C894] bg-[#152416]/85 ring-1 ring-[#04FC9D]/40 shadow-[0_0_26px_rgba(7,200,148,0.18)]'
                  : 'border-[#585855]/50 bg-[#050606]/80 hover:-translate-y-0.5 hover:border-[#07C894]/70 hover:bg-[#152416]/45 hover:shadow-[0_0_22px_rgba(7,200,148,0.12)]'
              }`}
            >
              {/* Animated Selected Indicator */}
              <span
                aria-hidden="true"
                className={`absolute right-3.5 top-3.5 flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300 ease-out ${
                  isSelected
                    ? 'scale-100 border-[#04FC9D] bg-[#1D761C] text-[#04FC9D] shadow-[0_0_10px_rgba(4,252,157,0.45)]'
                    : 'scale-90 border-[#585855]/50 bg-[#050606]/80 text-transparent group-hover:border-[#07C894]/60'
                }`}
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>

              <div className="w-full space-y-4">
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-sm border transition-all duration-300 ease-out ${
                    isSelected
                      ? 'border-[#07C894]/80 bg-[#1D761C]/40 text-[#04FC9D]'
                      : 'border-[#78461B]/65 bg-[#050606]/90 text-[#B07D37] group-hover:border-[#07C894]/60 group-hover:text-[#07C894]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="space-y-1">
                  <div className="text-base font-bold tracking-[0.12em] text-[#DBD8CC]">
                    {card.title}
                  </div>
                  <div
                    className={`font-mono-tech text-xs font-medium tracking-[0.14em] transition-colors duration-300 ${
                      isSelected ? 'text-[#04FC9D]' : 'text-[#07C894]/90'
                    }`}
                  >
                    {card.countLabel}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#DBD8CC]/65">{card.description}</p>
              </div>

              <div className="mt-5 flex w-full items-center justify-between border-t border-[#585855]/30 pt-3">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#585855] uppercase">
                  FEE: ₹60
                </span>
                <span
                  className={`font-mono-tech text-[10px] tracking-[0.18em] uppercase transition-colors duration-300 ${
                    isSelected
                      ? 'text-[#04FC9D]'
                      : 'text-[#B07D37] group-hover:text-[#07C894]'
                  }`}
                >
                  {isSelected ? 'ACTIVE' : 'SELECT'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center justify-between gap-4 border-t border-[#585855]/30 pt-6 sm:flex-row">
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
                  className="w-full rounded-sm border border-[#585855]/55 bg-[#050606]/90 py-2 pl-8 pr-3 font-mono-tech text-xs text-[#DBD8CC] placeholder-[#585855] transition-colors duration-200 focus:border-[#07C894] focus:outline-none focus:ring-1 focus:ring-[#07C894]/30"
                />
              </div>
              <button
                type="submit"
                disabled={isLookingUp || !lookupInput.trim()}
                className="rounded-sm border border-[#78461B]/75 bg-[#050606]/90 px-3 py-2 font-mono-tech text-[11px] tracking-[0.14em] text-[#B07D37] uppercase transition-colors duration-200 hover:border-[#B07D37] hover:text-[#DBD8CC] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isLookingUp ? 'CHECKING...' : 'VIEW STATUS'}
              </button>
            </div>
            {lookupError && (
              <p role="alert" className="font-mono-tech text-[11px] text-rose-400">
                {lookupError}
              </p>
            )}
          </form>
        ) : (
          <div />
        )}

        <button
          type="button"
          disabled={!selectedSize}
          onClick={onContinue}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-sm border border-[#07C894]/70 bg-gradient-to-r from-[#152416] via-[#1D761C] to-[#152416] px-8 py-3 font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#DBD8CC] uppercase shadow-[0_0_22px_rgba(7,200,148,0.22)] transition-all duration-200 hover:border-[#04FC9D] hover:text-[#04FC9D] hover:shadow-[0_0_30px_rgba(4,252,157,0.3)] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] disabled:cursor-not-allowed disabled:border-[#585855]/40 disabled:from-[#050606] disabled:via-[#050606] disabled:to-[#050606] disabled:text-[#585855] disabled:shadow-none sm:w-auto"
        >
          <span>CONTINUE</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
