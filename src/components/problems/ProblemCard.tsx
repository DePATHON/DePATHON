import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SoftwareProblemStatement } from '../../data/problemStatements';
import { CornerBracketsSvg } from './CornerBracketsSvg';

interface ProblemCardProps {
  problem: SoftwareProblemStatement;
  index: number;
  onSelect: (problem: SoftwareProblemStatement) => void;
}

export const ProblemCard: React.FC<ProblemCardProps> = ({
  problem,
  index,
  onSelect,
}) => {
  return (
    <article
      style={{ animationDelay: `${index * 55}ms` }}
      className="ps-fortress-card ps-animate-card group flex h-full flex-col justify-between p-6"
    >
      <CornerBracketsSvg accent="emerald" />

      <div>
        {/* Top metadata row: Problem ID + Software badge */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#07C894] uppercase">
            {problem.number}
          </span>
          <span className="border border-[#07C894]/35 bg-[#0A261C]/90 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold tracking-[0.18em] text-[#76FF9B] uppercase">
            SOFTWARE
          </span>
        </div>

        {/* Title */}
        <h3 className="mt-3.5 font-display text-lg leading-snug font-bold tracking-[0.04em] text-[#F5F5F5] uppercase">
          {problem.title}
        </h3>

        {/* Complete original description */}
        <p className="mt-3 text-sm leading-relaxed text-[#DBD8CC]/82">
          {problem.description}
        </p>
      </div>

      {/* Footer: Domain + View Details */}
      <div className="mt-6">
        <div className="h-px w-full bg-gradient-to-r from-[#176B45]/75 via-[#07C894]/25 to-transparent" />
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <span className="truncate font-mono-tech text-[10px] tracking-[0.12em] text-[#A7A7A7] uppercase">
            {problem.domainName}
          </span>
          <button
            type="button"
            onClick={() => onSelect(problem)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#07C894]/50 bg-[#0B291E]/85 px-3 py-1.5 font-mono-tech text-[10px] font-semibold tracking-[0.16em] text-[#76FF9B] uppercase transition-colors hover:border-[#76FF9B] hover:bg-[#176B45]/80 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894]"
          >
            VIEW DETAILS
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
