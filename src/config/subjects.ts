import type { ChapterConfig, Exercise, SubjectConfig } from '../types/exercise';

const FUNCTIONS_UNIT = 'الدوال العددية (الأسية واللوغاريتمية)';
const INTEGRAL_UNIT = 'الحساب التكاملي والدوال الأصلية';
const SEQUENCES_UNIT = 'المتتاليات العددية';
const COMPLEX_UNIT = 'الأعداد المركبة';
const PROBA_UNIT = 'الاحتمالات';
const ARITH_UNIT = 'الحساب (القسمة في Z والموافقات)';
const SPACE_UNIT = 'الهندسة في الفضاء';

function hasUnit(ex: Exercise, unit: string): boolean {
  return ex.primary_unit === unit || ex.secondary_unit === unit;
}

function combinedText(ex: Exercise): string {
  return `${ex.statement_latex}\n${ex.solution_latex}\n${ex.sub_topics.join(' ')}`;
}

export const MATH_CHAPTERS: ChapterConfig[] = [
  {
    id: 'exp',
    enabled: true,
    title: {
      fr: 'Fonctions Exponentielles',
      ar: 'الدوال الأسية',
    },
    subtitle: {
      fr: 'Limites, dérivées, théorème des valeurs intermédiaires et calcul intégral',
      ar: 'دراسة الدوال الأسية، النهايات، المشتقات والحساب التكاملي',
    },
    badgeLatex: 'e^x',
    badgeScale: 'md',
    primaryUnitAr: 'الدوال الأسية',
    matches: (ex) => {
      if (!hasUnit(ex, FUNCTIONS_UNIT) && !hasUnit(ex, INTEGRAL_UNIT)) return false;
      const text = combinedText(ex);
      return /e\^|\\exp|الأسية/.test(text);
    },
  },
  {
    id: 'ln',
    enabled: true,
    title: {
      fr: 'Fonctions Logarithmiques',
      ar: 'الدوال اللوغاريتمية',
    },
    subtitle: {
      fr: 'Logarithme népérien, asymptotes, symétries et calcul d’aires',
      ar: 'اللوغاريتم النيبيري، المستقيمات المقاربة وحساب المساحات',
    },
    badgeLatex: '\\ln(x)',
    badgeScale: 'sm',
    primaryUnitAr: 'الدوال اللوغاريتمية',
    matches: (ex) => {
      if (!hasUnit(ex, FUNCTIONS_UNIT) && !hasUnit(ex, INTEGRAL_UNIT)) return false;
      const text = combinedText(ex);
      return /\\ln|لوغاريتم/.test(text);
    },
  },
  {
    id: 'suites',
    enabled: true,
    title: {
      fr: 'Suites Numériques',
      ar: 'المتتاليات العددية',
    },
    subtitle: {
      fr: 'Récurrence, monotonie, convergence et suites $u_{n+1} = f(u_n)$',
      ar: 'البرهان بالتراجع، التقارب والمتتاليات من الشكل $u_{n+1} = f(u_n)$',
    },
    badgeLatex: '(u_n)',
    badgeScale: 'md',
    primaryUnitAr: SEQUENCES_UNIT,
    matches: (ex) => {
      if (hasUnit(ex, SEQUENCES_UNIT)) return true;
      const hasSequenceSubtopic = ex.sub_topics.some((t) =>
        ['البرهان بالتراجع', 'اتجاه التغير والتقارب', 'المتتاليات الحسابية والهندسية', 'المتتاليات المتجاورة'].includes(t)
      );
      const mentionsSequence = /المتتالية|u_n|v_n/.test(ex.statement_latex);
      return hasSequenceSubtopic && mentionsSequence;
    },
  },
  // Additional curriculum units ready to be enabled by toggling `enabled: true`
  {
    id: 'complexes',
    enabled: false,
    title: {
      fr: 'Nombres Complexes',
      ar: 'الأعداد المركبة',
    },
    subtitle: {
      fr: 'Forme exponentielle, transformations planes et ensembles de points',
      ar: 'الشكل المثلثي والأسي، التحويلات النقطية ومجموعة النقط',
    },
    badgeLatex: 'z',
    badgeScale: 'md',
    primaryUnitAr: COMPLEX_UNIT,
    matches: (ex) => hasUnit(ex, COMPLEX_UNIT),
  },
  {
    id: 'probabilites',
    enabled: false,
    title: {
      fr: 'Probabilités',
      ar: 'الاحتمالات',
    },
    subtitle: {
      fr: 'Dénombrement, probabilités conditionnelles et variables aléatoires',
      ar: 'التعداد، الاحتمال الشرطي والمتغيرات العشوائية',
    },
    badgeLatex: 'P(A)',
    badgeScale: 'sm',
    primaryUnitAr: PROBA_UNIT,
    matches: (ex) => hasUnit(ex, PROBA_UNIT),
  },
  {
    id: 'arithmetique',
    enabled: false,
    title: {
      fr: 'Arithmétique / PGCD & Congruences',
      ar: 'الحساب / PGCD والموافقات',
    },
    subtitle: {
      fr: 'Divisibilité, congruences, PGCD, PPCM et équations diophantiennes',
      ar: 'القسمة الإقليدية، الموافقات في Z، القاسم المشترك الأكبر',
    },
    badgeLatex: '\\mathbb{Z}',
    badgeScale: 'md',
    primaryUnitAr: ARITH_UNIT,
    matches: (ex) => hasUnit(ex, ARITH_UNIT),
  },
  {
    id: 'geometrie',
    enabled: false,
    title: {
      fr: 'Géométrie dans l’espace',
      ar: 'الهندسة في الفضاء',
    },
    subtitle: {
      fr: 'Produit scalaire, plans, droites et distances orthogonales',
      ar: 'الجداء السلمي، المستقيمات والمستويات والمساقط العمودية',
    },
    badgeLatex: '\\vec{u}',
    badgeScale: 'md',
    primaryUnitAr: SPACE_UNIT,
    matches: (ex) => hasUnit(ex, SPACE_UNIT),
  },
];

export const SUBJECTS: SubjectConfig[] = [
  {
    id: 'math',
    code: 'M',
    enabled: true,
    name: {
      fr: 'Mathématiques',
      ar: 'الرياضيات',
    },
    stream: {
      fr: '3ème Mathélème',
      ar: 'شعبة الرياضيات',
    },
    yearRange: '2008-2026',
    dataPath: './data/math/exercises.json',
    assetBasePath: './data/math/',
    chapters: MATH_CHAPTERS,
  },
  {
    id: 'physique',
    code: 'P',
    enabled: false,
    name: {
      fr: 'Physique-Chimie',
      ar: 'العلوم الفيزيائية',
    },
    stream: {
      fr: '3ème Mathélème',
      ar: 'شعبة الرياضيات',
    },
    yearRange: '2008-2026',
    dataPath: './data/physique/exercises.json',
    assetBasePath: './data/physique/',
    chapters: [],
  },
  {
    id: 'svt',
    code: 'S',
    enabled: false,
    name: {
      fr: 'SVT',
      ar: 'علوم الطبيعة والحياة',
    },
    stream: {
      fr: '3ème Scientifique',
      ar: 'شعبة علوم تجريبية',
    },
    yearRange: '2008-2026',
    dataPath: './data/svt/exercises.json',
    assetBasePath: './data/svt/',
    chapters: [],
  },
];

export function getSubjectById(id: string): SubjectConfig {
  return SUBJECTS.find((s) => s.id === id && s.enabled) ?? SUBJECTS[0];
}

export function getEnabledChapters(subject: SubjectConfig): ChapterConfig[] {
  return subject.chapters.filter((c) => c.enabled);
}

export function getUpcomingChapters(subject: SubjectConfig): ChapterConfig[] {
  return subject.chapters.filter((c) => !c.enabled);
}
