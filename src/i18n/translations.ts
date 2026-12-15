import type { Language } from '../types/exercise';

export const UI_COPY = {
  fr: {
    brandTitle: 'Bac Archive',
    brandSubtitle: '3ème Mathélème',
    heroTitle: 'Annales du Baccalauréat',
    heroDescription:
      'Sujets officiels et corrigés détaillés de 2008 à 2026, classés par matière et par chapitre.',
    chooseSubjectHeading: 'Choisir une matière',
    openSubjectCta: 'Explorer les unités',
    backToSubjects: 'Toutes les matières',
    unitsCount: (n: number) => `${n} ${n > 1 ? 'unités' : 'unité'}`,
    undatedYear: 'Hors session',
    activeChaptersHeading: 'Chapitres actifs',
    upcomingMarqueeHeading: 'Prochainement au programme',
    upcomingBadge: 'Bientôt',
    exercisesCount: (n: number) => `${n} ${n > 1 ? 'exercices' : 'exercice'}`,
    openChapterCta: 'Voir les sujets',
    backToChapters: 'Retour aux chapitres',
    backToExercises: 'Retour aux exercices',
    allYears: 'Toutes les années',
    allSubjects: 'Sujet 1 & 2',
    subject1: 'Sujet 1',
    subject2: 'Sujet 2',
    idCardBadge: (year: number, subject?: 1 | 2, exerciseNumber?: number) => {
      const yearText = year > 0 ? String(year) : 'Annales';
      if (subject === 1 || subject === 2) return `${yearText} · Sujet ${subject}`;
      return exerciseNumber ? `${yearText} · Ex ${exerciseNumber}` : yearText;
    },
    exerciseHeaderMeta: (num: number, pts?: number) =>
      pts && pts > 0
        ? `Exercice ${num} · ${String(pts).padStart(2, '0')} pts`
        : `Exercice ${num}`,
    showSolution: 'Afficher l’الإجابة النموذجية',
    hideSolution: 'Masquer le corrigé',
    showSolutionShort: 'Corrigé',
    hideSolutionShort: 'Masquer',
    prevExercise: 'Précédent',
    nextExercise: 'Suivant',
    printSheet: 'Imprimer / PDF',
    officialSolutionTitle: 'Corrigé officiel (الإجابة النموذجية)',
    figureAttachedNote: 'Figure géométrique ou courbe présente dans le sujet officiel.',
    graphsBelowNote: 'Les graphiques sont en dessous',
    loadingTitle: 'Chargement des archives...',
    errorTitle: 'Impossible de charger les données',
    errorRetry: 'Réessayer',
    emptyTitle: 'Aucun exercice trouvé',
    emptyDesc: 'Modifiez les filtres d’année ou de sujet pour afficher d’autres exercices.',
    resetFilters: 'Réinitialiser',
    themeToDark: 'Mode sombre',
    themeToLight: 'Mode clair',
    langToggle: 'العربية',
    subjectLabel: 'Matière',
    comingSoonUnitNote: 'Données JSON en cours d’intégration',
  },
  ar: {
    brandTitle: 'أرشيف البكالوريا',
    brandSubtitle: 'السنة الثالثة رياضيات',
    heroTitle: 'مواضيع البكالوريا الرسمية',
    heroDescription:
      'تمارين ومواضيع مصنفة حسب المادة والوحدات من 2008 إلى 2026، مع عرض نظيف وجاهز للطباعة.',
    chooseSubjectHeading: 'اختر المادة',
    openSubjectCta: 'استعراض الوحدات',
    backToSubjects: 'كل المواد',
    unitsCount: (n: number) => `${n} وحدات`,
    undatedYear: 'مواضيع إضافية',
    activeChaptersHeading: 'الوحدات النشطة',
    upcomingMarqueeHeading: 'وحدات ومواد قادمة قريباً',
    upcomingBadge: 'قريباً',
    exercisesCount: (n: number) => `${n} تمرين`,
    openChapterCta: 'عرض التمارين',
    backToChapters: 'العودة إلى الوحدات',
    backToExercises: 'العودة إلى التمارين',
    allYears: 'كل السنوات',
    allSubjects: 'الموضوع 1 و 2',
    subject1: 'الموضوع الأول',
    subject2: 'الموضوع الثاني',
    idCardBadge: (year: number, subject?: 1 | 2, exerciseNumber?: number) => {
      const yearText = year > 0 ? String(year) : 'موضوع';
      if (subject === 1 || subject === 2) return `${yearText} · الموضوع ${subject}`;
      return exerciseNumber ? `${yearText} · التمرين ${exerciseNumber}` : yearText;
    },
    exerciseHeaderMeta: (num: number, pts?: number) =>
      pts && pts > 0
        ? `التمرين ${num} · ${String(pts).padStart(2, '0')} ن`
        : `التمرين ${num}`,
    showSolution: 'عرض الإجابة النموذجية',
    hideSolution: 'إخفاء الإجابة النموذجية',
    showSolutionShort: 'الإجابة',
    hideSolutionShort: 'إخفاء',
    prevExercise: 'التمرين السابق',
    nextExercise: 'التمرين التالي',
    printSheet: 'طباعة / PDF',
    officialSolutionTitle: 'الإجابة النموذجية',
    figureAttachedNote: 'الشكل البياني أو الهندسي مرفق في نص الموضوع الرسمي.',
    graphsBelowNote: 'الرسوم البيانية أدناه',
    loadingTitle: 'جاري تحميل الأرشيف...',
    errorTitle: 'تعذر تحميل ملف البيانات',
    errorRetry: 'إعادة المحاولة',
    emptyTitle: 'لا توجد تمارين مطابقة',
    emptyDesc: 'جرّب تغيير السنة أو الموضوع لعرض تمارين أخرى.',
    resetFilters: 'إعادة ضبط',
    themeToDark: 'الوضع الليلي',
    themeToLight: 'الوضع النهاري',
    langToggle: 'FR',
    subjectLabel: 'المادة',
    comingSoonUnitNote: 'ملفات البيانات قيد الإضافة',
  },
  en: {
    brandTitle: 'Bac Archive',
    brandSubtitle: '3rd Year Mathélème',
    heroTitle: 'Baccalauréat Past Papers',
    heroDescription:
      'Official exams and detailed solutions from 2008 to 2026, organized by subject and unit.',
    chooseSubjectHeading: 'Choose a subject',
    openSubjectCta: 'Explore units',
    backToSubjects: 'All subjects',
    unitsCount: (n: number) => `${n} ${n > 1 ? 'units' : 'unit'}`,
    undatedYear: 'Undated',
    activeChaptersHeading: 'Active units',
    upcomingMarqueeHeading: 'Coming soon',
    upcomingBadge: 'Soon',
    exercisesCount: (n: number) => `${n} ${n > 1 ? 'exercises' : 'exercise'}`,
    openChapterCta: 'View exercises',
    backToChapters: 'Back to units',
    backToExercises: 'Back to exercises',
    allYears: 'All years',
    allSubjects: 'Subject 1 & 2',
    subject1: 'Subject 1',
    subject2: 'Subject 2',
    idCardBadge: (year: number, subject?: 1 | 2, exerciseNumber?: number) => {
      const yearText = year > 0 ? String(year) : 'Archive';
      if (subject === 1 || subject === 2) return `${yearText} · Subject ${subject}`;
      return exerciseNumber ? `${yearText} · Ex ${exerciseNumber}` : yearText;
    },
    exerciseHeaderMeta: (num: number, pts?: number) =>
      pts && pts > 0
        ? `Exercise ${num} · ${String(pts).padStart(2, '0')} pts`
        : `Exercise ${num}`,
    showSolution: 'Show official solution',
    hideSolution: 'Hide solution',
    showSolutionShort: 'Solution',
    hideSolutionShort: 'Hide',
    prevExercise: 'Previous',
    nextExercise: 'Next',
    printSheet: 'Print / PDF',
    officialSolutionTitle: 'Official Solution',
    figureAttachedNote: 'Geometric figure or graph attached in the official exam.',
    graphsBelowNote: 'Graphs are below',
    loadingTitle: 'Loading archive...',
    errorTitle: 'Unable to load dataset',
    errorRetry: 'Retry',
    emptyTitle: 'No matching exercises',
    emptyDesc: 'Adjust the year or subject filters to display other exercises.',
    resetFilters: 'Reset',
    themeToDark: 'Dark mode',
    themeToLight: 'Light mode',
    langToggle: 'EN',
    subjectLabel: 'Subject',
    comingSoonUnitNote: 'JSON dataset integration in progress',
  },
} as const;

export function getCopy(lang: Language) {
  return UI_COPY[lang];
}
