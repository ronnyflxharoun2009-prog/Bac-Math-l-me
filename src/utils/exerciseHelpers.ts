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
  if (/^(?:https?:)?\/\//.test(relativePath) || relativePath.startsWith('./')) {
    return relativePath;
  }
  const cleanRel = relativePath.replace(/^\/+/, '');
  const cleanBase = subject.assetBasePath.endsWith('/')
    ? subject.assetBasePath
    : `${subject.assetBasePath}/`;
  return `${cleanBase}${cleanRel}`;
}

interface RawPhysicsFigure {
  src?: string;
}

interface RawExerciseRecord {
  id: string;
  year?: number;
  subject?: 1 | 2 | string;
  subjectNumber?: 1 | 2;
  exercise_number?: number;
  exerciseNumber?: number;
  points?: number;
  primary_unit?: string;
  unitId?: string;
  unitIds?: string[];
  unitLabel?: string;
  secondary_unit?: string | null;
  sub_topics?: string[];
  has_figure?: boolean;
  hasFigure?: boolean;
  figure_images?: string[] | null;
  figures?: RawPhysicsFigure[] | null;
  statement_latex?: string;
  statementLatex?: string;
  solution_latex?: string;
  cleanPdfFile?: string;
  cleanPdfUrl?: string;
  cleanCorrectionPdfFile?: string;
  cleanCorrectionPdfUrl?: string;
  correctionCount?: number;
  needs_review?: boolean;
  source_pages?: number[];
  page?: number;
  source_file?: string;
  sourceFile?: string;
  session?: string;
}

/**
 * Normalizes Math (`math-index.json` / `math-YYYY.json`) and Physics (`physics-m.json`)
 * datasets into a unified `Exercise` shape without mutating the source files.
 */
export function normalizeExercises(rawList: unknown[]): Exercise[] {
  return rawList.map((item) => {
    const raw = item as RawExerciseRecord;
    const isPhysics = raw.subject === 'physics' || typeof raw.unitId === 'string';
    const unitIds = Array.isArray(raw.unitIds) ? raw.unitIds : undefined;

    const figureImages = Array.isArray(raw.figure_images)
      ? raw.figure_images
      : Array.isArray(raw.figures)
        ? raw.figures.map((f) => f?.src ?? '').filter(Boolean)
        : null;

    const hasCorrection =
      typeof raw.correctionCount === 'number'
        ? raw.correctionCount > 0
        : Boolean(raw.cleanCorrectionPdfFile || raw.cleanCorrectionPdfUrl);

    const rawExNum = raw.exercise_number ?? raw.exerciseNumber ?? 1;
    const derivedSubject: 1 | 2 | undefined =
      raw.subject === 1 || raw.subject === 2
        ? raw.subject
        : raw.subjectNumber === 1 || raw.subjectNumber === 2
          ? raw.subjectNumber
          : !isPhysics
            ? rawExNum >= 5
              ? 2
              : 1
            : undefined;
    const displayExNum = !isPhysics && rawExNum >= 5 ? rawExNum - 4 : rawExNum;

    return {
      id: raw.id,
      year: typeof raw.year === 'number' ? raw.year : 0,
      subject: derivedSubject,
      exercise_number: rawExNum,
      display_exercise_number: displayExNum,
      points: typeof raw.points === 'number' ? raw.points : undefined,
      primary_unit: raw.primary_unit ?? raw.unitLabel ?? unitIds?.[0] ?? '',
      unit_id: raw.unitId,
      unit_ids: unitIds,
      secondary_unit: raw.secondary_unit ?? null,
      sub_topics: Array.isArray(raw.sub_topics) ? raw.sub_topics : [],
      has_figure: Boolean(raw.has_figure ?? raw.hasFigure ?? (figureImages && figureImages.length > 0)),
      figure_images: figureImages,
      statement_latex: raw.statement_latex ?? raw.statementLatex ?? '',
      solution_latex: raw.solution_latex ?? '',
      clean_pdf_file: raw.cleanPdfFile,
      clean_pdf_url: raw.cleanPdfUrl,
      clean_correction_pdf_file: raw.cleanCorrectionPdfFile,
      clean_correction_pdf_url: raw.cleanCorrectionPdfUrl,
      has_correction: hasCorrection,
      needs_review: raw.needs_review,
      source_pages: raw.source_pages ?? (typeof raw.page === 'number' ? [raw.page] : undefined),
      source_file: raw.source_file ?? raw.sourceFile,
      session: raw.session,
      is_physics: isPhysics,
    };
  });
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
