import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Sparkle } from '@phosphor-icons/react';
import type { ChapterConfig, Language, SubjectConfig } from '../types/exercise';
import { InlineMath, LatexText } from './MathRenderer';
import { getCopy } from '../i18n/translations';

interface ChapterWithCount {
  chapter: ChapterConfig;
  count: number;
}

interface ChapterListProps {
  lang: Language;
  activeChapters: ChapterWithCount[];
  upcomingChapters: ChapterConfig[];
  upcomingSubjects: SubjectConfig[];
  onOpenChapter: (chapterId: string) => void;
}

interface MarqueeItem {
  key: string;
  label: string;
  badgeLatex?: string;
}

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

export const ChapterList: React.FC<ChapterListProps> = ({
  lang,
  activeChapters,
  upcomingChapters,
  upcomingSubjects,
  onOpenChapter,
}) => {
  const copy = getCopy(lang);
  const reduceMotion = useReducedMotion();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const marqueeItems = useMemo<MarqueeItem[]>(() => {
    const unitItems: MarqueeItem[] = upcomingChapters.map((u) => ({
      key: `unit-${u.id}`,
      label: u.title[lang],
      badgeLatex: u.badgeLatex,
    }));
    const subjectItems: MarqueeItem[] = upcomingSubjects.map((s) => ({
      key: `subj-${s.id}`,
      label: s.name[lang],
    }));
    return [...unitItems, ...subjectItems];
  }, [upcomingChapters, upcomingSubjects, lang]);

  return (
    <section className="space-y-10">
      <div>
        <h2 className="mb-4 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          {copy.activeChaptersHeading}
        </h2>

        <div className="grid grid-cols-1 gap-3.5">
          {activeChapters.map(({ chapter, count }, idx) => (
            <motion.button
              key={chapter.id}
              type="button"
              onClick={() => onOpenChapter(chapter.id)}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.05,
                ease: FLUID_EASE,
              }}
              className="exercise-card group flex min-h-[76px] w-full items-center justify-between gap-3 rounded-xl border border-zinc-200/90 bg-white p-4 text-start hover:border-emerald-600/35 active:scale-[0.995] sm:gap-4 sm:p-6 dark:border-zinc-800/90 dark:bg-[#13161b] dark:hover:border-emerald-500/35"
            >
              <div className="flex min-w-0 items-center gap-4">
                {/* Fixed 52px x 52px KaTeX math badge */}
                <div className="flex h-[52px] w-[52px] min-h-[52px] min-w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-700/15 bg-emerald-50/80 px-1.5 text-emerald-900 transition-colors group-hover:border-emerald-600/30 group-hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:group-hover:border-emerald-400/35">
                  <InlineMath
                    math={chapter.badgeLatex}
                    className={
                      chapter.badgeScale === 'sm'
                        ? 'text-[13px] font-medium'
                        : 'text-[15px] font-medium'
                    }
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                      {chapter.title[lang]}
                    </h3>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:bg-zinc-800/90 dark:text-zinc-300">
                      {copy.exercisesCount(count)}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    <LatexText inlineOnly text={chapter.subtitle[lang]} />
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <span className="hidden sm:inline">{copy.openChapterCta}</span>
                <ArrowIcon
                  size={16}
                  weight="regular"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                />
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Moving Marquee (Bandeau d'affichage) for Upcoming Units & Future Matières */}
      {marqueeItems.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            {copy.upcomingMarqueeHeading}
          </h2>

          <div
            className="marquee-container marquee-mask w-full max-w-full overflow-hidden rounded-xl border border-zinc-200/80 bg-white/85 py-3 shadow-xs dark:border-zinc-800/80 dark:bg-[#13161b]/85"
            aria-label={copy.upcomingMarqueeHeading}
          >
            <div dir="ltr" className="marquee-track items-center gap-4 px-2">
              {marqueeItems.map((item) => (
                <div
                  key={item.key}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border border-zinc-200/80 bg-zinc-50/90 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
                >
                  {item.badgeLatex ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-emerald-50 text-[11px] text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <InlineMath math={item.badgeLatex} />
                    </span>
                  ) : (
                    <Sparkle
                      size={14}
                      weight="regular"
                      className="shrink-0 text-emerald-700 dark:text-emerald-400"
                    />
                  )}
                  <span className="whitespace-nowrap">{item.label}</span>
                  <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {copy.upcomingBadge}
                  </span>
                </div>
              ))}

              {/* Duplicate set for seamless infinite marquee loop */}
              <div className="marquee-duplicate flex items-center gap-4" aria-hidden="true">
                {marqueeItems.map((item) => (
                  <div
                    key={`${item.key}-dup`}
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border border-zinc-200/80 bg-zinc-50/90 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
                  >
                    {item.badgeLatex ? (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-emerald-50 text-[11px] text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <InlineMath math={item.badgeLatex} />
                      </span>
                    ) : (
                      <Sparkle
                        size={14}
                        weight="regular"
                        className="shrink-0 text-emerald-700 dark:text-emerald-400"
                      />
                    )}
                    <span className="whitespace-nowrap">{item.label}</span>
                    <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                      {copy.upcomingBadge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
