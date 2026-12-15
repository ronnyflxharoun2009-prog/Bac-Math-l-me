import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import type { ChapterConfig, Exercise, Language } from '../types/exercise';
import { getCopy } from '../i18n/translations';
import { InlineMath, LatexText } from './MathRenderer';
import { ExerciseCard } from './ExerciseCard';

interface ChapterExercisesViewProps {
  lang: Language;
  chapter: ChapterConfig;
  exercises: Exercise[];
  availableYears: number[];
  hasSubjectSplit: boolean;
  selectedYear: number | 'all';
  selectedSubjectNum: 1 | 2 | 'all';
  onYearChange: (year: number | 'all') => void;
  onSubjectNumChange: (subj: 1 | 2 | 'all') => void;
  onResetFilters: () => void;
  onOpenExercise: (exercise: Exercise) => void;
  onBack: () => void;
}

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

export const ChapterExercisesView: React.FC<ChapterExercisesViewProps> = ({
  lang,
  chapter,
  exercises,
  availableYears,
  hasSubjectSplit,
  selectedYear,
  selectedSubjectNum,
  onYearChange,
  onSubjectNumChange,
  onResetFilters,
  onOpenExercise,
  onBack,
}) => {
  const copy = getCopy(lang);
  const reduceMotion = useReducedMotion();
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: FLUID_EASE }}
      className="space-y-8"
    >
      {/* Top navigation & filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-xs transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#13161b] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white"
        >
          <BackIcon size={16} weight="regular" />
          <span>{copy.backToChapters}</span>
        </button>

        <div className={hasSubjectSplit ? 'grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center' : 'flex items-center'}>
          <select
            aria-label={copy.allYears}
            value={selectedYear}
            onChange={(e) =>
              onYearChange(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="min-h-[44px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 shadow-xs focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#13161b] dark:text-zinc-200"
          >
            <option value="all">{copy.allYears}</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr > 0 ? yr : copy.undatedYear}
              </option>
            ))}
          </select>

          {hasSubjectSplit && (
            <select
              aria-label={copy.allSubjects}
              value={selectedSubjectNum}
              onChange={(e) =>
                onSubjectNumChange(
                  e.target.value === 'all' ? 'all' : (Number(e.target.value) as 1 | 2)
                )
              }
              className="min-h-[44px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 shadow-xs focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#13161b] dark:text-zinc-200"
            >
              <option value="all">{copy.allSubjects}</option>
              <option value="1">{copy.subject1}</option>
              <option value="2">{copy.subject2}</option>
            </select>
          )}
        </div>
      </div>

      {/* Chapter header */}
      <header className="flex items-center gap-4 border-b border-zinc-200/80 pb-6 dark:border-zinc-800/80">
        <div className="flex h-[52px] w-[52px] min-h-[52px] min-w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-700/15 bg-emerald-50/80 px-1.5 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-950/50 dark:text-emerald-300">
          <InlineMath
            math={chapter.badgeLatex}
            className={
              chapter.badgeScale === 'sm' ? 'text-[13px] font-medium' : 'text-[15px] font-medium'
            }
          />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {chapter.title[lang]}
            </h1>
            <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {copy.exercisesCount(exercises.length)}
            </span>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            <LatexText inlineOnly text={chapter.subtitle[lang]} />
          </p>
        </div>
      </header>

      {/* One Exercise Per Card Grid */}
      {exercises.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-[#13161b]">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{copy.emptyTitle}</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{copy.emptyDesc}</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex h-8 items-center rounded-lg border border-zinc-200 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {copy.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((ex, idx) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              lang={lang}
              index={idx}
              onOpenExercise={onOpenExercise}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};
