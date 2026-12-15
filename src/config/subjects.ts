import type { ChapterConfig, Exercise, SubjectConfig } from '../types/exercise';

const FUNCTIONS_UNIT = 'الدوال العددية (الأسية واللوغاريتمية)';
const INTEGRAL_UNIT = 'الحساب التكاملي والدوال الأصلية';
const SEQUENCES_UNIT = 'المتتاليات العددية';
const COMPLEX_UNIT = 'الأعداد المركبة';
const PROBA_UNIT = 'الاحتمالات';
const ARITH_UNIT = 'الحساب (القسمة في Z والموافقات)';
const SPACE_UNIT = 'الهندسة في الفضاء';
const DIFF_EQ_UNIT = 'المعادلات التفاضلية';

function hasUnit(ex: Exercise, unit: string): boolean {
  return ex.primary_unit === unit || ex.secondary_unit === unit;
}

function combinedText(ex: Exercise): string {
  return `${ex.statement_latex}\n${ex.solution_latex ?? ''}\n${ex.sub_topics.join(' ')}`;
}

export const MATH_CHAPTERS: ChapterConfig[] = [
  {
    id: 'exp',
    enabled: true,
    title: {
      fr: 'Fonctions Exponentielles',
      ar: 'الدوال الأسية',
      en: 'Exponential Functions',
    },
    subtitle: {
      fr: 'Limites, dérivées, théorème des valeurs intermédiaires et calcul intégral',
      ar: 'دراسة الدوال الأسية، النهايات، المشتقات والحساب التكاملي',
      en: 'Limits, derivatives, intermediate value theorem, and integral calculus',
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
      en: 'Logarithmic Functions',
    },
    subtitle: {
      fr: 'Logarithme népérien, asymptotes, symétries et calcul d’aires',
      ar: 'اللوغاريتم النيبيري، المستقيمات المقاربة وحساب المساحات',
      en: 'Natural logarithm, asymptotes, symmetries, and area calculation',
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
      en: 'Numerical Sequences',
    },
    subtitle: {
      fr: 'Récurrence, monotonie, convergence et suites $u_{n+1} = f(u_n)$',
      ar: 'البرهان بالتراجع، التقارب والمتتاليات من الشكل $u_{n+1} = f(u_n)$',
      en: 'Induction, monotonicity, convergence, and sequences $u_{n+1} = f(u_n)$',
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
  {
    id: 'integrales',
    enabled: true,
    title: {
      fr: 'Calcul Intégral & Primitives',
      ar: 'الحساب التكاملي والدوال الأصلية',
      en: 'Integral Calculus & Antiderivatives',
    },
    subtitle: {
      fr: 'Primitives, intégration par parties et calcul d’aires planes',
      ar: 'الدوال الأصلية، المكاملة بالتجزئة وحساب المساحات',
      en: 'Antiderivatives, integration by parts, and planar area calculation',
    },
    badgeLatex: '\\int_a^b',
    badgeScale: 'md',
    primaryUnitAr: INTEGRAL_UNIT,
    matches: (ex) =>
      hasUnit(ex, INTEGRAL_UNIT) ||
      /\\int|التكامل|الدالة الأصلية|أصلية/.test(combinedText(ex)),
  },
  {
    id: 'equations-differentielles',
    enabled: true,
    title: {
      fr: 'Équations Différentielles',
      ar: 'المعادلات التفاضلية',
      en: 'Differential Equations',
    },
    subtitle: {
      fr: 'Équations différentielles linéaires du premier ordre et solutions particulières',
      ar: 'المعادلات التفاضلية من الرتبة الأولى وتعيين الحلول الخاصة',
      en: 'First-order linear differential equations and particular solutions',
    },
    badgeLatex: "y'=ay",
    badgeScale: 'sm',
    primaryUnitAr: DIFF_EQ_UNIT,
    matches: (ex) =>
      hasUnit(ex, DIFF_EQ_UNIT) ||
      /تفاضلية|différentielle/i.test(combinedText(ex)),
  },
  {
    id: 'complexes',
    enabled: true,
    title: {
      fr: 'Nombres Complexes',
      ar: 'الأعداد المركبة',
      en: 'Complex Numbers',
    },
    subtitle: {
      fr: 'Forme exponentielle, transformations planes et ensembles de points',
      ar: 'الشكل المثلثي والأسي، التحويلات النقطية ومجموعة النقط',
      en: 'Exponential form, planar transformations, and point loci',
    },
    badgeLatex: 'z',
    badgeScale: 'md',
    primaryUnitAr: COMPLEX_UNIT,
    matches: (ex) => hasUnit(ex, COMPLEX_UNIT),
  },
  {
    id: 'probabilites',
    enabled: true,
    title: {
      fr: 'Probabilités',
      ar: 'الاحتمالات',
      en: 'Probability',
    },
    subtitle: {
      fr: 'Dénombrement, probabilités conditionnelles et variables aléatoires',
      ar: 'التعداد، الاحتمال الشرطي والمتغيرات العشوائية',
      en: 'Combinatorics, conditional probability, and random variables',
    },
    badgeLatex: 'P(A)',
    badgeScale: 'sm',
    primaryUnitAr: PROBA_UNIT,
    matches: (ex) => hasUnit(ex, PROBA_UNIT),
  },
  {
    id: 'arithmetique',
    enabled: true,
    title: {
      fr: 'Arithmétique / PGCD & Congruences',
      ar: 'الحساب / PGCD والموافقات',
      en: 'Arithmetic / GCD & Congruences',
    },
    subtitle: {
      fr: 'Divisibilité, congruences, PGCD, PPCM et équations diophantiennes',
      ar: 'القسمة الإقليدية، الموافقات في Z، القاسم المشترك الأكبر',
      en: 'Divisibility, modular congruences, GCD, LCM, and Diophantine equations',
    },
    badgeLatex: '\\mathbb{Z}',
    badgeScale: 'md',
    primaryUnitAr: ARITH_UNIT,
    matches: (ex) => hasUnit(ex, ARITH_UNIT),
  },
  {
    id: 'geometrie',
    enabled: true,
    title: {
      fr: 'Géométrie dans l’espace',
      ar: 'الهندسة في الفضاء',
      en: '3D Geometry',
    },
    subtitle: {
      fr: 'Produit scalaire, plans, droites et distances orthogonales',
      ar: 'الجداء السلمي، المستقيمات والمستويات والمساقط العمودية',
      en: 'Dot product, planes, lines, and orthogonal distances',
    },
    badgeLatex: '\\vec{u}',
    badgeScale: 'md',
    primaryUnitAr: SPACE_UNIT,
    matches: (ex) => hasUnit(ex, SPACE_UNIT),
  },
];

export const PHYSICS_CHAPTERS: ChapterConfig[] = [
  {
    id: 'suivi-temporel',
    enabled: true,
    title: {
      fr: 'Suivi temporel d’une transformation chimique',
      ar: 'المتابعة الزمنية لتحول كيميائي في وسط مائي',
      en: 'Time Monitoring of a Chemical Transformation',
    },
    subtitle: {
      fr: 'Vitesse de réaction, temps de demi-réaction $t_{1/2}$ et titrages',
      ar: 'سرعة التفاعل، زمن نصف التفاعل $t_{1/2}$ والمعايرة اللونية والناقلية',
      en: 'Reaction rate, half-reaction time $t_{1/2}$, and titrations',
    },
    badgeLatex: 't_{1/2}',
    badgeScale: 'md',
    primaryUnitAr: 'المتابعة الزمنية لتحول كيميائي في وسط مائي',
    matches: (ex) => ex.unit_id === 'suivi-temporel',
  },
  {
    id: 'nucleaire',
    enabled: true,
    title: {
      fr: 'Transformations nucléaires',
      ar: 'التحولات النووية',
      en: 'Nuclear Transformations',
    },
    subtitle: {
      fr: 'Décroissance radioactive, énergie de liaison, fission et fusion',
      ar: 'التناقص الإشعاعي، طاقة الربط، الانشطار والاندماج النووي',
      en: 'Radioactive decay, binding energy, fission, and fusion',
    },
    badgeLatex: '^{A}_{Z}\\text{X}',
    badgeScale: 'sm',
    primaryUnitAr: 'التحولات النووية',
    matches: (ex) => ex.unit_id === 'nucleaire',
  },
  {
    id: 'rc-rl',
    enabled: true,
    title: {
      fr: 'Phénomènes électriques (RC & RL)',
      ar: 'الظواهر الكهربائية (RC و RL)',
      en: 'Electrical Phenomena (RC & RL)',
    },
    subtitle: {
      fr: 'Dipôles $RC$ et $RL$, constante de temps $\\tau$ et bilans énergétiques',
      ar: 'ثنائيا القطب $RC$ و $RL$، ثابت الزمن $\\tau$ والحصيلة الطاقوية',
      en: '$RC$ and $RL$ dipoles, time constant $\\tau$, and energy balance',
    },
    badgeLatex: 'u_C(t)',
    badgeScale: 'sm',
    primaryUnitAr: 'الظواهر الكهربائية (RC و RL)',
    matches: (ex) => ex.unit_id === 'rc-rl',
  },
  {
    id: 'chimie-equilibre',
    enabled: true,
    title: {
      fr: 'Évolution vers l’état d’équilibre',
      ar: 'تطور جملة كيميائية نحو حالة التوازن',
      en: 'Chemical Equilibrium Evolution',
    },
    subtitle: {
      fr: 'Acides et bases, $\\text{pH}$, taux d’avancement final et constante $K$',
      ar: 'الأحماض والأسس، الـ $\\text{pH}$، نسبة التقدم النهائي وثابت التوازن $K$',
      en: 'Acids and bases, $\\text{pH}$, final advancement ratio, and equilibrium constant $K$',
    },
    badgeLatex: '\\text{pH}',
    badgeScale: 'md',
    primaryUnitAr: 'تطور جملة كيميائية نحو حالة التوازن',
    matches: (ex) => ex.unit_id === 'chimie-equilibre',
  },
  {
    id: 'mecanique-newton',
    enabled: true,
    title: {
      fr: 'Mécanique de Newton',
      ar: 'ميكانيك نيوتن وتطور الجمل الميكانيكية',
      en: 'Newtonian Mechanics',
    },
    subtitle: {
      fr: 'Mouvement des planètes, satellites, chute verticale et projectiles',
      ar: 'حركة الكواكب والأقمار، السقوط الشاقولي وحركة القذائف',
      en: 'Planetary & satellite motion, vertical free fall, and projectiles',
    },
    badgeLatex: '\\sum\\vec{F}',
    badgeScale: 'sm',
    primaryUnitAr: 'ميكانيك نيوتن وتطور الجمل الميكانيكية',
    matches: (ex) => ex.unit_id === 'mecanique-newton',
  },
  {
    id: 'oscillations-mecaniques',
    enabled: true,
    title: {
      fr: 'Oscillations mécaniques',
      ar: 'الاهتزازات الميكانيكية',
      en: 'Mechanical Oscillations',
    },
    subtitle: {
      fr: 'Pendule élastique, équation différentielle et conservation de l’énergie',
      ar: 'النواس المرن، المعادلة التفاضلية وانحفاظ الطاقة الميكانيكية',
      en: 'Elastic pendulum, differential equation, and mechanical energy conservation',
    },
    badgeLatex: '\\ddot{x}',
    badgeScale: 'md',
    primaryUnitAr: 'الاهتزازات الميكانيكية',
    matches: (ex) => ex.unit_id === 'oscillations-mecaniques',
  },
  {
    id: 'general',
    enabled: true,
    title: {
      fr: 'Annales & Exercices Généraux',
      ar: 'تمارين متنوعة — رياضيات (M)',
      en: 'Scanned & General Past Papers',
    },
    subtitle: {
      fr: 'Sujets complets et exercices transversaux du Baccalauréat Mathélème',
      ar: 'مواضيع شاملة وتمارين متنوعة من بكالوريا شعبة الرياضيات',
      en: 'Full scanned exam sheets and general exercises from Bac Mathélème',
    },
    badgeLatex: '\\Phi',
    badgeScale: 'md',
    primaryUnitAr: 'تمارين متنوعة — رياضيات (M)',
    matches: (ex) => ex.unit_id === 'general' || !ex.unit_id,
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
      en: 'Mathematics',
    },
    stream: {
      fr: '3ème Mathélème',
      ar: 'شعبة الرياضيات',
      en: '3rd Year Mathélème',
    },
    description: {
      fr: 'Analyse, suites, nombres complexes, probabilités, arithmétique et géométrie.',
      ar: 'التحليل، المتتاليات، الأعداد المركبة، الاحتمالات، الحساب والهندسة.',
      en: 'Analysis, sequences, complex numbers, probability, arithmetic, and 3D geometry.',
    },
    badgeLatex: '\\int f',
    yearRange: '2008-2026',
    dataPath: './data/math/exercises.json',
    assetBasePath: './data/math/',
    chapters: MATH_CHAPTERS,
  },
  {
    id: 'physique',
    code: 'P',
    enabled: true,
    name: {
      fr: 'Physique',
      ar: 'العلوم الفيزيائية',
      en: 'Physics',
    },
    stream: {
      fr: '3ème Mathélème',
      ar: 'شعبة الرياضيات',
      en: '3rd Year Mathélème',
    },
    description: {
      fr: 'Cinétique, nucléaire, circuits RC/RL, équilibre chimique et mécanique de Newton.',
      ar: 'المتابعة الزمنية، النووي، الكهرباء، التوازن الكيميائي وميكانيك نيوتن.',
      en: 'Chemical kinetics, nuclear physics, RC/RL circuits, equilibrium, and mechanics.',
    },
    badgeLatex: '\\Delta E',
    yearRange: '2016-2026',
    dataPath: './data/physics-m.json',
    assetBasePath: './',
    chapters: PHYSICS_CHAPTERS,
  },
  {
    id: 'svt',
    code: 'S',
    enabled: false,
    name: {
      fr: 'SVT',
      ar: 'علوم الطبيعة والحياة',
      en: 'Life & Earth Sciences',
    },
    stream: {
      fr: '3ème Scientifique',
      ar: 'شعبة علوم تجريبية',
      en: '3rd Year Experimental Sciences',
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
