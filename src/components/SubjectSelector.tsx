import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Sparkle } from '@phosphor-icons/react';
import type { Language, SubjectConfig } from '../types/exercise';
import { getCopy } from '../i18n/translations';
import { InlineMath } from './MathRenderer';

interface SubjectSelectorProps {
  lang: Language;
  subjects: SubjectConfig[];
  upcomingSubjects: SubjectConfig[];
  onSelectSubject: (subjectId: string) => void;
}

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

export const SubjectSelector: React.FC<SubjectSelectorProps> = ({
  lang,
  subjects,
  upcomingSubjects,
  onSelectSubject,
}) => {
  const copy = getCopy(lang);
  const reduceMotion = useReducedMotion();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="space-y-10">
      <div>
        <h2 className="mb-4 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          {copy.chooseSubjectHeading}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {subjects.map((subj, idx) => {
            const unitCount = subj.chapters.filter((c) => c.enabled).length;
            return (
              <motion.button
                key={subj.id}
                type="button"
                onClick={() => onSelectSubject(subj.id)}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: FLUID_EASE,
                }}
                className="exercise-card group flex min-h-[148px] w-full flex-col justify-between gap-5 rounded-xl border border-zinc-200/90 bg-white p-5 text-start hover:border-emerald-600/35 active:scale-[0.995] sm:p-6 dark:border-zinc-800/90 dark:bg-[#13161b] dark:hover:border-emerald-500/35"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-[52px] w-[52px] min-h-[52px] min-w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-700/15 bg-emerald-50/80 px-1.5 text-emerald-900 transition-colors group-hover:border-emerald-600/30 group-hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:group-hover:border-emerald-400/35">
                    <InlineMath
                      math={subj.badgeLatex ?? subj.code}
                      className="text-[15px] font-medium"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:bg-zinc-800/90 dark:text-zinc-300">
                      {subj.yearRange}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {copy.unitsCount(unitCount)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {subj.name[lang]}
                  </h3>
                  {subj.description && (
                    <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {subj.description[lang]}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs font-medium dark:border-zinc-800/80">
                  <span className="text-zinc-500 dark:text-zinc-400">{subj.stream[lang]}</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <span>{copy.openSubjectCta}</span>
                    <ArrowIcon
                      size={15}
                      weight="regular"
                      className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {upcomingSubjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {copy.upcomingMarqueeHeading}:
          </span>
          {upcomingSubjects.map((s) => (
            <span
              key={s.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-[#13161b] dark:text-zinc-400"
            >
              <Sparkle size={13} weight="regular" className="text-emerald-700 dark:text-emerald-400" />
              <span>{s.name[lang]}</span>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                {copy.upcomingBadge}
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
};
