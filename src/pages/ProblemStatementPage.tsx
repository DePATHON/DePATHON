import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import '../styles/register.css';
import '../styles/problemStatements.css';
import { triggerCloudTransition } from '../animations/cloudDissolveShader';
import { CategorySelection } from '../components/problems/CategorySelection';
import { HardwareProblemSection } from '../components/problems/HardwareProblemSection';
import { ProblemDetailModal } from '../components/problems/ProblemDetailModal';
import { SoftwareProblemSection } from '../components/problems/SoftwareProblemSection';
import { DoomsdayBackdrop } from '../components/register/DoomsdayBackdrop';
import {
  TOTAL_PROBLEMS,
  type ProblemCategory,
  type ProblemStatement,
} from '../data/problemStatements';
import { navigate } from '../utils/navigation';

export function ProblemStatementPage() {
  const [selectedCategory, setSelectedCategory] = useState<ProblemCategory | null>(
    null,
  );
  const [activeProblem, setActiveProblem] = useState<ProblemStatement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [selectedCategory]);

  const handleReturnHome = useCallback(() => {
    triggerCloudTransition({
      variant: 'emerald-teal',
      onMidpoint: () => navigate('/'),
    });
  }, []);

  const handleSelectCategory = useCallback((category: ProblemCategory) => {
    setSelectedCategory(category);
  }, []);

  const handleBackToCategories = useCallback(() => {
    setSelectedCategory(null);
  }, []);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#050606] text-[#F5F5F5]">
      <DoomsdayBackdrop />

      {/* Top Navigation Strip */}
      <header className="relative z-10 border-b border-[#176B45]/40 bg-[#050606]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={handleReturnHome}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#176B45]/75 bg-[#081410]/90 px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-[#DBD8CC] uppercase transition-colors hover:border-[#07C894] hover:text-[#76FF9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            RETURN TO PORTAL
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono-tech text-[10px] tracking-[0.2em] text-[#B99A55] uppercase sm:inline">
              {TOTAL_PROBLEMS} VERIFIED CHALLENGES
            </span>
            <img
              src="/images/depathon-logo.png"
              alt="DePATHON"
              className="h-7 w-auto object-contain"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14 lg:px-8">
        {/* Hero Heading */}
        <div className="ps-animate-header mx-auto mb-12 max-w-3xl text-center">
          <p className="font-mono-tech text-xs font-semibold tracking-[0.28em] text-[#07C894] uppercase">
            DEPATHON
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-5xl">
            PROBLEM STATEMENTS
          </h1>
          <div className="mx-auto mt-4 h-px w-36 bg-gradient-to-r from-transparent via-[#B99A55]/75 to-transparent" />
          <p className="mt-4 text-sm leading-relaxed text-[#DBD8CC]/80 sm:text-base">
            Explore real-world challenges across multiple domains and develop
            innovative solutions through technology, engineering and creativity.
          </p>
        </div>

        {/* Category Landing OR Selected Track */}
        {selectedCategory === null && (
          <CategorySelection onSelectCategory={handleSelectCategory} />
        )}

        {selectedCategory === 'software' && (
          <SoftwareProblemSection
            onBackToCategories={handleBackToCategories}
            onSwitchCategory={handleSelectCategory}
            onSelectProblem={setActiveProblem}
          />
        )}

        {selectedCategory === 'hardware' && (
          <HardwareProblemSection
            onBackToCategories={handleBackToCategories}
            onSwitchCategory={handleSelectCategory}
            onSelectProblem={setActiveProblem}
          />
        )}
      </main>

      <ProblemDetailModal
        problem={activeProblem}
        onClose={() => setActiveProblem(null)}
      />
    </div>
  );
}
