export type Language = 'fr' | 'ar';
export type Theme = 'light' | 'dark';

export interface LocalizedText {
  fr: string;
  ar: string;
}

export interface Exercise {
  id: string;
  year: number;
  subject: 1 | 2;
  exercise_number: number;
  points: number;
  primary_unit: string;
  secondary_unit?: string | null;
  sub_topics: string[];
  has_figure: boolean;
  figure_images?: string[] | null;
  statement_latex: string;
  solution_latex: string;
  needs_review?: boolean;
  source_pages?: number[];
  source_file?: string;
}

export interface ChapterConfig {
  id: string;
  enabled: boolean;
  title: LocalizedText;
  subtitle: LocalizedText;
  badgeLatex: string;
  badgeScale: 'sm' | 'md';
  primaryUnitAr: string;
  matches: (exercise: Exercise) => boolean;
}

export interface SubjectConfig {
  id: string;
  code: string;
  enabled: boolean;
  name: LocalizedText;
  stream: LocalizedText;
  yearRange: string;
  dataPath: string;
  assetBasePath: string;
  chapters: ChapterConfig[];
}
