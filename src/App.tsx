import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { WarningCircle } from '@phosphor-icons/react';
import {
  getEnabledChapters,
  getSubjectById,
  getUpcomingChapters,
  SUBJECTS,
} from './config/subjects';
import type { Exercise, Language, Theme } from './types/exercise';
import { getCopy } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { ChapterList } from './components/ChapterList';
import { ChapterExercisesView } from './components/ChapterExercisesView';
import { ExerciseDetailView } from './components/ExerciseDetailView';
import { CustomCursor } from './components/CustomCursor';

type ViewMode =
  | { kind: 'home' }
  | { kind: 'chapter'; chapterId: string }
  | { kind: 'exercise'; chapterId: string; exerciseId: string };

const FLUID_EASE = [0.22, 1, 0.36, 1] as const;

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem('bac-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'fr';
  return window.localStorage.getItem('bac-lang') === 'ar' ? 'ar' : 'fr';
}

export function App() {
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [activeSubjectId, setActiveSubjectId] = useState<string>('math');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<ViewMode>({ kind: 'home' });
  const [yearFilter, setYearFilter] = useState<number | 'all'>('all');
  const [subjectNumFilter, setSubjectNumFilter] = useState<1 | 2 | 'all'>('all');

  const reduceMotion = useReducedMotion();
  const copy = getCopy(lang);
  const activeSubject = useMemo(() => getSubjectById(activeSubjectId), [activeSubjectId]);
  const enabledChapters = useMemo(() => getEnabledChapters(activeSubject), [activeSubject]);
  const upcomingChapters = useMemo(() => getUpcomingChapters(activeSubject), [activeSubject]);
  const upcomingSubjects = useMemo(() => SUBJECTS.filter((s) => !s.enabled), []);

  // Sync HTML theme class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('bac-theme', theme);
  }, [theme]);

  // Sync HTML dir/lang & localStorage
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem('bac-lang', lang);
  }, [lang]);

  // Fetch static JSON data for the active subject
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(activeSubject.dataPath);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: Exercise[] = await res.json();
      const sorted = [...data].sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        if (a.subject !== b.subject) return a.subject - b.subject;
        return a.exercise_number - b.exercise_number;
      });
      setExercises(sorted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [activeSubject.dataPath]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const chaptersWithCounts = useMemo(() => {
    return enabledChapters.map((chapter) => ({
      chapter,
      count: exercises.filter((ex) => chapter.matches(ex)).length,
    }));
  }, [enabledChapters, exercises]);

  const currentChapter = useMemo(() => {
    if (view.kind === 'home') return null;
    return enabledChapters.find((c) => c.id === view.chapterId) ?? null;
  }, [view, enabledChapters]);

  const chapterExercises = useMemo(() => {
    if (!currentChapter) return [];
    return exercises.filter((ex) => currentChapter.matches(ex));
  }, [currentChapter, exercises]);

  const availableYears = useMemo(() => {
    return Array.from(new Set(chapterExercises.map((ex) => ex.year))).sort((a, b) => b - a);
  }, [chapterExercises]);

  const filteredChapterExercises = useMemo(() => {
    return chapterExercises.filter((ex) => {
      if (yearFilter !== 'all' && ex.year !== yearFilter) return false;
      if (subjectNumFilter !== 'all' && ex.subject !== subjectNumFilter) return false;
      return true;
    });
  }, [chapterExercises, yearFilter, subjectNumFilter]);

  const activeExerciseIndex = useMemo(() => {
    if (view.kind !== 'exercise') return -1;
    return filteredChapterExercises.findIndex((ex) => ex.id === view.exerciseId);
  }, [view, filteredChapterExercises]);

  const activeExercise = useMemo(() => {
    if (view.kind !== 'exercise') return null;
    if (activeExerciseIndex >= 0) return filteredChapterExercises[activeExerciseIndex];
    return exercises.find((ex) => ex.id === view.exerciseId) ?? null;
  }, [view, activeExerciseIndex, filteredChapterExercises, exercises]);

  const goToPrevExercise = useCallback(() => {
    if (view.kind !== 'exercise' || activeExerciseIndex <= 0) return;
    const prevEx = filteredChapterExercises[activeExerciseIndex - 1];
    if (prevEx) {
      setView({ kind: 'exercise', chapterId: view.chapterId, exerciseId: prevEx.id });
    }
  }, [view, activeExerciseIndex, filteredChapterExercises]);

  const goToNextExercise = useCallback(() => {
    if (
      view.kind !== 'exercise' ||
      activeExerciseIndex < 0 ||
      activeExerciseIndex >= filteredChapterExercises.length - 1
    ) {
      return;
    }
    const nextEx = filteredChapterExercises[activeExerciseIndex + 1];
    if (nextEx) {
      setView({ kind: 'exercise', chapterId: view.chapterId, exerciseId: nextEx.id });
    }
  }, [view, activeExerciseIndex, filteredChapterExercises]);

  const openChapter = (chapterId: string) => {
    setYearFilter('all');
    setSubjectNumFilter('all');
    setView({ kind: 'chapter', chapterId });
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const openExercise = (exercise: Exercise) => {
    const chapterId = view.kind === 'chapter' ? view.chapterId : enabledChapters[0]?.id ?? 'exp';
    setView({ kind: 'exercise', chapterId, exerciseId: exercise.id });
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const backToChapter = () => {
    if (view.kind === 'exercise') {
      setView({ kind: 'chapter', chapterId: view.chapterId });
    } else {
      setView({ kind: 'home' });
    }
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const goHome = () => {
    setYearFilter('all');
    setSubjectNumFilter('all');
    setView({ kind: 'home' });
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip">
      <CustomCursor />

      <Navbar
        lang={lang}
        theme={theme}
        subjects={SUBJECTS}
        activeSubject={activeSubject}
        onSelectSubject={(id) => {
          setActiveSubjectId(id);
          goHome();
        }}
        onToggleLang={() => setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onGoHome={goHome}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
              aria-busy="true"
            >
              <div className="space-y-3">
                <div className="h-9 w-72 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-5 w-full max-w-xl animate-pulse rounded-lg bg-zinc-200/80 dark:bg-zinc-800/70" />
              </div>
              <div className="space-y-3.5">
                {[1, 2, 3].map((k) => (
                  <div
                    key={k}
                    className="h-24 w-full animate-pulse rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60"
                  />
                ))}
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-md rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-[#13161b]"
            >
              <WarningCircle size={28} className="mx-auto text-rose-600 dark:text-rose-400" />
              <h2 className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {copy.errorTitle}
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{error}</p>
              <button
                type="button"
                onClick={loadData}
                className="mt-5 inline-flex h-9 items-center rounded-lg bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
              >
                {copy.errorRetry}
              </button>
            </motion.div>
          ) : view.kind === 'home' ? (
            <motion.div
              key="home-view"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease: FLUID_EASE }}
              className="space-y-12"
            >
              {/* Calm, left/start-aligned academic hero */}
              <section className="max-w-2xl space-y-3">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {activeSubject.name[lang]} · {activeSubject.yearRange}
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                  {copy.heroTitle}
                </h1>
                <p className="max-w-[60ch] text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {copy.heroDescription}
                </p>
              </section>

              {/* 3 Core Active Chapters + Moving Marquee for Upcoming Units */}
              <ChapterList
                lang={lang}
                activeChapters={chaptersWithCounts}
                upcomingChapters={upcomingChapters}
                upcomingSubjects={upcomingSubjects}
                onOpenChapter={openChapter}
              />
            </motion.div>
          ) : view.kind === 'chapter' && currentChapter ? (
            <ChapterExercisesView
              key={`chapter-${currentChapter.id}`}
              lang={lang}
              chapter={currentChapter}
              exercises={filteredChapterExercises}
              availableYears={availableYears}
              selectedYear={yearFilter}
              selectedSubjectNum={subjectNumFilter}
              onYearChange={setYearFilter}
              onSubjectNumChange={setSubjectNumFilter}
              onResetFilters={() => {
                setYearFilter('all');
                setSubjectNumFilter('all');
              }}
              onOpenExercise={openExercise}
              onBack={goHome}
            />
          ) : view.kind === 'exercise' && activeExercise ? (
            <ExerciseDetailView
              key={`exercise-shell-${currentChapter?.id ?? 'default'}`}
              lang={lang}
              subject={activeSubject}
              chapter={currentChapter}
              exercise={activeExercise}
              currentIndex={activeExerciseIndex}
              totalCount={filteredChapterExercises.length}
              onPrev={goToPrevExercise}
              onNext={goToNextExercise}
              onBack={backToChapter}
            />
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
