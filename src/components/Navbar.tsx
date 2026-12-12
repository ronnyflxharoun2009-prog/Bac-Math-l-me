import React from 'react';
import { Moon, Sun, Translate } from '@phosphor-icons/react';
import type { Language, SubjectConfig, Theme } from '../types/exercise';
import { getCopy } from '../i18n/translations';

interface NavbarProps {
  lang: Language;
  theme: Theme;
  subjects: SubjectConfig[];
  activeSubject: SubjectConfig;
  onSelectSubject: (id: string) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  theme,
  subjects,
  activeSubject,
  onSelectSubject,
  onToggleLang,
  onToggleTheme,
  onGoHome,
}) => {
  const copy = getCopy(lang);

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
          {/* Subject registry switcher */}
          <nav aria-label={copy.subjectLabel} className="hidden items-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-100/70 p-1 sm:flex dark:border-zinc-800 dark:bg-zinc-900/70">
            {subjects.map((subj) => {
              const isActive = subj.id === activeSubject.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  disabled={!subj.enabled}
                  onClick={() => subj.enabled && onSelectSubject(subj.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : subj.enabled
                        ? 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                        : 'cursor-not-allowed text-zinc-400 dark:text-zinc-600'
                  }`}
                  title={!subj.enabled ? copy.comingSoonUnitNote : undefined}
                >
                  {subj.name[lang]}
                  {!subj.enabled && (
                    <span className="ms-1.5 text-[10px] opacity-75">({copy.upcomingBadge})</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Language toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-all hover:border-zinc-300 hover:text-zinc-950 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white"
            aria-label="Switch language"
          >
            <Translate size={16} weight="regular" />
            <span>{copy.langToggle}</span>
          </button>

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
