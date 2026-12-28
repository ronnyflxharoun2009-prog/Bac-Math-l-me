import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { Exercise, Language } from '../types/exercise';
import { getCopy } from '../i18n/translations';

interface ExerciseCardProps {
  exercise: Exercise;
  lang: Language;
  index: number;
  onOpenExercise: (exercise: Exercise) => void;
}

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

export const ExerciseCard: React.FC<ExerciseCardProps> = React.memo(
  ({ exercise, lang, index, onOpenExercise }) => {
    const copy = getCopy(lang);
    const reduceMotion = useReducedMotion();
    const idBadge = copy.idCardBadge(
      exercise.year,
      exercise.subject,
      exercise.display_exercise_number ?? exercise.exercise_number
    );

    return (
      <motion.button
        type="button"
        onClick={() => onOpenExercise(exercise)}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.35,
          delay: Math.min(index * 0.03, 0.25),
          ease: FLUID_EASE,
        }}
        className="exercise-card group flex min-h-[68px] w-full items-center justify-center rounded-xl border border-zinc-200/90 bg-white p-4 text-center hover:border-emerald-600/40 active:scale-[0.985] sm:p-6 dark:border-zinc-800/90 dark:bg-[#13161b] dark:hover:border-emerald-500/40"
      >
        <span className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-50 px-3.5 py-1.5 font-mono text-sm font-semibold tracking-tight text-zinc-900 transition-colors group-hover:border-emerald-600/35 group-hover:bg-emerald-50/70 group-hover:text-emerald-900 dark:border-zinc-700/80 dark:bg-zinc-900/90 dark:text-zinc-100 dark:group-hover:border-emerald-500/40 dark:group-hover:bg-emerald-950/60 dark:group-hover:text-emerald-300">
          {idBadge}
        </span>
      </motion.button>
    );
  }
);

ExerciseCard.displayName = 'ExerciseCard';
