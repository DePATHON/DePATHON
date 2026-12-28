import React from 'react';
import { ArrowLeft, ChevronDown, Cpu, Terminal } from 'lucide-react';
import type { ProblemCategory } from '../../data/problemStatements';

export interface DomainTabItem {
  id: string;
  code: string;
  name: string;
  shortName: string;
  count: number;
}

interface DomainNavigationProps {
  activeCategory: ProblemCategory;
  domains: DomainTabItem[];
  activeDomainId: string;
  onBackToCategories: () => void;
  onSwitchCategory: (category: ProblemCategory) => void;
  onSelectDomain: (domainId: string) => void;
}

export const DomainNavigation: React.FC<DomainNavigationProps> = ({
  activeCategory,
  domains,
  activeDomainId,
  onBackToCategories,
  onSwitchCategory,
  onSelectDomain,
}) => {
  return (
    <div className="mb-8 space-y-5">
      {/* Top control bar: BACK TO CATEGORIES + SOFTWARE / HARDWARE switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBackToCategories}
          className="inline-flex w-fit cursor-pointer items-center gap-2 border border-[#176B45]/75 bg-[#081410]/85 px-3.5 py-2 font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors hover:border-[#07C894] hover:text-[#76FF9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          BACK TO CATEGORIES
        </button>

        <div
          role="tablist"
          aria-label="Challenge category"
          className="inline-flex w-full border border-[#176B45]/70 bg-[#060D0B]/90 p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'software'}
            onClick={() => onSwitchCategory('software')}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 py-2 font-mono-tech text-[11px] font-semibold tracking-[0.18em] uppercase transition-all sm:flex-initial ${
              activeCategory === 'software'
                ? 'border border-[#07C894]/80 bg-[#0E3527] text-[#76FF9B] shadow-[0_0_14px_rgba(7,200,148,0.18)]'
                : 'border border-transparent text-[#A7A7A7] hover:text-[#F5F5F5]'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            SOFTWARE
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'hardware'}
            onClick={() => onSwitchCategory('hardware')}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 py-2 font-mono-tech text-[11px] font-semibold tracking-[0.18em] uppercase transition-all sm:flex-initial ${
              activeCategory === 'hardware'
                ? 'border border-[#07C894]/80 bg-[#0E3527] text-[#76FF9B] shadow-[0_0_14px_rgba(7,200,148,0.18)]'
                : 'border border-transparent text-[#A7A7A7] hover:text-[#F5F5F5]'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            HARDWARE
          </button>
        </div>
      </div>

      {/* Mobile Domain Dropdown */}
      <div className="md:hidden">
        <label
          htmlFor="ps-mobile-domain-select"
          className="mb-1.5 block font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#07C894] uppercase"
        >
          DOMAIN SELECTOR
        </label>
        <div className="relative">
          <select
            id="ps-mobile-domain-select"
            value={activeDomainId}
            onChange={(e) => onSelectDomain(e.target.value)}
            className="w-full appearance-none border border-[#176B45]/80 bg-[#081410] py-2.5 pr-10 pl-3.5 font-mono-tech text-xs font-medium tracking-[0.06em] text-[#F5F5F5] focus:border-[#07C894] focus:outline-none"
          >
            {domains.map((domain) => (
              <option key={domain.id} value={domain.id}>
                {domain.code}. {domain.name} ({domain.count})
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#07C894]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Desktop / Tablet Horizontal Domain Selector */}
      <div className="hidden md:block">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono-tech text-[10px] font-semibold tracking-[0.22em] text-[#07C894]/90 uppercase">
            DOMAIN SELECTOR
          </span>
          <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#B99A55]/85 uppercase">
            {domains.length} DOMAINS
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Problem statement domains"
          className="ps-no-scrollbar grid grid-cols-5 gap-2.5"
        >
          {domains.map((domain) => {
            const isActive = domain.id === activeDomainId;
            return (
              <button
                key={domain.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectDomain(domain.id)}
                className={`group flex cursor-pointer flex-col justify-between border p-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] ${
                  isActive
                    ? 'border-[#07C894] bg-[#0B251C] shadow-[inset_0_0_20px_rgba(7,200,148,0.12),0_0_16px_rgba(7,200,148,0.12)]'
                    : 'border-[#176B45]/50 bg-[#07110E]/80 hover:border-[#36B878]/75 hover:bg-[#0A1A14]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-tech text-[10px] font-semibold tracking-[0.2em] ${
                      isActive ? 'text-[#76FF9B]' : 'text-[#B99A55]/80'
                    }`}
                  >
                    {domain.code}
                  </span>
                  <span
                    className={`border px-1.5 py-0.5 font-mono-tech text-[9px] font-semibold tracking-[0.12em] ${
                      isActive
                        ? 'border-[#07C894]/60 bg-[#07C894]/15 text-[#76FF9B]'
                        : 'border-[#176B45]/45 text-[#A7A7A7]'
                    }`}
                  >
                    {domain.count} PS
                  </span>
                </div>

                <span
                  className={`mt-2 line-clamp-2 text-xs leading-snug font-medium ${
                    isActive ? 'text-[#F5F5F5]' : 'text-[#DBD8CC]/75 group-hover:text-[#F5F5F5]'
                  }`}
                >
                  {domain.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
