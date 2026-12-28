import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CaretLeft,
  CaretRight,
  Eye,
  EyeSlash,
  Image as ImageIcon,
  Printer,
} from '@phosphor-icons/react';
import type { ChapterConfig, Exercise, Language, SubjectConfig } from '../types/exercise';
import { resolveAssetUrl } from '../utils/exerciseHelpers';
import { resolveCleanPdfUrl } from '../config/assets';
import { LatexText } from './MathRenderer';
import { PdfReader } from './PdfReader';
import { getCopy } from '../i18n/translations';

interface ExerciseDetailViewProps {
  lang: Language;
  subject: SubjectConfig;
  chapter: ChapterConfig | null;
  exercise: Exercise;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
}

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

export const ExerciseDetailView: React.FC<ExerciseDetailViewProps> = ({
  lang,
  subject,
  chapter,
  exercise,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  onBack,
}) => {
  const copy = getCopy(lang);
  const reduceMotion = useReducedMotion();
  const [showSolution, setShowSolution] = useState(false);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < totalCount - 1;
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const PrevIcon = lang === 'ar' ? CaretRight : CaretLeft;
  const NextIcon = lang === 'ar' ? CaretLeft : CaretRight;
  const isMathPdfMode = !exercise.is_physics && subject.id === 'math';
  const exercisePdfUrl = isMathPdfMode
    ? resolveCleanPdfUrl(
        exercise.clean_pdf_url,
        exercise.clean_pdf_file ?? `${exercise.id}.pdf`,
        exercise.year
      )
    : null;
  const correctionPdfUrl =
    isMathPdfMode && exercise.has_correction
      ? resolveCleanPdfUrl(
          exercise.clean_correction_pdf_url,
          exercise.clean_correction_pdf_file ?? `${exercise.id}-corr.pdf`,
          exercise.year
        )
      : null;

  const displayExNum = exercise.display_exercise_number ?? exercise.exercise_number;
  const figurePaths = exercise.figure_images?.filter(Boolean) ?? [];
  const idBadge = copy.idCardBadge(exercise.year, exercise.subject, displayExNum);
  const hasSolution = Boolean(exercise.solution_latex?.trim());
  const cleanedStatement = exercise.statement_latex.trim();
  const hasReadableStatement =
    cleanedStatement.length > 0 && !/^www\.deepbac\.com$/i.test(cleanedStatement);

  // Reset solution toggle and scroll to top smoothly whenever switching exercises
  useEffect(() => {
    setShowSolution(false);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [exercise.id, reduceMotion]);

  // Desktop keyboard ArrowLeft / ArrowRight navigation (respecting LTR / RTL)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (lang === 'ar') {
          if (hasNext) {
            e.preventDefault();
            onNext();
          }
        } else if (hasPrev) {
          e.preventDefault();
          onPrev();
        }
      } else if (e.key === 'ArrowRight') {
        if (lang === 'ar') {
          if (hasPrev) {
            e.preventDefault();
            onPrev();
          }
        } else if (hasNext) {
          e.preventDefault();
          onNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lang, hasPrev, hasNext, onPrev, onNext]);

  return (
    <div className="space-y-4 pb-20 sm:space-y-6 sm:pb-0">
      {/* Sticky Top Header Controls (near-full-width on mobile, rounded toolbar on desktop) */}
      <div className="no-print sticky top-16 z-30 -mx-4 border-y border-zinc-200/90 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md sm:mx-0 sm:top-20 sm:rounded-xl sm:border sm:p-3 dark:border-zinc-800 dark:bg-[#13161b]/95">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <BackIcon size={16} weight="regular" />
            <span className="hidden xs:inline sm:inline">{copy.backToExercises}</span>
          </button>

          {/* Desktop Prev / Position / Next Controls */}
          {totalCount > 1 && (
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label={copy.prevExercise}
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600"
              >
                <PrevIcon size={14} weight="bold" />
                <span>{copy.prevExercise}</span>
              </button>

              <span className="px-2 font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {currentIndex + 1} / {totalCount}
              </span>

              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                aria-label={copy.nextExercise}
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600"
              >
                <span>{copy.nextExercise}</span>
                <NextIcon size={14} weight="bold" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Official Solution Switch */}
            {hasSolution && (
              <button
                type="button"
                role="switch"
                aria-checked={showSolution}
                onClick={() => setShowSolution((prev) => !prev)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-all active:scale-[0.98] ${
                  showSolution
                    ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                }`}
              >
                {showSolution ? (
                  <EyeSlash size={16} weight="regular" />
                ) : (
                  <Eye size={16} weight="regular" />
                )}
                <span className="sm:hidden">
                  {showSolution ? copy.hideSolutionShort : copy.showSolutionShort}
                </span>
                <span className="hidden sm:inline">
                  {showSolution ? copy.hideSolution : copy.showSolution}
                </span>
              </button>
            )}

            {/* Print / Save as PDF */}
            <button
              type="button"
              onClick={() => window.print()}
              aria-label={copy.printSheet}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg bg-zinc-900 px-3.5 text-xs font-medium whitespace-nowrap text-white transition-all hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              <Printer size={16} weight="regular" />
              <span className="hidden md:inline">{copy.printSheet}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Focused Single-Exercise Printable Sheet (near-full-screen on mobile, A4 sheet on desktop) */}
      <AnimatePresence mode="wait">
        <motion.article
          key={exercise.id}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.35, ease: FLUID_EASE }}
          className="print-sheet print-exercise -mx-4 mb-8 border-y border-zinc-200/90 bg-white px-4 py-6 shadow-md sm:mx-auto sm:max-w-6xl sm:rounded-xl sm:border sm:p-10 md:p-12 dark:border-zinc-800 dark:bg-[#13161b]"
        >
          {/* Header */}
          <header className="mb-6 border-b border-zinc-200 pb-5 sm:mb-8 sm:pb-6 dark:border-zinc-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {subject.stream[lang]} · {chapter ? chapter.title[lang] : subject.name[lang]}
                </p>
                <h1 className="font-mono text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                  {idBadge}
                </h1>
              </div>
              <span className="rounded-lg bg-zinc-100 px-3 py-1.5 font-mono text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {copy.exerciseHeaderMeta(displayExNum, exercise.points)}
              </span>
            </div>
          </header>

          {isMathPdfMode ? (
            <PdfReader
              lang={lang}
              exerciseId={exercise.id}
              exercisePdfUrl={exercisePdfUrl}
              correctionPdfUrl={correctionPdfUrl}
              hasCorrection={Boolean(exercise.has_correction)}
            />
          ) : (
            <>
              {/* Formatted Problem Statement (RTL + LTR KaTeX math with horizontal scroll protection) */}
              {hasReadableStatement && (
            <div
              dir="rtl"
              className="font-arabic max-w-full overflow-x-hidden text-[16px] leading-[1.85] text-zinc-900 sm:text-[17px] dark:text-zinc-100"
            >
              <LatexText text={exercise.statement_latex} />
            </div>
          )}

          {/* Locked, Non-Downloadable, Non-Expandable Figures */}
          {exercise.has_figure && (
            <div className={`exercise-figure ${hasReadableStatement ? 'mt-6' : ''} select-none space-y-3`}>
              {figurePaths.length > 0 ? (
                <>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {copy.graphsBelowNote}
                  </p>
                  <div
                    className={`grid grid-cols-1 gap-4 ${
                      figurePaths.length > 1 ? 'sm:grid-cols-2' : ''
                    }`}
                  >
                  {figurePaths.map((imgRel) => (
                    <figure
                      key={imgRel}
                      onContextMenu={(e) => e.preventDefault()}
                      className="select-none overflow-hidden rounded-lg border border-zinc-200 bg-white p-2.5 dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <img
                        src={resolveAssetUrl(subject, imgRel)}
                        alt={`${idBadge} figure`}
                        loading="lazy"
                        draggable={false}
                        onDragStart={(e) => e.preventDefault()}
                        onContextMenu={(e) => e.preventDefault()}
                        className="pointer-events-none h-auto max-w-full select-none rounded-md object-contain"
                      />
                    </figure>
                  ))}
                  </div>
                </>
              ) : (
                <div className="flex select-none items-center gap-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400">
                  <ImageIcon size={15} weight="regular" />
                  <span>{copy.figureAttachedNote}</span>
                </div>
              )}
            </div>
          )}

          {/* Official Solution */}
          <AnimatePresence initial={false}>
            {hasSolution && showSolution && (
              <motion.section
                key={`sol-${exercise.id}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.35, ease: FLUID_EASE }}
                className="print-solution mt-8 rounded-xl border border-emerald-700/15 border-s-4 border-s-emerald-700 bg-emerald-50/40 p-4 sm:p-6 dark:border-emerald-400/20 dark:border-s-emerald-400 dark:bg-emerald-950/20"
              >
                <p className="print-avoid-break mb-4 text-xs font-semibold tracking-wide text-emerald-800 dark:text-emerald-300">
                  {copy.officialSolutionTitle}
                </p>
                <div
                  dir="rtl"
                  className="font-arabic max-w-full overflow-x-hidden text-[14.5px] leading-[1.85] text-zinc-800 sm:text-[15px] dark:text-zinc-200"
                >
                  <LatexText text={exercise.solution_latex ?? ''} />
                </div>
              </motion.section>
            )}
          </AnimatePresence>
            </>
          )}
        </motion.article>
      </AnimatePresence>

      {/* Mobile Sticky Bottom Thumb Bar for Previous / Next Navigation */}
      {totalCount > 1 && (
        <nav
          aria-label="Exercise navigation"
          className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200/90 bg-white/95 px-3 py-2 backdrop-blur-md sm:hidden dark:border-zinc-800 dark:bg-[#13161b]/95"
        >
          <div className="mx-auto flex max-w-md items-center justify-between gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <PrevIcon size={15} weight="bold" />
              <span>{copy.prevExercise}</span>
            </button>

            <span className="shrink-0 px-2 font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {currentIndex + 1} / {totalCount}
            </span>

            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <span>{copy.nextExercise}</span>
              <NextIcon size={15} weight="bold" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};
