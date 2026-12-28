import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  HARDWARE_DOMAINS,
  SOFTWARE_DOMAINS,
  TOTAL_HARDWARE_PROBLEMS,
  TOTAL_SOFTWARE_PROBLEMS,
  type ProblemCategory,
} from '../../data/problemStatements';
import { CornerBracketsSvg } from './CornerBracketsSvg';

interface CategorySelectionProps {
  onSelectCategory: (category: ProblemCategory) => void;
}

function SoftwareMatrixIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-12 w-12 text-[#07C894] transition-transform duration-300 group-hover:scale-105"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.55"
        fill="rgba(7, 200, 148, 0.06)"
      />
      <polygon
        points="32,12 49,22 49,42 32,52 15,42 15,22"
        stroke="#B99A55"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <path
        d="M25 26L19 32L25 38M39 26L45 32L39 38M34 23L30 41"
        stroke="#76FF9B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HardwareCircuitIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-12 w-12 text-[#07C894] transition-transform duration-300 group-hover:scale-105"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.55"
        fill="rgba(7, 200, 148, 0.06)"
      />
      <rect
        x="22"
        y="22"
        width="20"
        height="20"
        rx="2"
        stroke="#76FF9B"
        strokeWidth="1.8"
      />
      <rect
        x="27"
        y="27"
        width="10"
        height="10"
        stroke="#B99A55"
        strokeWidth="1.2"
      />
      <path
        d="M27 15V22M37 15V22M27 42V49M37 42V49M15 27H22M15 37H22M42 27H49M42 37H49"
        stroke="#07C894"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const CategorySelection: React.FC<CategorySelectionProps> = ({
  onSelectCategory,
}) => {
  return (
    <section aria-label="Problem statement categories" className="mx-auto max-w-5xl">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        {/* A. SOFTWARE CHALLENGES */}
        <button
          type="button"
          onClick={() => onSelectCategory('software')}
          className="ps-category-panel ps-animate-panel-1 group flex cursor-pointer flex-col justify-between p-7 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] sm:p-8"
        >
          <CornerBracketsSvg accent="emerald" />

          <div>
            <div className="flex items-start justify-between gap-4">
              <SoftwareMatrixIcon />
              <span className="border border-[#B99A55]/45 bg-[#152416]/80 px-2.5 py-1 font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#B99A55] uppercase">
                TRACK // 01
              </span>
            </div>

            <p className="mt-6 font-mono-tech text-xs font-semibold tracking-[0.22em] text-[#07C894] uppercase">
              {TOTAL_SOFTWARE_PROBLEMS} PROBLEM STATEMENTS
            </p>

            <h2 className="mt-2 font-display text-2xl font-bold tracking-[0.06em] text-[#F5F5F5] uppercase sm:text-[26px]">
              SOFTWARE CHALLENGES
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#DBD8CC]/78">
              Build scalable digital platforms, intelligent prediction systems, and
              accessible software tools across {SOFTWARE_DOMAINS.length} specialized
              domains.
            </p>
          </div>

          <div className="mt-7">
            <div className="h-px w-full bg-gradient-to-r from-[#07C894]/50 via-[#176B45]/40 to-transparent" />
            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#A7A7A7] uppercase">
                {SOFTWARE_DOMAINS.length} DOMAINS &bull; PS 1–PS 5
              </span>
              <span className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#76FF9B] uppercase transition-transform duration-300 group-hover:translate-x-1">
                ENTER TRACK
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        {/* B. HARDWARE CHALLENGES */}
        <button
          type="button"
          onClick={() => onSelectCategory('hardware')}
          className="ps-category-panel ps-animate-panel-2 group flex cursor-pointer flex-col justify-between p-7 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894] sm:p-8"
        >
          <CornerBracketsSvg accent="gold" />

          <div>
            <div className="flex items-start justify-between gap-4">
              <HardwareCircuitIcon />
              <span className="border border-[#B99A55]/45 bg-[#152416]/80 px-2.5 py-1 font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#B99A55] uppercase">
                TRACK // 02
              </span>
            </div>

            <p className="mt-6 font-mono-tech text-xs font-semibold tracking-[0.22em] text-[#07C894] uppercase">
              {TOTAL_HARDWARE_PROBLEMS} PROBLEM STATEMENTS
            </p>

            <h2 className="mt-2 font-display text-2xl font-bold tracking-[0.06em] text-[#F5F5F5] uppercase sm:text-[26px]">
              HARDWARE CHALLENGES
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#DBD8CC]/78">
              Engineer low-voltage sensor prototypes, alert systems, and embedded
              monitoring models across {HARDWARE_DOMAINS.length} real-world domains.
            </p>
          </div>

          <div className="mt-7">
            <div className="h-px w-full bg-gradient-to-r from-[#B99A55]/50 via-[#176B45]/40 to-transparent" />
            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#A7A7A7] uppercase">
                {HARDWARE_DOMAINS.length} DOMAINS &bull; H01–H12
              </span>
              <span className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#76FF9B] uppercase transition-transform duration-300 group-hover:translate-x-1">
                ENTER TRACK
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
};
