export type Language = 'fr' | 'ar' | 'en';
export type Theme = 'light' | 'dark';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface Exercise {
  id: string;
  year: number;
  subject?: 1 | 2;
  exercise_number: number;
  display_exercise_number?: number;
  points?: number;
  primary_unit: string;
  unit_id?: string;
  unit_ids?: string[];
  secondary_unit?: string | null;
  sub_topics: string[];
  has_figure: boolean;
  figure_images?: string[] | null;
  statement_latex: string;
  solution_latex?: string;
  clean_pdf_file?: string;
  clean_pdf_url?: string;
  clean_correction_pdf_file?: string;
  clean_correction_pdf_url?: string;
  has_correction?: boolean;
  needs_review?: boolean;
  source_pages?: number[];
  source_file?: string;
  session?: string;
  is_physics?: boolean;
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
  description?: LocalizedText;
  badgeLatex?: string;
  yearRange: string;
  dataPath: string;
  assetBasePath: string;
  chapters: ChapterConfig[];
}
