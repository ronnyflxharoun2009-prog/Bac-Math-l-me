import React from 'react';
import { Moon, Sun, Translate } from '@phosphor-icons/react';
import type { Language, SubjectConfig, Theme } from '../types/exercise';
import { getCopy } from '../i18n/translations';

interface NavbarProps {
  lang: Language;
  theme: Theme;
  subjects: SubjectConfig[];
  activeSubject: SubjectConfig;
  isLanding?: boolean;
  onSelectSubject: (id: string) => void;
  onSelectLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
}

const LANG_OPTIONS: { id: Language; label: string }[] = [
  { id: 'fr', label: 'FR' },
  { id: 'ar', label: 'AR' },
  { id: 'en', label: 'EN' },
];

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  theme,
  subjects,
  activeSubject,
  isLanding = false,
  onSelectSubject,
  onSelectLang,
  onToggleTheme,
  onGoHome,
}) => {
  const copy = getCopy(lang);
  const visibleSubjects = subjects.filter((subj) => subj.enabled);

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-zinc-200/80 bg-[#f8f8f7]/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0d0f12]/85">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex min-h-[44px] items-center gap-3 text-start focus:outline-none"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-zinc-900/10 transition-transform duration-200 group-hover:scale-[1.03] dark:bg-zinc-100">
            <img
              src="./favicon.png"
              alt={copy.brandTitle}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {copy.brandTitle}
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {activeSubject.stream[lang]}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          {/* Subject registry switcher (enabled subjects only: Mathématiques & Physique) */}
          <nav aria-label={copy.subjectLabel} className="hidden items-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-100/70 p-1 sm:flex dark:border-zinc-800 dark:bg-zinc-900/70">
            {visibleSubjects.map((subj) => {
              const isActive = !isLanding && subj.id === activeSubject.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {subj.name[lang]}
                </button>
              );
            })}
          </nav>

          {/* Language switcher (FR / AR / EN) */}
          <div
            role="group"
            aria-label="Language"
            className="inline-flex min-h-[44px] items-center gap-0.5 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Translate size={15} weight="regular" className="mx-1.5 hidden text-zinc-500 xs:block sm:block dark:text-zinc-400" />
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectLang(opt.id)}
                  className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-[44px] w-[44px] min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-all hover:border-zinc-300 hover:text-zinc-950 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white"
            aria-label={theme === 'dark' ? copy.themeToLight : copy.themeToDark}
            title={theme === 'dark' ? copy.themeToLight : copy.themeToDark}
          >
            {theme === 'dark' ? (
              <Sun size={18} weight="regular" />
            ) : (
              <Moon size={18} weight="regular" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
