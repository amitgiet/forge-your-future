export type CanonicalSubject = 'physics' | 'chemistry' | 'biology';
export type BioSubFilter = 'all' | 'botany' | 'zoology';
export type StudySubjectFilter = CanonicalSubject | 'all';

export interface NormalizedSubjectResult {
  subject: CanonicalSubject | null;
  bioSub: BioSubFilter;
}

export interface SubjectMeta {
  label: string;
  shortLabel: string;
  iconKey: 'atom' | 'flask' | 'leaf';
  textClass: string;
  bgClass: string;
  borderClass: string;
  activeBgClass: string;
  activeTextClass: string;
  activeBorderClass: string;
  badgeClass: string;
  dotClass: string;
}

export const CANONICAL_SUBJECTS: readonly CanonicalSubject[] = [
  'physics',
  'chemistry',
  'biology',
] as const;

export const SUBJECT_META: Record<CanonicalSubject, SubjectMeta> = {
  physics: {
    label: 'Physics',
    shortLabel: 'PHY',
    iconKey: 'atom',
    textClass: 'text-blue-600 dark:text-blue-400',
    bgClass: 'bg-blue-500/10',
    borderClass: 'border-blue-500/30',
    activeBgClass: 'bg-blue-600',
    activeTextClass: 'text-white',
    activeBorderClass: 'border-blue-600',
    badgeClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
    dotClass: 'bg-blue-500',
  },
  chemistry: {
    label: 'Chemistry',
    shortLabel: 'CHEM',
    iconKey: 'flask',
    textClass: 'text-amber-600 dark:text-amber-400',
    bgClass: 'bg-amber-500/10',
    borderClass: 'border-amber-500/30',
    activeBgClass: 'bg-amber-500',
    activeTextClass: 'text-white',
    activeBorderClass: 'border-amber-500',
    badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    dotClass: 'bg-amber-500',
  },
  biology: {
    label: 'Biology',
    shortLabel: 'BIO',
    iconKey: 'leaf',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    borderClass: 'border-emerald-500/30',
    activeBgClass: 'bg-emerald-600',
    activeTextClass: 'text-white',
    activeBorderClass: 'border-emerald-600',
    badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    dotClass: 'bg-emerald-500',
  },
};

export function normalizeSubject(raw?: string | null): NormalizedSubjectResult {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (!cleaned) {
    return { subject: null, bioSub: 'all' };
  }

  if (cleaned === 'mathematics' || cleaned === 'maths' || cleaned === 'math') {
    return { subject: null, bioSub: 'all' };
  }

  if (
    cleaned === 'botany' ||
    cleaned === 'bot' ||
    cleaned.includes('botany')
  ) {
    return { subject: 'biology', bioSub: 'botany' };
  }

  if (
    cleaned === 'zoology' ||
    cleaned === 'zoo' ||
    cleaned.includes('zoology')
  ) {
    return { subject: 'biology', bioSub: 'zoology' };
  }

  if (
    cleaned === 'physics' ||
    cleaned === 'phy' ||
    cleaned === 'phys' ||
    cleaned.includes('physics')
  ) {
    return { subject: 'physics', bioSub: 'all' };
  }

  if (
    cleaned === 'chemistry' ||
    cleaned === 'chem' ||
    cleaned === 'che' ||
    cleaned.includes('chemistry')
  ) {
    return { subject: 'chemistry', bioSub: 'all' };
  }

  if (
    cleaned === 'biology' ||
    cleaned === 'bio' ||
    cleaned.includes('biology')
  ) {
    return { subject: 'biology', bioSub: 'all' };
  }

  return { subject: null, bioSub: 'all' };
}

export function normalizeCanonicalSubject(
  raw?: string | null,
  fallback: CanonicalSubject = 'biology',
): CanonicalSubject {
  return normalizeSubject(raw).subject ?? fallback;
}

export function normalizeChapterKey(raw?: string | null): string {
  return (raw ?? '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const BOTANY_PATTERNS = [
  'botany',
  'living world',
  'biological classification',
  'plant kingdom',
  'morphology of flowering plants',
  'anatomy of flowering plants',
  'cell: the unit of life',
  'cell the unit of life',
  'cell cycle and cell division',
  'transport in plants',
  'mineral nutrition',
  'photosynthesis',
  'respiration in plants',
  'plant growth',
  'sexual reproduction in flowering plants',
  'principles of inheritance',
  'molecular basis of inheritance',
  'microbes in human welfare',
  'organisms and populations',
  'ecosystem',
  'biodiversity',
  'environmental issues',
  'algae',
  'bryophyte',
  'pteridophyte',
  'gymnosperm',
  'angiosperm',
];

const ZOOLOGY_PATTERNS = [
  'zoology',
  'animal kingdom',
  'structural organisation in animals',
  'biomolecules',
  'digestion and absorption',
  'breathing and exchange of gases',
  'body fluids and circulation',
  'excretory products',
  'locomotion and movement',
  'neural control',
  'chemical coordination',
  'human reproduction',
  'reproductive health',
  'evolution',
  'human health and disease',
  'biotechnology',
  'animal',
  'chordata',
  'cockroach',
  'frog',
  'earthworm',
  'endocrine',
  'immunity',
];

export function inferBioSub(
  topicOrChapterTitle?: string | null,
  explicitStream?: string | null,
): BioSubFilter {
  if (explicitStream) {
    const streamResult = normalizeSubject(explicitStream);
    if (streamResult.bioSub !== 'all') {
      return streamResult.bioSub;
    }
  }

  const text = (topicOrChapterTitle ?? '').toLowerCase().trim();
  if (!text) {
    return 'all';
  }

  if (BOTANY_PATTERNS.some((pattern) => text.includes(pattern))) {
    return 'botany';
  }

  if (ZOOLOGY_PATTERNS.some((pattern) => text.includes(pattern))) {
    return 'zoology';
  }

  return 'all';
}
