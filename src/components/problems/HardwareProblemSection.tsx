import React, { useMemo, useState } from 'react';
import {
  HARDWARE_DOMAINS,
  type HardwareProblemStatement,
  type ProblemCategory,
} from '../../data/problemStatements';
import { DomainNavigation, type DomainTabItem } from './DomainNavigation';
import { HardwareProblemCard } from './HardwareProblemCard';

interface HardwareProblemSectionProps {
  onBackToCategories: () => void;
  onSwitchCategory: (category: ProblemCategory) => void;
  onSelectProblem: (problem: HardwareProblemStatement) => void;
}

export const HardwareProblemSection: React.FC<HardwareProblemSectionProps> = ({
  onBackToCategories,
  onSwitchCategory,
  onSelectProblem,
}) => {
  const [activeDomainId, setActiveDomainId] = useState<string>(
    HARDWARE_DOMAINS[0].id,
  );

  const domainTabs: DomainTabItem[] = useMemo(
    () =>
      HARDWARE_DOMAINS.map((d) => ({
        id: d.id,
        code: d.code,
        name: d.name,
        shortName: d.shortName,
        count: d.problems.length,
      })),
    [],
  );

  const activeDomain = useMemo(
    () =>
      HARDWARE_DOMAINS.find((d) => d.id === activeDomainId) ?? HARDWARE_DOMAINS[0],
    [activeDomainId],
  );

  return (
    <section aria-label="Hardware problem statements" className="mx-auto max-w-6xl">
      <DomainNavigation
        activeCategory="hardware"
        domains={domainTabs}
        activeDomainId={activeDomain.id}
        onBackToCategories={onBackToCategories}
        onSwitchCategory={onSwitchCategory}
        onSelectDomain={setActiveDomainId}
      />

      {/* Domain Header */}
      <div className="mb-6 flex flex-col gap-2 border-b border-[#176B45]/50 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[#B99A55] uppercase">
            HARDWARE DOMAIN {activeDomain.code}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-[0.05em] text-[#F5F5F5] uppercase sm:text-3xl">
            {activeDomain.name}
          </h2>
        </div>

        <span className="font-mono-tech text-xs tracking-[0.18em] text-[#07C894] uppercase">
          {activeDomain.problems.length}{' '}
          {activeDomain.problems.length === 1
            ? 'PROBLEM STATEMENT'
            : 'PROBLEM STATEMENTS'}
        </span>
      </div>

      {/* Responsive Grid: Desktop 3, Tablet 2, Mobile 1 */}
      <div
        key={activeDomain.id}
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
      >
        {activeDomain.problems.map((problem, index) => (
          <HardwareProblemCard
            key={problem.id}
            problem={problem}
            index={index}
            onSelect={onSelectProblem}
          />
        ))}
      </div>
    </section>
  );
};
