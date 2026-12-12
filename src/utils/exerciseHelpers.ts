import type { ChapterConfig, Exercise, Language, SubjectConfig } from '../types/exercise';

export function formatExamCode(subjectCode: string, ex: Exercise): string {
  return `${subjectCode}${ex.year}-${ex.subject}-EX${ex.exercise_number}`;
}

export function formatBacMeta(ex: Exercise, lang: Language): string {
  const subjText =
    lang === 'ar'
      ? ex.subject === 1
        ? 'الموضوع 1'
        : 'الموضوع 2'
      : `Sujet ${ex.subject}`;
  return `Bac ${ex.year} · ${subjText}`;
}

export function resolveAssetUrl(subject: SubjectConfig, relativePath: string): string {
  const cleanRel = relativePath.replace(/^\/+/, '');
  const cleanBase = subject.assetBasePath.endsWith('/')
    ? subject.assetBasePath
    : `${subject.assetBasePath}/`;
  return `${cleanBase}${cleanRel}`;
}

/**
 * Extracts a clean, concise Arabic summary line from `statement_latex`
 * without breaking inline `$...$` LaTeX blocks.
 */
export function extractExerciseSummary(statement: string): string {
  const lines = statement
    .replace(/\\\\/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Skip leading "التمرين الأول: (04 نقاط)" header line if present
  const contentLines = lines.filter(
    (line, idx) => !(idx === 0 && /^التمرين\s+(الأول|الثاني|الثالث|الرابع|الخامس)/.test(line))
  );

  const candidate = contentLines[0] ?? lines[0] ?? '';
  if (candidate.length <= 135) return candidate;

  // Truncate safely outside $...$ math expressions
  let out = '';
  let inMath = false;
  for (let i = 0; i < candidate.length; i++) {
    const ch = candidate[i];
    if (ch === '$' && candidate[i - 1] !== '\\') {
      inMath = !inMath;
    }
    out += ch;
    if (!inMath && out.length >= 115 && (ch === ' ' || ch === '،' || ch === '.')) {
      return `${out.trim()}...`;
    }
  }
  return out;
}

/**
 * Determines a single clean chapter/unit badge for an exercise card.
 */
export function getPrimaryChapterFlag(
  ex: Exercise,
  enabledChapters: ChapterConfig[],
  activeChapterId?: string | null
): string {
  if (activeChapterId) {
    const active = enabledChapters.find((c) => c.id === activeChapterId);
    if (active && active.matches(ex)) {
      return active.primaryUnitAr;
    }
  }
  const matched = enabledChapters.find((c) => c.matches(ex));
  if (matched) return matched.primaryUnitAr;
  return ex.primary_unit;
}
