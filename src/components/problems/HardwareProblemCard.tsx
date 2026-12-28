import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { HardwareProblemStatement } from '../../data/problemStatements';
import { CornerBracketsSvg } from './CornerBracketsSvg';

interface HardwareProblemCardProps {
  problem: HardwareProblemStatement;
  index: number;
  onSelect: (problem: HardwareProblemStatement) => void;
}

export const HardwareProblemCard: React.FC<HardwareProblemCardProps> = ({
  problem,
  index,
  onSelect,
}) => {
  return (
    <article
      style={{ animationDelay: `${index * 55}ms` }}
      className="ps-fortress-card ps-animate-card group flex h-full flex-col justify-between p-6"
    >
      <CornerBracketsSvg accent="gold" />

      <div>
        {/* Top metadata row: Original H01..H12 ID + Hardware badge */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#07C894] uppercase">
            {problem.number}
          </span>
          <span className="border border-[#B99A55]/45 bg-[#1C1A10]/90 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold tracking-[0.18em] text-[#E6C77A] uppercase">
            HARDWARE
          </span>
        </div>

        {/* Title */}
        <h3 className="mt-3.5 font-display text-lg leading-snug font-bold tracking-[0.04em] text-[#F5F5F5] uppercase">
          {problem.title}
        </h3>

        {/* Clearly separated PROBLEM section */}
        <div className="mt-4 border-l-2 border-[#07C894]/70 bg-[#071510]/85 px-3.5 py-2.5">
          <p className="font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#07C894] uppercase">
            PROBLEM
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#DBD8CC]/85">
            {problem.problem}
          </p>
        </div>

        {/* Clearly separated EXPECTED SOLUTION section */}
        <div className="mt-3 border-l-2 border-[#B99A55]/75 bg-[#121610]/85 px-3.5 py-2.5">
          <p className="font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#B99A55] uppercase">
            EXPECTED SOLUTION
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#DBD8CC]/85">
            {problem.expectedSolution}
          </p>
        </div>
      </div>

      {/* Footer: Domain + View Details */}
      <div className="mt-6">
        <div className="h-px w-full bg-gradient-to-r from-[#B99A55]/55 via-[#176B45]/35 to-transparent" />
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
