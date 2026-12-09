import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Clock3,
  FileText,
  Flame,
  GraduationCap,
  Hash,
  Layers,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { logEvent } from '@/lib/analytics';
import { DEFAULT_QBANK_FLAGS, type QbankFlags } from '@/lib/qbankFlags';
import BottomNav from '@/components/BottomNav';
import SubjectContextBar from '@/components/study/SubjectContextBar';
import TaxonomyPopoverOrSheet, { type TaxonomyItem } from '@/components/study/TaxonomyPopoverOrSheet';
import EmptyResourceState from '@/components/toppers/EmptyResourceState';
import ResourceTypeGrid from '@/components/toppers/ResourceTypeGrid';
import ResourceViewerModal from '@/components/toppers/ResourceViewerModal';
import type { ChapterResourceDetail, ResourceChapterSummary, ResourceTypeKey } from '@/components/toppers/types';
import { getResourceTiles } from '@/components/toppers/utils';
import CrosswordViewer from '@/components/toppers/viewers/CrosswordViewer';
import GridlockViewer from '@/components/toppers/viewers/GridlockViewer';
import MemeGalleryViewer from '@/components/toppers/viewers/MemeGalleryViewer';
import NotesViewer from '@/components/toppers/viewers/NotesViewer';
import PodcastViewer from '@/components/toppers/viewers/PodcastViewer';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStudy } from '@/contexts/StudyContext';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { getStoredResumeIndex } from '@/hooks/useDeckResume';
import apiService from '@/lib/apiService';
import {
  SUBJECT_META,
  inferBioSub,
  normalizeChapterKey,
  normalizeSubject,
  type BioSubFilter,
  type CanonicalSubject,
} from '@/utils/subjectNormalizer';

const SUBJECT_HEADER_THEME: Record<
  CanonicalSubject,
  { headerGrad: string; activeTab: string }
> = {
  physics: {
    headerGrad:
      'bg-gradient-to-b from-[#EFF6FF] to-[#DBEAFE] dark:from-blue-950/45 dark:to-slate-900 border-blue-200/80 dark:border-blue-800/50',
    activeTab:
      'data-[state=active]:bg-[#2563EB] data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  chemistry: {
    headerGrad:
      'bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7] dark:from-amber-950/40 dark:to-slate-900 border-amber-200/80 dark:border-amber-800/50',
    activeTab:
      'data-[state=active]:bg-[#D97706] data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  biology: {
    headerGrad:
      'bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] dark:from-emerald-950/40 dark:to-slate-900 border-emerald-200/80 dark:border-emerald-800/50',
    activeTab:
      'data-[state=active]:bg-[#059669] data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
};

type LearnTab = 'notes' | 'formulas' | 'flashcards' | 'pyqs' | 'qbank';

const formatChapterDisplayTitle = (value = '') =>
  String(value || '')
    .replace(/\bWITH\s+VIDEOS?\b/gi, '')
    .replace(/\bLECTURE\s+VIDEOS?\b/gi, 'LECTURE')
    .replace(/\bVIDEOS?\b/gi, '')
    .replace(/\bPYQ\s+PYQ\b/gi, 'PYQ')
    .replace(/\s+/g, ' ')
    .trim();

const ALL_CHAPTERS_VALUE = '__all__';
const LEARN_SUBJECT_STORAGE_KEY = 'neetforge:learnHubSubject';

const LEARN_TABS: ReadonlyArray<{ value: LearnTab; label: string }> = [
  { value: 'qbank', label: 'Q-Bank' },
  { value: 'flashcards', label: 'Flashcards' },
  { value: 'formulas', label: 'Formulas' },
  { value: 'notes', label: 'Notes & Toppers' },
  { value: 'pyqs', label: 'NCERT PYQs' },
];

const parseLearnTab = (raw?: string | null): LearnTab => {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (
    cleaned === 'notes' ||
    cleaned === 'formulas' ||
    cleaned === 'flashcards' ||
    cleaned === 'pyqs' ||
    cleaned === 'qbank'
  ) {
    return cleaned;
  }
  return 'qbank';
};

interface CurriculumChapterRaw {
  _id: string;
  subject: string;
  order?: number;
  isHidden?: boolean;
  type?: string;
  question_count?: number;
  topic_count?: number;
}

interface MergedChapter {
  key: string;
  title: string;
  curriculumChapterId: string | null;
  resourceSlug: string | null;
  order: number;
  bioSub: BioSubFilter;
  hasToppers: boolean;
  hasCurriculum: boolean;
  availableResourceTypes?: ResourceTypeKey[];
  questionCount?: number;
  topicCount?: number;
  chapterId?: string | null;
  classLevel?: number | null;
  unit?: string | null;
  oldSyllabus?: boolean;
  types?: string[];
  sourceCount?: number;
}

interface ChapterIndexRow {
  id: string;
  name: string;
  class: number | null;
  unit: string | null;
  order: number;
  oldSyllabus: boolean;
  isOther: boolean;
  question_count: number;
  source_count: number;
  types: string[];
  resource: { slug: string; chapterName: string; availableResourceTypes: ResourceTypeKey[] } | null;
}

// Section header for the chapter list: Biology by NCERT unit, other subjects by class.
const chapterGroupLabel = (ch: MergedChapter, subject: string): string | null => {
  if (!ch.chapterId) return ch.classLevel ? null : 'More';
  if (subject === 'biology' && ch.unit) return ch.unit;
  return ch.classLevel ? `Class ${ch.classLevel}` : null;
};

const sameChapterName = (a?: string | null, b?: string | null) =>
  String(a || '').toLowerCase().replace(/[^a-z0-9]+/g, '') === String(b || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// Inside a merged chapter, a source block is named by its question type; the raw topic is added only when it adds
// information (e.g. "NCERT Back Exercise · Motion in a Plane" inside Kinematics).
const sourceBlockTitle = (
  item: { topic: string; displayTitle?: string; typeLabel?: string },
  chapterTitle?: string | null
): string => {
  if (!item.typeLabel) return formatChapterDisplayTitle(item.displayTitle || item.topic);
  return sameChapterName(item.topic, chapterTitle) ? item.typeLabel : `${item.typeLabel} · ${item.topic.trim()}`;
};

interface ReactionEntry {
  likes: number;
  dislikes: number;
  userReaction: 'like' | 'dislike' | 'none';
}

interface PyqTopicItem {
  _id?: string;
  topicName: string;
  url: string;
  isAvailable?: boolean;
  bioSub?: Exclude<BioSubFilter, 'all'>;
}

interface CurriculumSubTopic {
  subTopic: string;
  uid_count: number;
  uids: number[];
  kind?: 'single' | 'pack';
  micro_topics?: string[];
  micro_count?: number;
  mcq_count?: number;
  flashcard_count?: number;
  other_count?: number;
  weak?: boolean;
  progress?: {
    hasTaken?: boolean;
    attempts?: number;
    bestScore?: number;
    lastScore?: number;
    lastAttemptAt?: string | null;
    completed?: boolean;
  };
  activeRun?: {
    runId: string;
    mode: 'practice' | 'test';
  } | null;
  activeRuns?: {
    test?: {
      runId: string;
      attemptedQuestions: number;
      totalQuestions: number;
    } | null;
  };
}

interface CurriculumTopicFlow {
  topic: string;
  difficulty_counts?: { easy: number; medium: number; hard: number };
  difficulty_new?: { easy: number; medium: number; hard: number };
  difficulty_wrong?: { easy: number; medium: number; hard: number };
  sub_topics: CurriculumSubTopic[];
}

interface SmartStripData {
  type: 'resume' | 'weak_fix' | 'warmup' | null;
  payload: any;
  streak?: {
    currentStreak: number;
    longestStreak: number;
    streakFreezes: number;
  };
  flags?: Partial<QbankFlags>;
}

interface PyqFacetsData {
  exams: Array<{ name: string; count: number; new?: number; wrong?: number }>;
  years: Array<{ year: number; count: number; new?: number; wrong?: number }>;
  summary?: { total: number; new: number; wrong?: number };
  yearsByExam?: Record<string, Array<{ year: number; count: number; new?: number; wrong?: number }>>;
}

interface QuickPoolSummary {
  total?: number;
  new?: number;
  wrong?: number;
  done?: number;
  exhausted?: boolean;
}

interface ApiErrorLike {
  code?: string;
  response?: {
    status?: number;
    data?: { code?: string; error?: string };
  };
}

const normalizeDriveUrl = (raw?: string): string => {
  if (!raw) return '';
  const trimmed = String(raw).trim();
  if (/drive\.google\.com|googleusercontent\.com/i.test(trimmed)) {
    const fromQuery = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    const fromPath = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    const fileId = fromQuery?.[1] || fromPath?.[1];
    if (fileId) {
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w2000`;
    }
  }
  return trimmed;
};

const getSubTopicStatus = (
  progress?: CurriculumSubTopic['progress'],
  activeRun?: CurriculumSubTopic['activeRun'],
  testRun?: NonNullable<CurriculumSubTopic['activeRuns']>['test']
) => {
  if (progress?.completed) {
    return {
      label: 'Completed',
      chip: 'bg-success/15 text-success border-success/30',
      node: 'bg-success/15 border-success/40',
    };
  }
  if (progress?.hasTaken || Boolean(activeRun) || Boolean(testRun)) {
    return {
      label: 'In Progress',
      chip: 'bg-warning/15 text-warning border-warning/30',
      node: 'bg-warning/10 border-warning/40',
    };
  }
  return {
    label: 'Not Started',
    chip: 'bg-muted text-muted-foreground border-border',
    node: 'bg-card border-border',
  };
};

const REACTION_LABELS: Record<string, string> = {
  video: 'Video Lecture',
  audio: 'Podcast',
  slides: 'Slides',
  mindmap: 'Mind Map',
  infographic: 'Infographic',
  report: 'Quick Revision',
  flashcards: 'Flashcards',
};

// qbankOnly: focused Q-Bank screen (/app/qbank) — same page, no tab bar, no notes/formulas/flashcards/pyq loading.
export default function LearnHub({ qbankOnly = false }: { qbankOnly?: boolean } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ subject?: string; chapterSlug?: string; tab?: string }>();
  const [searchParams] = useSearchParams();
  const breakpoint = useBreakpoint();
  const {
    activeSubject,
    activeBioSub,
    lastChapterBySubject,
    setActiveSubject,
    setActiveBioSub,
    setLastChapter,
  } = useStudy();

  const initialTab: LearnTab = qbankOnly ? 'qbank' : parseLearnTab(params.tab || searchParams.get('tab'));
  const [activeTab, setActiveTab] = useState<LearnTab>(initialTab);

  const [chapters, setChapters] = useState<MergedChapter[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [selectedChapterKey, setSelectedChapterKey] = useState<string>(ALL_CHAPTERS_VALUE);

  const [chapterDetail, setChapterDetail] = useState<ChapterResourceDetail | null>(null);
  const [chapterReactions, setChapterReactions] = useState<Record<string, ReactionEntry>>({});
  const [reactionsHealthy, setReactionsHealthy] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [activeViewerResource, setActiveViewerResource] = useState<ResourceTypeKey | null>(null);
  const [crosswordIndex, setCrosswordIndex] = useState<number | null>(null);
  const [memeSlideIndex, setMemeSlideIndex] = useState<number | null>(null);

  const [formulaSubjects, setFormulaSubjects] = useState<any[]>([]);
  const [formulaTopics, setFormulaTopics] = useState<any[]>([]);
  const [formulaProgressSummary, setFormulaProgressSummary] = useState<any[]>([]);
  const [revisionSummary, setRevisionSummary] = useState<{
    dailyDueCount?: number;
    formulaDueCount?: number;
    flashcardDueCount?: number;
    dailyStreak?: number;
  } | null>(null);
  const [loadingFormulas, setLoadingFormulas] = useState(false);
  const [openingFormulaTopic, setOpeningFormulaTopic] = useState<string | null>(null);

  const [flashcardSubjects, setFlashcardSubjects] = useState<any[]>([]);
  const [flashcardDeck, setFlashcardDeck] = useState<any[]>([]);
  const [loadingFlashcards, setLoadingFlashcards] = useState(false);

  const [pyqDataBySubject, setPyqDataBySubject] = useState<Record<string, PyqTopicItem[]>>({
    physics: [],
    chemistry: [],
    biology: [],
  });
  const [loadingPyqs, setLoadingPyqs] = useState(false);
  const [pyqsLoaded, setPyqsLoaded] = useState(false);

  const [qbankTopics, setQbankTopics] = useState<
    Array<{
      topic: string;
      sub_topics: Array<{ subTopic: string }>;
      curriculumChapterId?: string;
      displayTitle?: string;
      typeLabel?: string;
      question_count?: number;
      sub_topic_count?: number;
      set_count?: number;
      is_bookmark?: boolean;
    }>
  >([]);
  const [qbankSummary, setQbankSummary] = useState<{
    source_count: number;
    question_count: number;
  } | null>(null);
  const [expandedQbankTopic, setExpandedQbankTopic] = useState<string | null>(null);
  const [qbankFlowsByTopic, setQbankFlowsByTopic] = useState<Record<string, CurriculumTopicFlow[]>>({});
  const [loadingQbank, setLoadingQbank] = useState(false);
  const [loadingSubTopicKey, setLoadingSubTopicKey] = useState<string | null>(null);
  const [qbankError, setQbankError] = useState<string | null>(null);
  const [qbankFlags, setQbankFlags] = useState<QbankFlags>(DEFAULT_QBANK_FLAGS);
  const [smartStrip, setSmartStrip] = useState<SmartStripData | null>(null);
  const [loadingSmartStrip, setLoadingSmartStrip] = useState(false);
  const [launchingQuickStart, setLaunchingQuickStart] = useState(false);
  const [warmupDismissedBySubject, setWarmupDismissedBySubject] = useState<Record<string, boolean>>({});
  const [streakPopoverOpen, setStreakPopoverOpen] = useState(false);
  const [pyqFilterOpen, setPyqFilterOpen] = useState(false);
  const [pyqFacets, setPyqFacets] = useState<PyqFacetsData | null>(null);
  const [loadingPyqFacets, setLoadingPyqFacets] = useState(false);
  const [selectedPyqExam, setSelectedPyqExam] = useState<string | null>(null);
  const [selectedPyqYear, setSelectedPyqYear] = useState<number | null>(null);
  const [pyqCount, setPyqCount] = useState<10 | 20 | 30 | 50>(30);
  const [pyqFreshness, setPyqFreshness] = useState<'fresh' | 'wrong' | 'any'>('fresh');
  const [pyqSheetError, setPyqSheetError] = useState<string | null>(null);
  const [pyqExhaustedInfo, setPyqExhaustedInfo] = useState<{ total: number; wrong: number; label: string } | null>(null);
  const [appliedPyqFilter, setAppliedPyqFilter] = useState<{ exam: string | null; year: number | null } | null>(null);
  const [difficultyByTopic, setDifficultyByTopic] = useState<Record<string, 'all' | 'mixed' | 'easy' | 'medium' | 'hard'>>({});
  const [difficultyCountByTopic, setDifficultyCountByTopic] = useState<Record<string, 10 | 20 | 25 | 50>>({});
  const [difficultyErrorByTopic, setDifficultyErrorByTopic] = useState<Record<string, string | null>>({});
  const [difficultyExhaustedByTopic, setDifficultyExhaustedByTopic] = useState<Record<string, boolean>>({});
  const [qbankView, setQbankView] = useState<'sets' | 'micro'>(() => {
    try {
      return localStorage.getItem('neetforge:qbankView') === 'micro' ? 'micro' : 'sets';
    } catch {
      return 'sets';
    }
  });

  const handleQbankViewChange = (next: 'sets' | 'micro') => {
    setQbankView(next);
    try {
      localStorage.setItem('neetforge:qbankView', next);
    } catch {
      // ignore storage failure
    }
  };

  // Learn Hub / Q-Bank opens on its OWN remembered subject (default Physics) instead of whatever subject another
  // page (tests, NCERT, toppers…) left in the shared study context. A subject in the URL still wins (effect below).
  const subjectInitDone = useRef(false);
  useEffect(() => {
    if (subjectInitDone.current) return;
    subjectInitDone.current = true;
    if (params.subject || searchParams.get('subject')) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(LEARN_SUBJECT_STORAGE_KEY);
    } catch {
      stored = null;
    }
    const restored = normalizeSubject(stored).subject ?? 'physics';
    if (restored !== activeSubject) setActiveSubject(restored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skipFirstSubjectSave = useRef(true);
  useEffect(() => {
    // First run carries the stale shared subject; only persist real changes made after mount.
    if (skipFirstSubjectSave.current) {
      skipFirstSubjectSave.current = false;
      return;
    }
    try {
      localStorage.setItem(LEARN_SUBJECT_STORAGE_KEY, activeSubject);
    } catch {
      // ignore storage failure
    }
  }, [activeSubject]);

  useEffect(() => {
    const rawSubject = params.subject || searchParams.get('subject');
    if (rawSubject) {
      const normalized = normalizeSubject(rawSubject);
      if (normalized.subject) {
        setActiveSubject(normalized.subject);
      }
      if (normalized.bioSub !== 'all') {
        setActiveBioSub(normalized.bioSub);
      }
    }
    const tabFromUrl = params.tab || searchParams.get('tab');
    if (tabFromUrl && !qbankOnly) {
      setActiveTab(parseLearnTab(tabFromUrl));
    }
  }, [params.subject, params.tab, searchParams, setActiveSubject, setActiveBioSub, qbankOnly]);

  useEffect(() => {
    let cancelled = false;

    const loadChapters = async () => {
      setLoadingChapters(true);
      setChapters([]);
      setSelectedChapterKey(ALL_CHAPTERS_VALUE);
      setChapterDetail(null);
      setChapterReactions({});
      setReactionsHealthy(false);
      setQbankTopics([]);
      setQbankFlowsByTopic({});
      setFormulaTopics([]);
      setFlashcardDeck([]);
      setPyqFacets(null);
      setSelectedPyqExam(null);
      setSelectedPyqYear(null);
      setAppliedPyqFilter(null);
      setPyqSheetError(null);
      setPyqExhaustedInfo(null);
      setDifficultyByTopic({});
      setDifficultyErrorByTopic({});
      setDifficultyExhaustedByTopic({});

      // Chapter-first index: one row per real NEET chapter, merged across Q-Bank sources and Toppers rows.
      try {
        const indexRes = await apiService.curriculum.getChapterIndex(activeSubject);
        const rows: ChapterIndexRow[] = Array.isArray(indexRes.data?.data) ? indexRes.data.data : [];
        if (!cancelled && rows.length > 0) {
          setChapters(
            rows.map((row, index) => ({
              key: row.id,
              title: row.isOther ? formatChapterDisplayTitle(row.name) : row.name,
              curriculumChapterId: null,
              resourceSlug: row.resource?.slug || null,
              order: index,
              bioSub: activeSubject === 'biology' ? inferBioSub(row.name) : 'all',
              hasToppers: Boolean(row.resource),
              hasCurriculum: row.question_count > 0,
              availableResourceTypes: row.resource?.availableResourceTypes || [],
              questionCount: row.question_count,
              topicCount: row.source_count,
              chapterId: row.isOther ? null : row.id,
              classLevel: row.class,
              unit: row.unit,
              oldSyllabus: row.oldSyllabus,
              types: row.types,
              sourceCount: row.source_count,
            }))
          );
          setLoadingChapters(false);
          return;
        }
      } catch {
        // Older backend without the chapter index: fall back to the source-bucket list below.
      }
      if (cancelled) return;

      const [currRes, toppersRes] = await Promise.allSettled([
        apiService.curriculum.getChapters(activeSubject),
        apiService.chapterResources.getChapters(activeSubject),
      ]);

      if (cancelled) return;

      const mergedMap = new Map<string, MergedChapter>();

      if (currRes.status === 'fulfilled') {
        const list: CurriculumChapterRaw[] = Array.isArray(currRes.value.data?.data)
          ? currRes.value.data.data
          : [];
        list
          .filter((item) => !item.isHidden && !/\bLECTURE\s+VIDEOS?\b/i.test(item._id) && item.type !== 'video')
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
          .forEach((item, index) => {
            const key = normalizeChapterKey(item._id);
            if (!key) return;
            mergedMap.set(key, {
              key,
              title: formatChapterDisplayTitle(item._id),
              curriculumChapterId: item._id,
              resourceSlug: null,
              order: item.order ?? index + 1,
              bioSub: activeSubject === 'biology' ? inferBioSub(item._id, item.type) : 'all',
              hasToppers: false,
              hasCurriculum: true,
              questionCount: item.question_count,
              topicCount: item.topic_count,
            });
          });
      }

      if (toppersRes.status === 'fulfilled') {
        const list: ResourceChapterSummary[] = Array.isArray(toppersRes.value.data?.data)
          ? toppersRes.value.data.data
          : [];
        list.forEach((item, index) => {
          const key = normalizeChapterKey(item.chapterName || item.slug);
          if (!key) return;
          const existing = mergedMap.get(key);
          const availableTypes: ResourceTypeKey[] = Array.isArray(item.availableResourceTypes)
            ? item.availableResourceTypes
            : [
                ...(item.hasNotes ? (['notes'] as const) : []),
                ...(item.podcastCount > 0 ? (['podcasts'] as const) : []),
                ...(item.crosswordCount > 0 ? (['crosswords'] as const) : []),
                ...(item.memeCount > 0 ? (['memes'] as const) : []),
                ...(item.gridlockCount > 0 ? (['gridlocks'] as const) : []),
              ];
          if (existing) {
            existing.resourceSlug = item.slug;
            existing.hasToppers = true;
            existing.availableResourceTypes = availableTypes;
          } else {
            mergedMap.set(key, {
              key,
              title: item.chapterName,
              curriculumChapterId: null,
              resourceSlug: item.slug,
              order: 1000 + index,
              bioSub: activeSubject === 'biology' ? inferBioSub(item.chapterName) : 'all',
              hasToppers: true,
              hasCurriculum: false,
              availableResourceTypes: availableTypes,
            });
          }
        });
      }

      setChapters(Array.from(mergedMap.values()).sort((a, b) => a.order - b.order));
      setLoadingChapters(false);
    };

    loadChapters();
    return () => {
      cancelled = true;
    };
  }, [activeSubject]);

  const filteredChapters = useMemo(() => {
    if (activeSubject !== 'biology' || activeBioSub === 'all') {
      return chapters;
    }
    return chapters.filter((ch) => ch.bioSub === 'all' || ch.bioSub === activeBioSub);
  }, [chapters, activeSubject, activeBioSub]);

  useEffect(() => {
    if (loadingChapters) return;

    if (filteredChapters.length === 0) {
      setSelectedChapterKey(ALL_CHAPTERS_VALUE);
      return;
    }

    const urlChapterParam =
      params.chapterSlug ||
      searchParams.get('chapterSlug') ||
      searchParams.get('chapterId') ||
      '';
    const urlNormalizedKey = normalizeChapterKey(decodeURIComponent(urlChapterParam));

    if (urlChapterParam && urlChapterParam !== ALL_CHAPTERS_VALUE) {
      const matchedFromUrl = filteredChapters.find(
        (ch) =>
          ch.key === urlNormalizedKey ||
          ch.resourceSlug === urlChapterParam ||
          ch.curriculumChapterId === urlChapterParam
      );
      if (matchedFromUrl) {
        setSelectedChapterKey(matchedFromUrl.key);
        return;
      }
    }

    if (
      selectedChapterKey !== ALL_CHAPTERS_VALUE &&
      filteredChapters.some((ch) => ch.key === selectedChapterKey)
    ) {
      return;
    }

    const stored = lastChapterBySubject[activeSubject];
    if (stored) {
      const storedKey = normalizeChapterKey(stored.chapterSlug || stored.chapterTitle || stored.chapterId);
      const matchedFromStudy = filteredChapters.find(
        (ch) =>
          ch.key === storedKey ||
          ch.curriculumChapterId === stored.chapterId ||
          ch.resourceSlug === stored.chapterSlug
      );
      if (matchedFromStudy) {
        setSelectedChapterKey(matchedFromStudy.key);
        return;
      }
    }

    setSelectedChapterKey(ALL_CHAPTERS_VALUE);
  }, [
    loadingChapters,
    filteredChapters,
    params.chapterSlug,
    searchParams,
    activeSubject,
    lastChapterBySubject,
    selectedChapterKey,
  ]);

  const selectedChapter = useMemo(() => {
    if (selectedChapterKey === ALL_CHAPTERS_VALUE) return null;
    return filteredChapters.find((ch) => ch.key === selectedChapterKey) ?? null;
  }, [filteredChapters, selectedChapterKey]);

  const isAllChapters = selectedChapterKey === ALL_CHAPTERS_VALUE || selectedChapter === null;
  const isChapterReady = !loadingChapters && !isAllChapters && selectedChapter !== null;

  const taxonomyItems = useMemo<TaxonomyItem[]>(() => {
    const allOption: TaxonomyItem = {
      value: ALL_CHAPTERS_VALUE,
      label: 'All Chapters',
      badge: `${filteredChapters.length} chapters`,
      keywords: ['all', 'all chapters', SUBJECT_META[activeSubject].label],
    };

    const chapterOptions: TaxonomyItem[] = filteredChapters.map((ch) => ({
      value: ch.key,
      label: ch.title,
      badge:
        activeSubject === 'biology' && ch.bioSub !== 'all'
          ? ch.bioSub === 'botany'
            ? 'Botany'
            : 'Zoology'
          : undefined,
      keywords: [ch.title, ch.key, ch.resourceSlug ?? '', ch.curriculumChapterId ?? ''],
    }));

    return [allOption, ...chapterOptions];
  }, [filteredChapters, activeSubject]);

  const syncLearnUrl = useCallback(
    (subject: string, chapter: MergedChapter | null, tab: LearnTab) => {
      if (qbankOnly) {
        const qbankBase = `/app/qbank/${subject}`;
        navigate(
          chapter ? `${qbankBase}/${encodeURIComponent(chapter.resourceSlug || chapter.key)}` : qbankBase,
          { replace: true }
        );
        return;
      }
      if (!chapter) {
        navigate(`/app/learn/${subject}?tab=${tab}`, { replace: true });
        return;
      }
      const slug = encodeURIComponent(chapter.resourceSlug || chapter.key);
      navigate(`/app/learn/${subject}/${slug}/${tab}`, { replace: true });
    },
    [navigate, qbankOnly]
  );

  const handleSelectChapter = useCallback(
    (nextKey: string) => {
      if (nextKey === ALL_CHAPTERS_VALUE) {
        setSelectedChapterKey(ALL_CHAPTERS_VALUE);
        setLastChapter(activeSubject, null);
        syncLearnUrl(activeSubject, null, activeTab);
        return;
      }

      const matched = filteredChapters.find((ch) => ch.key === nextKey);
      if (!matched) return;
      setSelectedChapterKey(matched.key);
      setLastChapter(activeSubject, {
        chapterId: matched.curriculumChapterId || matched.resourceSlug || matched.key,
        chapterSlug: matched.resourceSlug || matched.key,
        chapterTitle: matched.title,
      });
      syncLearnUrl(activeSubject, matched, activeTab);
    },
    [activeSubject, activeTab, filteredChapters, setLastChapter, syncLearnUrl]
  );

  const handleTabChange = (nextTabValue: string) => {
    const nextTab = parseLearnTab(nextTabValue);
    setActiveTab(nextTab);
    syncLearnUrl(activeSubject, selectedChapter, nextTab);
  };

  useEffect(() => {
    if (!isChapterReady || !selectedChapter || activeTab !== 'notes') {
      if (isAllChapters) {
        setChapterDetail(null);
        setChapterReactions({});
        setReactionsHealthy(false);
      }
      return;
    }

    let cancelled = false;

    const loadNotesAndReactions = async () => {
      setLoadingNotes(true);
      setActiveViewerResource(null);
      setCrosswordIndex(null);
      setMemeSlideIndex(null);

      const resourcesPromise =
        selectedChapter.hasToppers && selectedChapter.resourceSlug
          ? apiService.chapterResources.getChapterDetail(activeSubject, selectedChapter.resourceSlug)
          : Promise.resolve(null);

      const reactionsPromise =
        selectedChapter.hasCurriculum && selectedChapter.curriculumChapterId
          ? apiService.curriculum.getResourceReactions(selectedChapter.curriculumChapterId)
          : Promise.resolve(null);

      const [resourcesRes, reactionsRes] = await Promise.allSettled([
        resourcesPromise,
        reactionsPromise,
      ]);

      if (cancelled) return;

      if (resourcesRes.status === 'fulfilled' && resourcesRes.value) {
        setChapterDetail(resourcesRes.value.data?.data || null);
      } else {
        setChapterDetail(null);
      }

      if (reactionsRes.status === 'fulfilled' && reactionsRes.value) {
        setChapterReactions(reactionsRes.value.data?.data || {});
        setReactionsHealthy(true);
      } else {
        setChapterReactions({});
        setReactionsHealthy(false);
      }

      setLoadingNotes(false);
    };

    loadNotesAndReactions();
    return () => {
      cancelled = true;
    };
  }, [activeTab, activeSubject, isChapterReady, isAllChapters, selectedChapter]);

  useEffect(() => {
    if (loadingChapters || activeTab !== 'formulas') return;
    let cancelled = false;

    const loadFormulas = async () => {
      setLoadingFormulas(true);
      try {
        if (isAllChapters || !selectedChapter) {
          const [subRes, sumRes] = await Promise.allSettled([
            apiService.formulas.getSubjects(),
            apiService.revision.getHubSummary(),
          ]);
          if (cancelled) return;
          setFormulaSubjects(
            subRes.status === 'fulfilled' && subRes.value.data?.success
              ? subRes.value.data.data || []
              : []
          );
          if (sumRes.status === 'fulfilled' && sumRes.value.data?.success) {
            setRevisionSummary(sumRes.value.data.data || null);
          }
          setFormulaTopics([]);
          setFormulaProgressSummary([]);
        } else {
          const [topicsRes, progRes] = await Promise.allSettled([
            apiService.formulas.getTopics(selectedChapter.title),
            apiService.formulas.getChapterProgress(selectedChapter.title),
          ]);
          if (cancelled) return;
          setFormulaTopics(
            topicsRes.status === 'fulfilled' && topicsRes.value.data?.success
              ? topicsRes.value.data.data || []
              : []
          );
          setFormulaProgressSummary(
            progRes.status === 'fulfilled' && progRes.value.data?.success
              ? progRes.value.data.data || []
              : []
          );
        }
      } catch {
        if (!cancelled) {
          setFormulaTopics([]);
          setFormulaProgressSummary([]);
          setFormulaSubjects([]);
        }
      } finally {
        if (!cancelled) setLoadingFormulas(false);
      }
    };

    loadFormulas();
    return () => {
      cancelled = true;
    };
  }, [activeTab, loadingChapters, isAllChapters, selectedChapter]);

  useEffect(() => {
    if (loadingChapters || activeTab !== 'flashcards') return;
    let cancelled = false;

    const loadFlashcards = async () => {
      setLoadingFlashcards(true);
      try {
        if (isAllChapters || !selectedChapter) {
          const [subRes, sumRes] = await Promise.allSettled([
            apiService.flashcards.getSubjects(),
            apiService.revision.getHubSummary(),
          ]);
          if (cancelled) return;
          setFlashcardSubjects(
            subRes.status === 'fulfilled' && subRes.value.data?.success
              ? subRes.value.data.data || []
              : []
          );
          if (sumRes.status === 'fulfilled' && sumRes.value.data?.success) {
            setRevisionSummary(sumRes.value.data.data || null);
          }
          setFlashcardDeck([]);
        } else {
          const [deckRes, subRes] = await Promise.allSettled([
            apiService.flashcards.getChapterDeck(selectedChapter.title, { limit: 60 }),
            flashcardSubjects.length === 0
              ? apiService.flashcards.getSubjects()
              : Promise.resolve(null),
          ]);
          if (cancelled) return;
          setFlashcardDeck(
            deckRes.status === 'fulfilled' &&
              deckRes.value.data?.success &&
              Array.isArray(deckRes.value.data.data)
              ? deckRes.value.data.data
              : []
          );
          if (subRes.status === 'fulfilled' && subRes.value?.data?.success) {
            setFlashcardSubjects(subRes.value.data.data || []);
          }
        }
      } catch {
        if (!cancelled) {
          setFlashcardDeck([]);
          setFlashcardSubjects([]);
        }
      } finally {
        if (!cancelled) setLoadingFlashcards(false);
      }
    };

    loadFlashcards();
    return () => {
      cancelled = true;
    };
  }, [activeTab, loadingChapters, isAllChapters, selectedChapter, flashcardSubjects.length]);

  useEffect(() => {
    if (activeTab !== 'pyqs' || pyqsLoaded) return;
    let cancelled = false;

    const loadPyqs = async () => {
      setLoadingPyqs(true);
      try {
        const res = await apiService.pyqMarkedNCERT.getAllPYQData();
        if (!cancelled && res.data?.success && res.data?.data) {
          const data = res.data.data;
          const botany: PyqTopicItem[] = (data.biology?.botany || []).map((t: PyqTopicItem) => ({
            ...t,
            bioSub: 'botany',
          }));
          const zoology: PyqTopicItem[] = (data.biology?.zoology || []).map((t: PyqTopicItem) => ({
            ...t,
            bioSub: 'zoology',
          }));
          setPyqDataBySubject({
            physics: data.physics || [],
            chemistry: data.chemistry || [],
            biology: [...botany, ...zoology],
          });
          setPyqsLoaded(true);
        }
      } catch {
        // Show empty state if fetch fails
      } finally {
        if (!cancelled) setLoadingPyqs(false);
      }
    };

    loadPyqs();
    return () => {
      cancelled = true;
    };
  }, [activeTab, pyqsLoaded]);

  const getQbankKey = (item: { topic: string; curriculumChapterId?: string }) =>
    item.curriculumChapterId ? `${item.curriculumChapterId}::${item.topic}` : item.topic;

  useEffect(() => {
    if (!isChapterReady || !selectedChapter || activeTab !== 'qbank') {
      if (isAllChapters) {
        setQbankTopics([]);
        setQbankSummary(null);
        setQbankFlowsByTopic({});
        setQbankError(null);
      }
      return;
    }

    let cancelled = false;

    const loadQbank = async () => {
      setLoadingQbank(true);
      setQbankError(null);
      setQbankSummary(null);
      setExpandedQbankTopic(null);
      setQbankFlowsByTopic({});
      try {
        const res = selectedChapter.curriculumChapterId
          ? await apiService.curriculum.getTopics(
              activeSubject,
              selectedChapter.curriculumChapterId
            )
          : await apiService.curriculum.getChapterQbank(
              activeSubject,
              selectedChapter.title,
              selectedChapter.chapterId
            );
        const list = res.data?.data || [];
        if (cancelled) return;
        setQbankTopics(list);
        setQbankSummary(res.data?.summary || null);
        if (list.length > 0) {
          const firstItem = list[0];
          const firstKey = getQbankKey(firstItem);
          const firstChapterId = firstItem.curriculumChapterId || selectedChapter.curriculumChapterId;
          setExpandedQbankTopic(firstKey);
          if (firstChapterId) {
            const subRes = await apiService.curriculum.getSubTopics(
              activeSubject,
              firstChapterId,
              firstItem.topic,
              qbankView
            );
            if (!cancelled) {
              setQbankFlowsByTopic({ [firstKey]: subRes.data?.data || [] });
            }
          }
        }
      } catch {
        if (!cancelled) {
          setQbankTopics([]);
          setQbankError('Could not load Q-Bank topics for this chapter.');
        }
      } finally {
        if (!cancelled) setLoadingQbank(false);
      }
    };

    loadQbank();
    return () => {
      cancelled = true;
    };
  }, [activeTab, activeSubject, isChapterReady, isAllChapters, selectedChapter, qbankView]);

  const subjectFormulaChapters = useMemo(() => {
    const matchedSubject = formulaSubjects.find(
      (s) => normalizeSubject(s.title).subject === activeSubject
    );
    return matchedSubject?.chapters || [];
  }, [formulaSubjects, activeSubject]);

  const subjectFlashcardChapters = useMemo(() => {
    const matchedSubject = flashcardSubjects.find(
      (s) => normalizeSubject(s.title).subject === activeSubject
    );
    return matchedSubject?.chapters || [];
  }, [flashcardSubjects, activeSubject]);

  const formulaTopicStats = useMemo(() => {
    return formulaTopics.reduce<Record<string, { memorized: number; revision: number }>>((acc, topic) => {
      const topicProgress = formulaProgressSummary.filter((p) => p.topicTitle === topic.title);
      acc[topic._id || topic.title] = {
        memorized: topicProgress.filter((p) => p.status === 'memorized').length,
        revision: topicProgress.filter((p) => p.status === 'need_revision').length,
      };
      return acc;
    }, {});
  }, [formulaTopics, formulaProgressSummary]);

  const selectedFlashcardChapterMeta = useMemo(() => {
    if (!selectedChapter) return null;
    return (
      subjectFlashcardChapters.find(
        (ch: any) => normalizeChapterKey(ch.title) === selectedChapter.key
      ) || null
    );
  }, [subjectFlashcardChapters, selectedChapter]);

  const qbankChapterStats = useMemo(() => {
    const loadedSubs = Object.values(qbankFlowsByTopic).flatMap((flows) =>
      flows.flatMap((flow) => flow.sub_topics.filter((sub) => sub.uid_count > 0))
    );
    const total = loadedSubs.length;
    const completed = loadedSubs.filter((sub) => Boolean(sub.progress?.completed)).length;
    const bestScoreSum = loadedSubs.reduce(
      (sum, sub) => sum + Number(sub.progress?.bestScore || 0),
      0
    );
    return {
      total,
      completed,
      completionPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
      averageBest: total > 0 ? Math.round(bestScoreSum / total) : 0,
    };
  }, [qbankFlowsByTopic]);

  const toppersChapters = useMemo(
    () => filteredChapters.filter((ch) => ch.hasToppers),
    [filteredChapters]
  );

  const curriculumChapters = useMemo(
    () => filteredChapters.filter((ch) => ch.hasCurriculum),
    [filteredChapters]
  );

  const tiles = useMemo(() => getResourceTiles(chapterDetail), [chapterDetail]);

  const handleToggleReaction = async (resourceType: string, reactionType: 'like' | 'dislike') => {
    if (!selectedChapter?.curriculumChapterId) return;
    const chapterId = selectedChapter.curriculumChapterId;
    const current = chapterReactions[resourceType] || { likes: 0, dislikes: 0, userReaction: 'none' };
    const nextReaction = current.userReaction === reactionType ? 'none' : reactionType;

    setChapterReactions((prev) => {
      const prevEntry = prev[resourceType] || { likes: 0, dislikes: 0, userReaction: 'none' };
      const updated = { ...prevEntry };
      if (prevEntry.userReaction === reactionType) {
        updated.userReaction = 'none';
        if (reactionType === 'like') updated.likes = Math.max(0, updated.likes - 1);
        if (reactionType === 'dislike') updated.dislikes = Math.max(0, updated.dislikes - 1);
      } else {
        if (prevEntry.userReaction === 'like') updated.likes = Math.max(0, updated.likes - 1);
        if (prevEntry.userReaction === 'dislike') updated.dislikes = Math.max(0, updated.dislikes - 1);
        updated.userReaction = reactionType;
        if (reactionType === 'like') updated.likes += 1;
        if (reactionType === 'dislike') updated.dislikes += 1;
      }
      return { ...prev, [resourceType]: updated };
    });

    try {
      await apiService.curriculum.toggleResourceReaction({
        chapterId,
        resourceType,
        reaction: nextReaction,
      });
    } catch {
      // Keep UI responsive
    }
  };

  const openFormulaTopicViewer = async (topicTitle: string, chapterTitle: string) => {
    setOpeningFormulaTopic(topicTitle);
    try {
      const res = await apiService.formulas.getCards(topicTitle);
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        navigate('/app/formula-cards/viewer', {
          state: {
            subjectTitle: activeSubject,
            chapterTitle,
            topicTitle,
            cards: res.data.data,
            startIndex: 0,
          },
        });
      }
    } finally {
      setOpeningFormulaTopic(null);
    }
  };

  const toggleQbankTopic = async (topicItem: { topic: string; curriculumChapterId?: string }) => {
    const itemKey = getQbankKey(topicItem);
    const chapterId = topicItem.curriculumChapterId || selectedChapter?.curriculumChapterId;
    if (expandedQbankTopic === itemKey) {
      setExpandedQbankTopic(null);
      return;
    }
    setExpandedQbankTopic(itemKey);
    if (qbankFlowsByTopic[itemKey] || !chapterId) return;

    try {
      const res = await apiService.curriculum.getSubTopics(
        activeSubject,
        chapterId,
        topicItem.topic,
        qbankView
      );
      setQbankFlowsByTopic((prev) => ({
        ...prev,
        [itemKey]: res.data?.data || [],
      }));
    } catch {
      setQbankError('Failed to load sub-topics.');
    }
  };

  const launchQbankTest = async (
    topicItem: { topic: string; curriculumChapterId?: string },
    subTopic: CurriculumSubTopic
  ) => {
    const chapterId = topicItem.curriculumChapterId || selectedChapter?.curriculumChapterId;
    if (!chapterId || !subTopic.uids?.length) return;
    const key = `${getQbankKey(topicItem)}::${subTopic.subTopic}`;
    setLoadingSubTopicKey(key);
    setQbankError(null);
    try {
      const runRes = await apiService.curriculum.startRun({
        subject: activeSubject,
        chapterId,
        topic: topicItem.topic,
        subTopic: subTopic.subTopic,
        mode: 'test',
        uids: subTopic.uids,
        ...(qbankFlags.qb_quiz_revise && (subTopic.flashcard_count ?? 0) > 0
          ? { excludeTypes: ['flashcard'] }
          : {}),
      });
      const rawQuestions = runRes.data?.data?.questions || [];
      const curriculumRun = runRes.data?.data?.run || null;
      if (rawQuestions.length === 0) {
        setQbankError('No questions found for this sub-topic.');
        return;
      }
      navigate('/app/curriculum-quiz-instructions', {
        state: {
          returnTo: qbankOnly ? '/app/qbank' : '/app/learn',
          questions: rawQuestions,
          title: `${subTopic.subTopic} – Test`,
          duration: Math.max(Math.ceil(rawQuestions.length * 1.5), 5),
          subject: activeSubject,
          topic: subTopic.subTopic,
          curriculumContext: {
            subject: activeSubject,
            chapterId,
            topic: topicItem.topic,
            subTopic: subTopic.subTopic,
            uids: subTopic.uids,
            mode: 'test',
          },
          curriculumRun,
        },
      });
    } catch {
      setQbankError('Could not launch test session. Please try again.');
    } finally {
      setLoadingSubTopicKey(null);
    }
  };

  const isWarmupDismissed = (subj: CanonicalSubject) => {
    if (warmupDismissedBySubject[subj]) return true;
    try {
      return localStorage.getItem(`neetforge:warmupDismissed:${subj}`) === '1';
    } catch {
      return false;
    }
  };

  const dismissWarmup = (subj: CanonicalSubject) => {
    setWarmupDismissedBySubject((prev) => ({ ...prev, [subj]: true }));
    try {
      localStorage.setItem(`neetforge:warmupDismissed:${subj}`, '1');
    } catch {
    }
  };

  const fetchSmartStrip = useCallback(async () => {
    setLoadingSmartStrip(true);
    try {
      const res = await apiService.curriculum.getSmartStrip(activeSubject);
      const data = res.data?.data as SmartStripData | undefined;
      if (data) {
        setSmartStrip(data);
        if (data.flags) {
          setQbankFlags((prev) => ({ ...prev, ...data.flags }));
        }
        if (data.type) {
          void logEvent('qb_strip_shown', { type: data.type, subject: activeSubject });
        }
      }
    } catch {
      setSmartStrip(null);
    } finally {
      setLoadingSmartStrip(false);
    }
  }, [activeSubject]);

  useEffect(() => {
    if (activeTab !== 'qbank') return;
    void fetchSmartStrip();
    const onFocus = () => {
      void fetchSmartStrip();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [activeTab, fetchSmartStrip]);

  const navigateWithRun = (
    run: Record<string, unknown> & { chapterId?: string; topic?: string; subTopic?: string; uids?: number[] } | null,
    rawQuestions: unknown[],
    title: string,
    topicLabel: string,
    extra?: { pool?: QuickPoolSummary | null; round?: number }
  ) => {
    if (!rawQuestions.length) {
      setQbankError('No matching questions found.');
      return;
    }
    navigate('/app/curriculum-quiz-instructions', {
      state: {
        returnTo: qbankOnly ? '/app/qbank' : '/app/learn',
        questions: rawQuestions,
        title: `${title} – Test`,
        duration: Math.max(Math.ceil(rawQuestions.length * 1.5), 5),
        subject: activeSubject,
        topic: topicLabel,
        curriculumContext: {
          subject: activeSubject,
          chapterId: run?.chapterId || '__quick__',
          topic: run?.topic || topicLabel,
          subTopic: run?.subTopic || title,
          uids: run?.uids || [],
          mode: 'test',
        },
        curriculumRun: run,
        quickPool: extra?.pool || null,
        quickRound: extra?.round || 1,
      },
    });
  };

  const formatQuickStartError = (
    err: ApiErrorLike,
    params: {
      kind: 'warmup' | 'weak_fix' | 'pyq' | 'difficulty';
      freshness?: 'fresh' | 'wrong' | 'any';
      topic?: string;
      filters?: { difficulty?: string; pyqYear?: number; pyqExam?: string };
    }
  ): string => {
    if (err?.code === 'ECONNABORTED') {
      return 'Taking longer than usual — retry';
    }
    if (err?.response?.status === 429) {
      return 'Please wait a few seconds before starting another quiz.';
    }
    if (!err?.response) {
      return "Couldn't load questions. Check your connection — Retry";
    }
    const code = err?.response?.data?.code;
    if (code === 'NO_MATCH' || err?.response?.status === 404) {
      if (params.freshness === 'wrong') {
        return 'No wrong questions left to revise for this selection.';
      }
      if (params.kind === 'pyq') {
        const filterLabel = [params.filters?.pyqExam, params.filters?.pyqYear].filter(Boolean).join(' ');
        return filterLabel
          ? `No ${filterLabel} PYQs found in ${subjectMeta.label}. Try another year.`
          : `No PYQs found in ${subjectMeta.label}. Try another filter.`;
      }
      if (params.kind === 'difficulty') {
        return `No ${params.filters?.difficulty || ''} questions available in ${params.topic || 'this topic'}.`;
      }
      return err?.response?.data?.error || 'No matching questions found for this selection.';
    }
    return "Couldn't load questions. Please try again.";
  };

  // Deep link from the AI assistant: /app/qbank with state.resumeRunId resumes that run.
  const resumeRunIdFromState = (location.state as { resumeRunId?: string } | null)?.resumeRunId;
  useEffect(() => {
    if (!resumeRunIdFromState) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiService.curriculum.getRun(resumeRunIdFromState);
        if (cancelled) return;
        const run = res.data?.data?.run || null;
        navigateWithRun(run, res.data?.data?.questions || [], run?.subTopic || 'Resume', run?.topic || 'Q-Bank');
      } catch {
        if (!cancelled) setQbankError('Could not resume run.');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeRunIdFromState]);

  const launchQuickStart = async (params: {
    kind: 'warmup' | 'weak_fix' | 'pyq' | 'difficulty';
    count?: number;
    freshness?: 'fresh' | 'wrong' | 'any';
    chapterId?: string;
    topic?: string;
    filters?: {
      difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';
      pyqYear?: number;
      pyqExam?: string;
      onlyPyq?: boolean;
    };
    inlineErrorTarget?: 'pyq' | 'difficulty';
    topicKey?: string;
  }): Promise<{ ok: boolean; exhausted?: boolean; pool?: QuickPoolSummary | null; error?: string }> => {
    setLaunchingQuickStart(true);
    if (params.inlineErrorTarget === 'pyq') {
      setPyqSheetError(null);
    } else if (params.inlineErrorTarget === 'difficulty' && params.topicKey) {
      setDifficultyErrorByTopic((prev) => ({ ...prev, [params.topicKey!]: null }));
    } else {
      setQbankError(null);
    }
    try {
      const { inlineErrorTarget: _ignoredTarget, topicKey: _ignoredKey, ...apiParams } = params;
      const res = await apiService.curriculum.quickStartRun({
        subject: activeSubject,
        ...apiParams,
      });
      const payload = res.data?.data || {};
      const run = payload.run || null;
      const rawQuestions = payload.questions || [];
      const pool = payload.pool || null;
      const round = payload.round || 1;

      if (payload.exhausted || !run) {
        if (params.inlineErrorTarget === 'pyq') {
          const label = [params.filters?.pyqExam, params.filters?.pyqYear].filter(Boolean).join(' ') || subjectMeta.label;
          setPyqExhaustedInfo({
            total: Number(pool?.total || 0),
            wrong: Number(pool?.wrong || 0),
            label,
          });
        } else if (params.inlineErrorTarget === 'difficulty' && params.topicKey) {
          setDifficultyExhaustedByTopic((prev) => ({ ...prev, [params.topicKey!]: true }));
        }
        return { ok: false, exhausted: true, pool };
      }

      if (params.kind === 'warmup') void logEvent('qb_warmup_started', { subject: activeSubject });
      if (params.kind === 'weak_fix') void logEvent('qb_fix_started', { subject: activeSubject, topic: params.topic });
      if (params.kind === 'pyq') {
        setAppliedPyqFilter({
          exam: params.filters?.pyqExam || null,
          year: params.filters?.pyqYear || null,
        });
        setPyqFilterOpen(false);
        void logEvent('qb_pyq_started', {
          exam: params.filters?.pyqExam || 'all',
          year: params.filters?.pyqYear || 0,
        });
      }
      navigateWithRun(run, rawQuestions, run?.subTopic || 'Quick Practice', run?.topic || 'Quick Practice', {
        pool,
        round,
      });
      return { ok: true, pool };
    } catch (err: unknown) {
      const msg = formatQuickStartError(err as ApiErrorLike, params);
      if (params.inlineErrorTarget === 'pyq') {
        setPyqSheetError(msg);
      } else if (params.inlineErrorTarget === 'difficulty' && params.topicKey) {
        setDifficultyErrorByTopic((prev) => ({ ...prev, [params.topicKey!]: msg }));
      } else {
        setQbankError(msg);
      }
      return { ok: false, error: msg };
    } finally {
      setLaunchingQuickStart(false);
    }
  };

  const handleSmartStripClick = async () => {
    if (!smartStrip?.type || launchingQuickStart) return;
    void logEvent('qb_strip_clicked', { type: smartStrip.type, subject: activeSubject });
    if (smartStrip.type === 'resume' && smartStrip.payload?.runId) {
      setLaunchingQuickStart(true);
      setQbankError(null);
      try {
        const res = await apiService.curriculum.getRun(smartStrip.payload.runId);
        const run = res.data?.data?.run || null;
        const rawQuestions = res.data?.data?.questions || [];
        navigateWithRun(run, rawQuestions, run?.subTopic || 'Resume', run?.topic || 'Q-Bank');
      } catch (err: unknown) {
        const apiErr = err as ApiErrorLike;
        setQbankError(apiErr?.response?.status === 429 ? 'Please wait a few seconds before trying again.' : 'Could not resume run.');
      } finally {
        setLaunchingQuickStart(false);
      }
      return;
    }
    if (smartStrip.type === 'weak_fix') {
      await launchQuickStart({
        kind: 'weak_fix',
        count: 10,
        chapterId: smartStrip.payload?.chapterId,
        topic: smartStrip.payload?.topic,
      });
      return;
    }
    if (smartStrip.type === 'warmup') {
      await launchQuickStart({ kind: 'warmup', count: 10 });
    }
  };

  // Chapter scope for the PYQ sheet: a source doc (curriculumChapterId) or, for merged chapters, the chapter name.
  const pyqScope = useMemo<{ chapterId?: string; topic?: string }>(() => {
    if (!selectedChapter) return {};
    return selectedChapter.curriculumChapterId
      ? { chapterId: selectedChapter.curriculumChapterId }
      : { topic: selectedChapter.title };
  }, [selectedChapter]);

  // Facets are fetched ONCE per sheet open (all exams + years per exam); exam/year taps filter client-side,
  // so nothing reloads or blanks while the user picks.
  const fetchPyqFacets = useCallback(async () => {
    setLoadingPyqFacets(true);
    setPyqSheetError(null);
    try {
      const res = await apiService.curriculum.getPyqFacets(activeSubject, null, pyqScope);
      setPyqFacets(res.data?.data || { exams: [], years: [] });
    } catch {
      setPyqFacets({ exams: [], years: [] });
      setPyqSheetError("Couldn't load PYQ filters. Check your connection — Retry");
    } finally {
      setLoadingPyqFacets(false);
    }
  }, [activeSubject, pyqScope]);

  const handleOpenPyqFilter = useCallback(async () => {
    setPyqFilterOpen(true);
    setPyqSheetError(null);
    setPyqExhaustedInfo(null);
    setPyqFacets(null);
    void logEvent('qb_filter_opened', { subject: activeSubject });
    await fetchPyqFacets();
  }, [activeSubject, fetchPyqFacets]);

  const handleSelectPyqExam = (nextExam: string | null) => {
    setSelectedPyqExam(nextExam);
    setSelectedPyqYear(null);
    setPyqExhaustedInfo(null);
    setPyqSheetError(null);
  };

  // ?openPyq=1 deep link opens the sheet once — not again on every selection.
  const openPyqHandled = useRef(false);
  useEffect(() => {
    if (searchParams.get('openPyq') === '1' && activeTab === 'qbank' && !openPyqHandled.current) {
      openPyqHandled.current = true;
      void handleOpenPyqFilter();
    }
  }, [searchParams, activeTab, handleOpenPyqFilter]);

  const pyqFiltered = useMemo(() => {
    const raw = pyqDataBySubject[activeSubject] || [];
    const byBioSub =
      activeSubject === 'biology' && activeBioSub !== 'all'
        ? raw.filter((item) => item.bioSub === activeBioSub)
        : raw;

    if (!selectedChapter) {
      return { matched: byBioSub, others: [] as PyqTopicItem[] };
    }

    const matched: PyqTopicItem[] = [];
    const others: PyqTopicItem[] = [];
    for (const item of byBioSub) {
      const itemKey = normalizeChapterKey(item.topicName);
      if (
        itemKey === selectedChapter.key ||
        itemKey.includes(selectedChapter.key) ||
        selectedChapter.key.includes(itemKey)
      ) {
        matched.push(item);
      } else {
        others.push(item);
      }
    }
    return { matched, others };
  }, [pyqDataBySubject, activeSubject, activeBioSub, selectedChapter]);

  const renderToppersModalContent = () => {
    if (!chapterDetail || !activeViewerResource) return null;
    switch (activeViewerResource) {
      case 'notes':
        return <NotesViewer notes={chapterDetail.notes} />;
      case 'podcasts':
        return <PodcastViewer podcasts={chapterDetail.podcasts || []} />;
      case 'crosswords':
        return (
          <CrosswordViewer
            crosswords={chapterDetail.crosswords || []}
            selectedIndex={crosswordIndex}
            onSelectIndex={(index) => setCrosswordIndex(index)}
            onBackToList={() => setCrosswordIndex(null)}
          />
        );
      case 'memes':
        return (
          <MemeGalleryViewer
            memes={chapterDetail.memes || []}
            currentIndex={memeSlideIndex}
            onChangeIndex={(index) => setMemeSlideIndex(index)}
          />
        );
      case 'gridlocks':
        return <GridlockViewer gridlocks={chapterDetail.gridlocks || []} />;
      default:
        return null;
    }
  };

  const subjectMeta = SUBJECT_META[activeSubject];
  const headerTheme = SUBJECT_HEADER_THEME[activeSubject];
  const reactionEntries = Object.entries(chapterReactions);
  const hasNotesContent = tiles.length > 0 || (reactionsHealthy && reactionEntries.length > 0);

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-28 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${headerTheme.headerGrad}`}>
        <div className="mx-auto max-w-4xl px-4 py-3 space-y-3 md:max-w-[var(--content-wide)] md:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/app/dashboard'))}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 dark:bg-card/80 hover:bg-white dark:hover:bg-card text-foreground shadow-sm transition-colors md:hidden"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg lg:text-xl font-bold text-foreground truncate">{qbankOnly ? 'Q-Bank' : 'Learn Hub'}</h1>
              <p className="text-xs text-slate-600 dark:text-muted-foreground truncate">
                {selectedChapter
                  ? `${subjectMeta.label} · ${selectedChapter.title}`
                  : `${subjectMeta.label} · All Chapters`}
              </p>
            </div>
            {qbankFlags.qb_streak && (smartStrip?.streak?.currentStreak ?? 0) >= 1 && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStreakPopoverOpen((v) => !v);
                    void logEvent('streak_chip_tapped', { streak: smartStrip?.streak?.currentStreak || 0 });
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 md:whitespace-nowrap md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                >
                  <Flame className="h-3.5 w-3.5 text-amber-500" />
                  <span>{smartStrip?.streak?.currentStreak}</span>
                </button>
                {streakPopoverOpen && (
                  <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-border bg-card p-3 shadow-lg z-40 text-xs">
                    <p className="font-bold text-foreground">
                      {smartStrip?.streak?.currentStreak}-day streak · longest {smartStrip?.streak?.longestStreak || smartStrip?.streak?.currentStreak}
                    </p>
                    {(smartStrip?.streak?.streakFreezes ?? 0) > 0 && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {smartStrip?.streak?.streakFreezes} streak freeze{smartStrip?.streak?.streakFreezes === 1 ? '' : 's'} available
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 md:space-y-0 md:flex md:items-start md:justify-between md:gap-4">
            <SubjectContextBar
              showBioSub
              className="md:min-w-0 md:flex-1"
              onChange={(next) => {
                if (next !== 'all') {
                  syncLearnUrl(next, null, activeTab);
                }
              }}
            />

            <div className="[&_button]:bg-white/85 [&_button]:dark:bg-card/90 [&_button]:shadow-sm md:w-[320px] lg:w-[360px] md:shrink-0">
              <TaxonomyPopoverOrSheet
                items={taxonomyItems}
                value={selectedChapterKey}
                onSelect={handleSelectChapter}
                placeholder={loadingChapters ? 'Loading chapters...' : 'All Chapters'}
                searchPlaceholder={`Search ${subjectMeta.label} chapters...`}
                emptyText="No chapters match your search."
                title={`Select ${subjectMeta.label} Chapter`}
                disabled={loadingChapters}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-4 md:max-w-[var(--content-wide)] md:px-6 lg:px-8 md:pt-5">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          {!qbankOnly && (
          <TabsList className="w-full h-auto justify-start overflow-x-auto no-scrollbar rounded-xl bg-slate-200/85 dark:bg-muted/80 p-1 gap-1 md:overflow-visible">
            {LEARN_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold shrink-0 transition-all lg:px-4 ${headerTheme.activeTab}`}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          )}

          {loadingChapters ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <TabsContent value="notes" className="mt-4 space-y-4">
                {isAllChapters ? (
                  toppersChapters.length > 0 ? (
                    <div className={`space-y-2.5 ${toppersChapters.length > 1 ? 'lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3' : ''}`}>
                      <p className="text-xs font-semibold text-muted-foreground lg:col-span-2">
                        {subjectMeta.label} Notes &amp; Toppers&apos; Essentials ({toppersChapters.length})
                      </p>
                      {toppersChapters.map((ch, idx) => (
                        <button
                          key={ch.key}
                          type="button"
                          onClick={() => handleSelectChapter(ch.key)}
                          className="w-full rounded-2xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-3.5 shadow-sm hover:shadow hover:border-primary/40 flex items-center justify-between gap-3 text-left transition-all lg:h-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${subjectMeta.bgClass} ${subjectMeta.textClass}`}>
                              {String(idx + 1).padStart(2, '0')}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">{ch.title}</p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                {ch.availableResourceTypes?.includes('notes') && (
                                  <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                                    Notes
                                  </span>
                                )}
                                {ch.availableResourceTypes?.includes('podcasts') && (
                                  <span className="rounded-md bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                                    Podcast
                                  </span>
                                )}
                                {ch.availableResourceTypes?.includes('crosswords') && (
                                  <span className="rounded-md bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                                    Crossword
                                  </span>
                                )}
                                {ch.availableResourceTypes?.includes('memes') && (
                                  <span className="rounded-md bg-pink-50 dark:bg-pink-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-pink-700 dark:text-pink-300">
                                    Memes
                                  </span>
                                )}
                                {ch.availableResourceTypes?.includes('gridlocks') && (
                                  <span className="rounded-md bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700 dark:text-purple-300">
                                    Gridlocks
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <EmptyResourceState
                      title="No chapter resources available for this selection."
                      description="Browse all Toppers' Essentials bundles or switch subject."
                      action={
                        <button
                          type="button"
                          onClick={() => navigate(`/app/toppers-essentials/${activeSubject}`)}
                          className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                        >
                          Browse Toppers&apos; Essentials
                        </button>
                      }
                    />
                  )
                ) : loadingNotes ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                ) : hasNotesContent ? (
                  <>
                    {tiles.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-sm font-bold text-foreground">Toppers&apos; Essentials</h2>
                          <span className="text-xs text-muted-foreground">{tiles.length} resource types</span>
                        </div>
                        <ResourceTypeGrid
                          tiles={tiles}
                          onSelect={(key) => {
                            setCrosswordIndex(null);
                            setMemeSlideIndex(null);
                            setActiveViewerResource(key);
                          }}
                        />
                      </div>
                    )}

                    {reactionsHealthy && reactionEntries.length > 0 && (
                      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4 text-amber-500" />
                            Curriculum Resource Feedback
                          </h3>
                          <span className="text-xs text-muted-foreground">{reactionEntries.length} items</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-3">
                          {reactionEntries.map(([resKey, stats]) => (
                            <div
                              key={resKey}
                              className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5 md:gap-2"
                            >
                              <span className="text-xs font-semibold text-foreground capitalize md:min-w-0 md:truncate">
                                {REACTION_LABELS[resKey] || resKey}
                              </span>
                              <div className="flex items-center gap-2 md:shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleToggleReaction(resKey, 'like')}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                                    stats.userReaction === 'like'
                                      ? 'bg-primary/15 text-primary'
                                      : 'bg-muted text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                  <span>{stats.likes}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleReaction(resKey, 'dislike')}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                                    stats.userReaction === 'dislike'
                                      ? 'bg-destructive/15 text-destructive'
                                      : 'bg-muted text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  <ThumbsDown className="h-3.5 w-3.5" />
                                  <span>{stats.dislikes}</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyResourceState
                    title="No chapter resources available for this selection."
                    description="Try selecting another chapter or browse all Toppers' Essentials bundles."
                    action={
                      <button
                        type="button"
                        onClick={() => navigate(`/app/toppers-essentials/${activeSubject}`)}
                        className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        Browse Toppers&apos; Essentials
                      </button>
                    }
                  />
                )}
              </TabsContent>

              <TabsContent value="formulas" className="mt-4 space-y-5">
                {revisionSummary && (revisionSummary.formulaDueCount ?? revisionSummary.dailyDueCount ?? 0) > 0 && (
                  <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-blue-500/10 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">⚡</span>
                        <h3 className="font-extrabold text-sm sm:text-base text-foreground">
                          Spaced Repetition Due Today
                        </h3>
                        {revisionSummary.dailyStreak ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
                            {revisionSummary.dailyStreak}d
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {revisionSummary.formulaDueCount ?? revisionSummary.dailyDueCount} cards
                        </span>{' '}
                        scheduled for memory consolidation.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/app/formula-cards/viewer?mode=due')}
                      className="py-2.5 px-5 rounded-xl font-bold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-md flex items-center justify-center gap-2 shrink-0"
                    >
                      <span>Start Blitz ▶</span>
                    </button>
                  </div>
                )}

                {loadingFormulas ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                ) : isAllChapters ? (
                  subjectFormulaChapters.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between md:gap-3">
                        <div className="flex items-center gap-2 md:min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center md:shrink-0">
                            <Zap className="w-4 h-4" />
                          </div>
                          <div className="md:min-w-0">
                            <h2 className="font-bold text-sm text-foreground md:truncate">
                              {subjectMeta.label} Formula Decks
                            </h2>
                            <p className="text-[11px] text-muted-foreground">
                              {subjectFormulaChapters.reduce((acc: number, c: any) => acc + (c.cardsCount || 0), 0)} Formula Cards · {subjectFormulaChapters.length} chapters
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/app/formula-cards?tab=formulas&subject=${activeSubject}`)}
                          className="text-xs font-semibold text-primary hover:underline md:shrink-0 md:whitespace-nowrap"
                        >
                          Full Hub
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 lg:grid-cols-4 xl:grid-cols-5 lg:gap-4">
                        {subjectFormulaChapters.map((ch: any) => {
                          const localResume = getStoredResumeIndex('formula', ch.title);
                          const resumePointer = ch.resumeIndex && ch.resumeIndex > 0 ? ch.resumeIndex : localResume;
                          const hasResume = resumePointer > 0;
                          const hasMastery = ch.masteryPercentage !== undefined && ch.masteryPercentage > 0;
                          const bgImg = normalizeDriveUrl(ch.bgColor);

                          return (
                            <motion.button
                              key={ch._id || ch.title}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              onClick={() =>
                                navigate(`/app/formula-cards/${encodeURIComponent(ch.title)}`, {
                                  state: { subjectTitle: activeSubject, chapterTitle: ch.title },
                                })
                              }
                              className="h-[185px] sm:h-[195px] rounded-2xl p-4 flex flex-col justify-between text-left relative overflow-hidden transition-shadow hover:shadow-lg focus:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                              style={{ backgroundColor: ch.color || '#2563eb' }}
                            >
                              <div className="relative z-10">
                                <h3 className="text-xs sm:text-sm font-bold text-white leading-tight line-clamp-3 drop-shadow-sm">
                                  {ch.title}
                                </h3>
                                {hasResume && (
                                  <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-bold text-[10px] tracking-wide shadow-sm">
                                    Resume: #{resumePointer} ▶
                                  </div>
                                )}
                              </div>

                              <div className="relative z-10 space-y-2">
                                {hasMastery && (
                                  <div>
                                    <div className="w-full h-1.5 bg-black/25 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-white rounded-full transition-all"
                                        style={{ width: `${Math.min(100, ch.masteryPercentage)}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] text-white/90 font-medium">
                                      {ch.masteryPercentage}% Mastered
                                    </span>
                                  </div>
                                )}

                                <div className="flex items-center justify-between gap-2">
                                  <div className="inline-flex items-center gap-1 text-[11px] text-white/95 font-medium px-2.5 py-0.5 rounded-full bg-black/25 backdrop-blur-sm shadow-sm">
                                    <span>{ch.cardsCount || 0} cards</span>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-white/80 shrink-0" />
                                </div>
                              </div>

                              <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
                              {bgImg && (
                                <div
                                  className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none mix-blend-overlay"
                                  style={{
                                    backgroundImage: `url(${bgImg})`,
                                    filter: 'brightness(2) contrast(1.2)',
                                  }}
                                />
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <EmptyResourceState
                      title="No formula chapters found"
                      description="Open the full Formulas & Flashcards hub to browse all available decks."
                      action={
                        <button
                          type="button"
                          onClick={() => navigate(`/app/formula-cards?tab=formulas&subject=${activeSubject}`)}
                          className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                        >
                          Browse All Formulas
                        </button>
                      }
                    />
                  )
                ) : formulaTopics.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between md:gap-3">
                      <div className="md:min-w-0">
                        <p className="text-sm font-bold text-foreground">Formula Topics</p>
                        <p className="text-xs text-muted-foreground">
                          {formulaTopics.length} topics · {formulaTopics.reduce((sum, t) => sum + (t.cardsCount || 0), 0)} cards
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/app/formula-cards/${encodeURIComponent(selectedChapter!.title)}`, {
                            state: { subjectTitle: activeSubject, chapterTitle: selectedChapter!.title },
                          })
                        }
                        className="text-xs font-semibold text-primary hover:underline md:shrink-0 md:whitespace-nowrap"
                      >
                        Full Chapter Progress
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 lg:grid-cols-4 xl:grid-cols-5 lg:gap-4">
                      {formulaTopics.map((topic, idx) => {
                        const stats = formulaTopicStats[topic._id || topic.title] || { memorized: 0, revision: 0 };
                        const percentMemorized =
                          topic.cardsCount > 0 ? Math.min(100, (stats.memorized / topic.cardsCount) * 100) : 0;
                        const coverImg = normalizeDriveUrl(topic.coverImage);

                        return (
                          <motion.button
                            key={topic._id || topic.title}
                            type="button"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            whileTap={{ scale: 0.97 }}
                            disabled={openingFormulaTopic === topic.title}
                            onClick={() => openFormulaTopicViewer(topic.title, selectedChapter!.title)}
                            className="rounded-2xl overflow-hidden bg-card border border-border text-left shadow-sm hover:shadow-md transition-shadow flex flex-col"
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-muted relative shrink-0">
                              {coverImg ? (
                                <img
                                  src={coverImg}
                                  alt={topic.title}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-blue-500/10">
                                  <BookOpen className="w-8 h-8 text-blue-500/40" />
                                </div>
                              )}
                              {openingFormulaTopic === topic.title && (
                                <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                </div>
                              )}
                              <div className="absolute bottom-1.5 right-1.5 flex gap-1">
                                {stats.revision > 0 && (
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-red-500/85 text-white border-0 backdrop-blur-sm">
                                    {stats.revision} due
                                  </Badge>
                                )}
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-black/55 text-white border-0 backdrop-blur-sm">
                                  {topic.cardsCount || 0}
                                </Badge>
                              </div>
                            </div>
                            <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                              <h3 className="text-xs font-semibold text-foreground line-clamp-2 leading-tight">
                                {topic.title}
                              </h3>
                              <div className="space-y-1">
                                <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                                  <span>{stats.memorized} memorized</span>
                                  <span>{Math.round(percentMemorized)}%</span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-emerald-500 transition-all duration-500"
                                    style={{ width: `${percentMemorized}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <EmptyResourceState
                    title="No formula topics for this chapter"
                    description="Open the full Formulas & Flashcards hub to browse all available decks."
                    action={
                      <button
                        type="button"
                        onClick={() => navigate(`/app/formula-cards?tab=formulas&subject=${activeSubject}`)}
                        className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                      >
                        Browse All Formulas
                      </button>
                    }
                  />
                )}
              </TabsContent>

              <TabsContent value="flashcards" className="mt-4 space-y-5">
                {revisionSummary && (revisionSummary.flashcardDueCount ?? revisionSummary.dailyDueCount ?? 0) > 0 && (
                  <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">⚡</span>
                        <h3 className="font-extrabold text-sm sm:text-base text-foreground">
                          Spaced Repetition Due Today
                        </h3>
                        {revisionSummary.dailyStreak ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
                            {revisionSummary.dailyStreak}d
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {revisionSummary.flashcardDueCount ?? revisionSummary.dailyDueCount} cards
                        </span>{' '}
                        scheduled for active recall.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/app/formula-cards/flashcard-viewer?mode=due')}
                      className="py-2.5 px-5 rounded-xl font-bold text-xs sm:text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-md flex items-center justify-center gap-2 shrink-0"
                    >
                      <span>Start Blitz ▶</span>
                    </button>
                  </div>
                )}

                {loadingFlashcards ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                ) : isAllChapters ? (
                  subjectFlashcardChapters.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between md:gap-3">
                        <div className="flex items-center gap-2 md:min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center md:shrink-0">
                            <Layers className="w-4 h-4" />
                          </div>
                          <div className="md:min-w-0">
                            <h2 className="font-bold text-sm text-foreground md:truncate">
                              {subjectMeta.label} Flashcard Decks
                            </h2>
                            <p className="text-[11px] text-muted-foreground">
                              {subjectFlashcardChapters.reduce((acc: number, c: any) => acc + (c.cardsCount || 0), 0)} Active Flashcards · {subjectFlashcardChapters.length} decks
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/app/formula-cards?tab=flashcards&subject=${activeSubject}`)}
                          className="text-xs font-semibold text-primary hover:underline md:shrink-0 md:whitespace-nowrap"
                        >
                          Full Hub
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 lg:grid-cols-4 xl:grid-cols-5 lg:gap-4">
                        {subjectFlashcardChapters.map((ch: any) => {
                          const localResume = getStoredResumeIndex('flashcard', ch.title);
                          const resumePointer = ch.resumeIndex && ch.resumeIndex > 0 ? ch.resumeIndex : localResume;
                          const hasResume = resumePointer > 0;
                          const hasMastery = ch.masteryPercentage !== undefined && ch.masteryPercentage > 0;
                          const bgImg = normalizeDriveUrl(ch.bgColor);

                          return (
                            <motion.button
                              key={ch._id || ch.title}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/app/formula-cards/flashcard-viewer?chapterTitle=${encodeURIComponent(ch.title)}`,
                                  {
                                    state: {
                                      chapterTitle: ch.title,
                                      subjectTitle: activeSubject,
                                    },
                                  }
                                )
                              }
                              className="h-[185px] sm:h-[195px] rounded-2xl p-4 flex flex-col justify-between text-left relative overflow-hidden transition-shadow hover:shadow-lg focus:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                              style={{ backgroundColor: ch.color || '#059669' }}
                            >
                              <div className="relative z-10">
                                <h3 className="text-xs sm:text-sm font-bold text-white leading-tight line-clamp-3 drop-shadow-sm">
                                  {ch.title}
                                </h3>
                                {hasResume && (
                                  <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-bold text-[10px] tracking-wide shadow-sm">
                                    Resume: #{resumePointer} ▶
                                  </div>
                                )}
                              </div>

                              <div className="relative z-10 space-y-2">
                                {hasMastery && (
                                  <div>
                                    <div className="w-full h-1.5 bg-black/25 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-white rounded-full transition-all"
                                        style={{ width: `${Math.min(100, ch.masteryPercentage)}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] text-white/90 font-medium">
                                      {ch.masteryPercentage}% Mastered
                                    </span>
                                  </div>
                                )}

                                <div className="flex items-center justify-between gap-2">
                                  <div className="inline-flex items-center gap-1 text-[11px] text-white/95 font-medium px-2.5 py-0.5 rounded-full bg-black/25 backdrop-blur-sm shadow-sm">
                                    <span>🗂️</span>
                                    <span>{ch.cardsCount || 0} cards</span>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-white/80 shrink-0" />
                                </div>
                              </div>

                              <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
                              {bgImg && (
                                <div
                                  className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none mix-blend-overlay"
                                  style={{
                                    backgroundImage: `url(${bgImg})`,
                                    filter: 'brightness(2) contrast(1.2)',
                                  }}
                                />
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <EmptyResourceState
                      title="No flashcard decks found"
                      description="Explore all subject flashcard decks in the revision hub."
                      action={
                        <button
                          type="button"
                          onClick={() => navigate(`/app/formula-cards?tab=flashcards&subject=${activeSubject}`)}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                        >
                          Browse All Flashcards
                        </button>
                      }
                    />
                  )
                ) : flashcardDeck.length > 0 ? (
                  (() => {
                    const localResume = getStoredResumeIndex('flashcard', selectedChapter!.title);
                    const resumePointer =
                      selectedFlashcardChapterMeta?.resumeIndex && selectedFlashcardChapterMeta.resumeIndex > 0
                        ? selectedFlashcardChapterMeta.resumeIndex
                        : localResume;
                    const masteredCount = flashcardDeck.filter(
                      (c) => c.progress?.status === 'mastered' || c.progress?.status === 'memorized' || c.status === 'memorized'
                    ).length;
                    const masteryPct =
                      selectedFlashcardChapterMeta?.masteryPercentage !== undefined
                        ? selectedFlashcardChapterMeta.masteryPercentage
                        : Math.round((masteredCount / flashcardDeck.length) * 100);
                    const bgImg = normalizeDriveUrl(selectedFlashcardChapterMeta?.bgColor);

                    return (
                      <div className="space-y-4">
                        <div
                          className="rounded-2xl p-5 text-white relative overflow-hidden shadow-md"
                          style={{ backgroundColor: selectedFlashcardChapterMeta?.color || '#059669' }}
                        >
                          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-2 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/25 backdrop-blur-sm">
                                  <span>🗂️</span>
                                  <span>{flashcardDeck.length} cards</span>
                                </span>
                                {resumePointer > 0 && (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 font-bold text-[10px]">
                                    Resume: #{resumePointer} ▶
                                  </span>
                                )}
                              </div>
                              <h2 className="text-lg font-extrabold leading-tight drop-shadow-sm">
                                {selectedChapter?.title}
                              </h2>
                              <div className="max-w-xs space-y-1">
                                <div className="w-full h-1.5 bg-black/25 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-white rounded-full transition-all"
                                    style={{ width: `${Math.min(100, masteryPct)}%` }}
                                  />
                                </div>
                                <p className="text-[11px] text-white/90 font-medium">
                                  {masteryPct}% Mastered · Active Recall Deck
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/app/formula-cards/flashcard-viewer?chapterTitle=${encodeURIComponent(selectedChapter!.title)}`,
                                  {
                                    state: {
                                      chapterTitle: selectedChapter!.title,
                                      subjectTitle: activeSubject,
                                    },
                                  }
                                )
                              }
                              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-white text-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold shadow-sm hover:bg-white/90 transition-colors"
                            >
                              <Play className="h-4 w-4 fill-current" />
                              {resumePointer > 0 ? 'Resume Deck' : 'Launch Deck'}
                            </button>
                          </div>

                          <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
                          {bgImg && (
                            <div
                              className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none mix-blend-overlay"
                              style={{
                                backgroundImage: `url(${bgImg})`,
                                filter: 'brightness(2) contrast(1.2)',
                              }}
                            />
                          )}
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-muted-foreground">
                            Deck Preview ({Math.min(4, flashcardDeck.length)} of {flashcardDeck.length})
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3 xl:grid-cols-4">
                            {flashcardDeck.slice(0, 4).map((card, index) => {
                              const previewText =
                                card.front?.prompt ||
                                card.front?.text ||
                                card.question ||
                                card.title ||
                                card.conceptSummary ||
                                '';
                              const previewImg = normalizeDriveUrl(
                                card.front?.diagramUrl || card.diagramUrl || card.imgUrl || card.back?.diagramUrl
                              );
                              return (
                                <div
                                  key={card._id || index}
                                  className="rounded-xl border border-border bg-card p-3.5 space-y-2"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                      Card #{index + 1}
                                    </span>
                                    {card.topicTitle && (
                                      <span className="text-[10px] text-muted-foreground truncate max-w-[160px]">
                                        {card.topicTitle}
                                      </span>
                                    )}
                                  </div>
                                  {previewImg && (
                                    <div className="rounded-lg bg-muted/40 border border-border/60 flex items-center justify-center overflow-hidden h-28">
                                      <img
                                        src={previewImg}
                                        alt={previewText || `Card ${index + 1}`}
                                        loading="lazy"
                                        referrerPolicy="no-referrer"
                                        className="max-h-full max-w-full object-contain"
                                        onError={(e) => { (e.currentTarget.parentElement as HTMLElement).style.display = 'none'; }}
                                      />
                                    </div>
                                  )}
                                  {previewText ? (
                                    <p className="text-xs font-medium text-foreground line-clamp-2">{previewText}</p>
                                  ) : !previewImg ? (
                                    <p className="text-xs text-muted-foreground">Tap Launch Deck to view this card</p>
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <EmptyResourceState
                    title="No flashcards for this chapter"
                    description="Explore all subject flashcard decks in the revision hub."
                    action={
                      <button
                        type="button"
                        onClick={() => navigate(`/app/formula-cards?tab=flashcards&subject=${activeSubject}`)}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
                      >
                        Browse All Flashcards
                      </button>
                    }
                  />
                )}
              </TabsContent>

              <TabsContent value="pyqs" className="mt-4 space-y-4">
                {loadingPyqs ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                ) : pyqFiltered.matched.length > 0 || pyqFiltered.others.length > 0 ? (
                  <div className="space-y-4">
                    {pyqFiltered.matched.length > 0 && (
                      <div className={`space-y-2 ${pyqFiltered.matched.length > 1 ? 'lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3' : ''}`}>
                        <p className="text-xs font-semibold text-muted-foreground lg:col-span-2">
                          {isAllChapters
                            ? `${subjectMeta.label} PYQ Marked NCERT (${pyqFiltered.matched.length})`
                            : `Chapter PYQ Marked NCERT (${pyqFiltered.matched.length})`}
                        </p>
                        {pyqFiltered.matched.map((topic, idx) => {
                          const available = Boolean(topic.isAvailable);
                          return (
                            <button
                              key={topic._id || `matched-${idx}`}
                              type="button"
                              disabled={!available}
                              onClick={() => available && topic._id && navigate(`/app/pyq-marked-ncert/${topic._id}`)}
                              className={`w-full rounded-2xl border px-4 py-3 flex items-center gap-3 text-left transition-all lg:h-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${
                                available
                                  ? 'border-border bg-card hover:border-primary/40'
                                  : 'border-border/50 bg-muted/40 opacity-60 cursor-not-allowed'
                              }`}
                            >
                              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${available ? subjectMeta.bgClass : 'bg-muted'}`}>
                                {available ? (
                                  <FileText className={`h-4 w-4 ${subjectMeta.textClass}`} />
                                ) : (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-foreground truncate">{topic.topicName}</p>
                                {activeSubject === 'biology' && topic.bioSub && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                                    {topic.bioSub}
                                  </span>
                                )}
                              </div>
                              {available && <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {pyqFiltered.others.length > 0 && (
                      <div className={`space-y-2 ${pyqFiltered.others.length > 1 ? 'lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3' : ''}`}>
                        <div className="flex items-center justify-between lg:col-span-2 md:gap-2">
                          <p className="text-xs font-semibold text-muted-foreground md:min-w-0 md:truncate">
                            All {subjectMeta.label} PYQ Topics ({pyqFiltered.others.length})
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate('/app/pyq-marked-ncert')}
                            className="text-xs font-semibold text-primary hover:underline md:shrink-0 md:whitespace-nowrap"
                          >
                            Open Full PYQ Page
                          </button>
                        </div>
                        {pyqFiltered.others.map((topic, idx) => {
                          const available = Boolean(topic.isAvailable);
                          return (
                            <button
                              key={topic._id || `other-${idx}`}
                              type="button"
                              disabled={!available}
                              onClick={() => available && topic._id && navigate(`/app/pyq-marked-ncert/${topic._id}`)}
                              className={`w-full rounded-2xl border px-4 py-3 flex items-center gap-3 text-left transition-all lg:h-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${
                                available
                                  ? 'border-border bg-card hover:border-primary/40'
                                  : 'border-border/50 bg-muted/40 opacity-60 cursor-not-allowed'
                              }`}
                            >
                              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${available ? subjectMeta.bgClass : 'bg-muted'}`}>
                                {available ? (
                                  <FileText className={`h-4 w-4 ${subjectMeta.textClass}`} />
                                ) : (
                                  <Lock className="h-4 w-4 text-muted-foreground" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-foreground truncate">{topic.topicName}</p>
                                {activeSubject === 'biology' && topic.bioSub && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                                    {topic.bioSub}
                                  </span>
                                )}
                              </div>
                              {available && <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <EmptyResourceState
                    title="No PYQ Marked NCERT topics"
                    description="Try switching subject or Biology sub-filter."
                  />
                )}
              </TabsContent>

              <TabsContent value="qbank" className="mt-4 space-y-4">
                {qbankError && (
                  <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {qbankError}
                  </div>
                )}

                {(() => {
                  const stripType = smartStrip?.type;
                  const showStrip =
                    Boolean(stripType) &&
                    !(stripType === 'warmup' && isWarmupDismissed(activeSubject)) &&
                    ((stripType === 'warmup' && qbankFlags.qb_warmup) ||
                      (stripType === 'resume' && qbankFlags.qb_resume_strip));

                  if (!showStrip && !loadingSmartStrip) return null;
                  if (loadingSmartStrip && !smartStrip) {
                    return <div className="h-[68px] rounded-2xl bg-muted/50 animate-pulse" />;
                  }
                  if (!showStrip || !smartStrip) return null;

                  const isResume = stripType === 'resume';
                  const titleText = isResume
                    ? `Resume ${smartStrip.payload?.title || 'Test'}`
                    : 'Quick warm-up · 10 easy Qs';
                  const subText = isResume
                    ? `${smartStrip.payload?.attempted || 0}/${smartStrip.payload?.total || 0} done`
                    : '~8 min · mixed easy tour';
                  const ctaLabel = isResume ? 'Resume' : 'Start';

                  return (
                    <div className="rounded-2xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 flex items-center gap-3 min-h-[64px]">
                      <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                        {isResume ? (
                          <Play className="h-4 w-4" />
                        ) : (
                          <Zap className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-foreground truncate">{titleText}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{subText}</p>
                      </div>
                      <button
                        type="button"
                        disabled={launchingQuickStart}
                        onClick={() => void handleSmartStripClick()}
                        className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shrink-0 disabled:opacity-50"
                      >
                        {launchingQuickStart ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : ctaLabel}
                      </button>
                      {stripType === 'warmup' && (
                        <button
                          type="button"
                          onClick={() => dismissWarmup(activeSubject)}
                          aria-label="Dismiss warm-up"
                          className="p-1 text-muted-foreground hover:text-foreground shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })()}

                {qbankFlags.qb_pyq_filter && appliedPyqFilter && (
                  <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-xs md:gap-3">
                    <span className="font-semibold text-foreground md:min-w-0 md:truncate">
                      PYQ Mode · {[appliedPyqFilter.exam, appliedPyqFilter.year].filter(Boolean).join(' ') || 'All PYQs'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedPyqFilter(null)}
                      className="text-muted-foreground hover:text-foreground font-medium md:shrink-0"
                    >
                      Clear
                    </button>
                  </div>
                )}

                {isAllChapters ? (
                  curriculumChapters.length > 0 ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-muted-foreground md:min-w-0 md:truncate">
                          {subjectMeta.label} Q-Bank Chapters ({curriculumChapters.length})
                        </p>
                        <div className="flex items-center gap-2 md:shrink-0">
                          <span className="text-[11px] font-medium text-muted-foreground md:whitespace-nowrap md:shrink-0">
                            {(() => {
                              const total = curriculumChapters.reduce(
                                (sum, ch) => sum + Number(ch.questionCount || 0),
                                0
                              );
                              return total > 0 ? `${total.toLocaleString()} questions` : 'Test Mode';
                            })()}
                          </span>
                          {qbankFlags.qb_pyq_filter && (
                            <button
                              type="button"
                              onClick={() => void handleOpenPyqFilter()}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted/50 transition-colors md:shrink-0 md:whitespace-nowrap md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                              Filters
                            </button>
                          )}
                        </div>
                      </div>
                      <div className={`space-y-2 ${curriculumChapters.length > 1 ? 'lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3' : ''}`}>
                        {curriculumChapters.map((ch, index) => {
                          const groupLabel = chapterGroupLabel(ch, activeSubject);
                          const prevGroup = index > 0 ? chapterGroupLabel(curriculumChapters[index - 1], activeSubject) : null;
                          return (
                          <Fragment key={ch.key}>
                          {groupLabel && groupLabel !== prevGroup && (
                            <p className="pt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground lg:col-span-2 lg:pt-3">{groupLabel}</p>
                          )}
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => handleSelectChapter(ch.key)}
                            className="w-full p-4 rounded-xl glass-card border border-border flex items-center gap-3 group text-left hover:bg-accent/10 lg:h-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                          >
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm ${subjectMeta.bgClass} ${subjectMeta.textClass}`}>
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 md:min-w-0">
                                <p className="text-sm font-semibold text-foreground truncate">{ch.title}</p>
                                {index === 0 && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">
                                    Recommended start
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                {typeof ch.questionCount === 'number'
                                  ? ch.sourceCount !== undefined
                                    ? `${ch.questionCount.toLocaleString()} ${ch.questionCount === 1 ? 'question' : 'questions'}${ch.sourceCount ? ` · ${ch.sourceCount} question ${ch.sourceCount === 1 ? 'set' : 'sets'}` : ''}`
                                    : `${ch.topicCount ?? 0} topics · ${ch.questionCount.toLocaleString()} questions`
                                  : 'Topic roadmap & sub-topic tests'}
                              </p>
                              {ch.oldSyllabus && (
                                <span className="mt-1.5 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300">
                                  Old syllabus
                                </span>
                              )}
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                          </motion.button>
                          </Fragment>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <EmptyResourceState
                      title="No Q-Bank chapters available"
                      description="Open the full curriculum Q-Bank to browse all chapters."
                      action={
                        <button
                          type="button"
                          onClick={() => navigate('/app/qbank')}
                          className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                        >
                          Open Classic Q-Bank
                        </button>
                      }
                    />
                  )
                ) : loadingQbank ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                ) : qbankTopics.length > 0 ? (
                  <div className="space-y-4">
                    {qbankChapterStats.total > 0 && (
                      <div className="glass-card rounded-2xl border border-border p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-muted-foreground">Chapter Roadmap Progress</p>
                            <p className="text-base sm:text-lg font-bold text-foreground">
                              {qbankChapterStats.completed}/{qbankChapterStats.total} sub-topics completed
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Avg best score: {qbankChapterStats.averageBest}%
                            </p>
                          </div>
                          <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 48 48">
                              <circle
                                cx="24"
                                cy="24"
                                r="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="4"
                                className="text-muted/60"
                              />
                              <circle
                                cx="24"
                                cy="24"
                                r="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={2 * Math.PI * 20}
                                strokeDashoffset={
                                  2 * Math.PI * 20 * (1 - Math.min(100, Math.max(0, qbankChapterStats.completionPercent)) / 100)
                                }
                                className="text-primary transition-all duration-500"
                              />
                            </svg>
                            <span className="absolute text-[11px] font-bold text-foreground">
                              {qbankChapterStats.completionPercent}%
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      {!selectedChapter?.curriculumChapterId && selectedChapter ? (
                        <p className="text-xs font-semibold text-muted-foreground md:min-w-0">
                          {(() => {
                            const nonBookmark = qbankTopics.filter((t) => !t.is_bookmark);
                            const sources = qbankSummary?.source_count ?? nonBookmark.length;
                            const total =
                              qbankSummary?.question_count ??
                              nonBookmark.reduce((sum, t) => sum + Number(t.question_count || 0), 0);
                            return `${selectedChapter.title} · ${sources} sources · ${total.toLocaleString()} questions`;
                          })()}
                        </p>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">View mode</span>
                      )}
                      <div className="flex items-center gap-2 self-start sm:self-auto md:shrink-0">
                        {qbankFlags.qb_pyq_filter && (
                          <button
                            type="button"
                            onClick={() => void handleOpenPyqFilter()}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted/50 transition-colors shrink-0 md:whitespace-nowrap md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Filters
                          </button>
                        )}
                      <div className="inline-flex self-start sm:self-auto rounded-xl border border-border bg-muted/50 p-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleQbankViewChange('sets')}
                          className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            qbankView === 'sets'
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          Practice Sets
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQbankViewChange('micro')}
                          className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            qbankView === 'micro'
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          All micro-topics
                        </button>
                      </div>
                      </div>
                    </div>

                    {qbankTopics.map((topicItem) => {
                      const itemKey = getQbankKey(topicItem);
                      const isExpanded = expandedQbankTopic === itemKey;
                      const flows = qbankFlowsByTopic[itemKey] || [];
                      const validSubs = flows.flatMap((f) => f.sub_topics.filter((s) => s.uid_count > 0));
                      const completedSubs = validSubs.filter((s) => Boolean(s.progress?.completed)).length;
                      const avgBest =
                        validSubs.length > 0
                          ? Math.round(
                              validSubs.reduce((sum, s) => sum + Number(s.progress?.bestScore || 0), 0) /
                                validSubs.length
                            )
                          : 0;

                      return (
                        <div key={itemKey} className="rounded-2xl bg-card border border-border shadow-sm overflow-hidden">
                          <button
                            type="button"
                            onClick={() => toggleQbankTopic(topicItem)}
                            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-muted/30 transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-foreground truncate">{sourceBlockTitle(topicItem, selectedChapter?.title)}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {validSubs.length > 0
                                  ? `${completedSubs}/${validSubs.length} completed`
                                  : typeof topicItem.question_count === 'number'
                                    ? `${topicItem.question_count.toLocaleString()} questions · ${topicItem.set_count ?? topicItem.sub_topic_count ?? 0} sets`
                                    : `${topicItem.sub_topics?.length || 0} sub-topics · Test Mode`}
                              </p>
                            </div>
                            {validSubs.length > 0 && (
                              <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                                <BarChart3 className="w-3.5 h-3.5" />
                                <span>Best Avg {avgBest}%</span>
                              </div>
                            )}
                            <ChevronDown
                              className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="border-t border-border bg-background/50 p-4 space-y-3">
                              {(() => {
                                const diffCounts = flows[0]?.difficulty_counts || { easy: 0, medium: 0, hard: 0 };
                                const diffNew = flows[0]?.difficulty_new || diffCounts;
                                const diffWrong = flows[0]?.difficulty_wrong || { easy: 0, medium: 0, hard: 0 };
                                const visibleTiers = (['easy', 'medium', 'hard'] as const).filter((t) => diffCounts[t] >= 5);
                                const showDifficultyControl = qbankFlags.qb_difficulty && visibleTiers.length >= 2;
                                const rawSelectedTier = difficultyByTopic[itemKey] || 'all';
                                const selectedTier =
                                  showDifficultyControl &&
                                  (rawSelectedTier === 'all' ||
                                    rawSelectedTier === 'mixed' ||
                                    visibleTiers.includes(rawSelectedTier))
                                    ? rawSelectedTier
                                    : 'all';
                                const diffCount = difficultyCountByTopic[itemKey] || 20;
                                const tierError = difficultyErrorByTopic[itemKey];
                                const tierTotal =
                                  selectedTier === 'mixed'
                                    ? visibleTiers.reduce((sum, t) => sum + diffCounts[t], 0)
                                    : selectedTier === 'all'
                                      ? 0
                                      : diffCounts[selectedTier];
                                const tierNew =
                                  selectedTier === 'mixed'
                                    ? visibleTiers.reduce((sum, t) => sum + diffNew[t], 0)
                                    : selectedTier === 'all'
                                      ? 0
                                      : diffNew[selectedTier];
                                const tierWrong =
                                  selectedTier === 'mixed'
                                    ? visibleTiers.reduce((sum, t) => sum + diffWrong[t], 0)
                                    : selectedTier === 'all'
                                      ? 0
                                      : diffWrong[selectedTier];
                                const tierDone = Math.max(0, tierTotal - tierNew);
                                const tierPct = tierTotal > 0 ? Math.round((tierDone / tierTotal) * 100) : 0;
                                const tierLabel =
                                  selectedTier === 'all'
                                    ? ''
                                    : selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1);
                                const nextTier =
                                  selectedTier !== 'all'
                                    ? visibleTiers.find((t) => t !== selectedTier && diffNew[t] > 0) || null
                                    : null;
                                const isTierExhausted =
                                  selectedTier !== 'all' &&
                                  tierTotal > 0 &&
                                  (tierNew === 0 || Boolean(difficultyExhaustedByTopic[itemKey]));
                                return (
                                  <>
                                    {showDifficultyControl && (
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {(['all', 'mixed', ...visibleTiers] as const).map((tier) => {
                                          const active = selectedTier === tier;
                                          const label =
                                            tier === 'all'
                                              ? 'All'
                                              : tier === 'mixed'
                                                ? 'Mixed'
                                                : `${tier.charAt(0).toUpperCase() + tier.slice(1)} ${diffCounts[tier]} · ${diffNew[tier]} new`;
                                          return (
                                            <button
                                              key={tier}
                                              type="button"
                                              disabled={launchingQuickStart}
                                              onClick={() => {
                                                setDifficultyByTopic((prev) => ({ ...prev, [itemKey]: tier }));
                                                setDifficultyErrorByTopic((prev) => ({ ...prev, [itemKey]: null }));
                                                setDifficultyExhaustedByTopic((prev) => ({ ...prev, [itemKey]: false }));
                                                void logEvent('qb_difficulty_selected', { tier });
                                              }}
                                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                                                active
                                                  ? 'bg-primary text-primary-foreground border-primary'
                                                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
                                              }`}
                                            >
                                              {label}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}

                                    {showDifficultyControl && selectedTier !== 'all' ? (
                                      <div
                                        className={`rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3 ${
                                          launchingQuickStart ? 'opacity-80 pointer-events-none' : ''
                                        }`}
                                      >
                                        <div className="space-y-1.5">
                                          <div className="flex items-center justify-between text-[11px] text-muted-foreground md:gap-2">
                                            <span className="md:min-w-0 md:truncate">{sourceBlockTitle(topicItem, selectedChapter?.title)}</span>
                                            <span className="font-semibold text-foreground md:shrink-0 md:whitespace-nowrap">{tierDone}/{tierTotal} done</span>
                                          </div>
                                          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                              className="h-full rounded-full bg-primary transition-all"
                                              style={{ width: `${Math.min(100, tierPct)}%` }}
                                            />
                                          </div>
                                        </div>

                                        {isTierExhausted ? (
                                          <div className="space-y-2.5">
                                            <p className="text-sm font-bold text-foreground">
                                              You&apos;ve finished {tierLabel} 🎉
                                              {nextTier ? ` — try ${nextTier.charAt(0).toUpperCase() + nextTier.slice(1)}` : ''}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2">
                                              {nextTier && (
                                                <button
                                                  type="button"
                                                  disabled={launchingQuickStart}
                                                  onClick={() => {
                                                    setDifficultyByTopic((prev) => ({ ...prev, [itemKey]: nextTier }));
                                                    setDifficultyExhaustedByTopic((prev) => ({ ...prev, [itemKey]: false }));
                                                  }}
                                                  className="rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                                >
                                                  Try {nextTier.charAt(0).toUpperCase() + nextTier.slice(1)}
                                                </button>
                                              )}
                                              {tierWrong > 0 && (
                                                <button
                                                  type="button"
                                                  disabled={launchingQuickStart}
                                                  onClick={() =>
                                                    void launchQuickStart({
                                                      kind: 'difficulty',
                                                      count: diffCount,
                                                      freshness: 'wrong',
                                                      chapterId: topicItem.curriculumChapterId || selectedChapter?.curriculumChapterId || undefined,
                                                      topic: topicItem.topic,
                                                      filters: { difficulty: selectedTier },
                                                      inlineErrorTarget: 'difficulty',
                                                      topicKey: itemKey,
                                                    })
                                                  }
                                                  className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 disabled:opacity-50"
                                                >
                                                  Revise wrong ({tierWrong})
                                                </button>
                                              )}
                                              <button
                                                type="button"
                                                disabled={launchingQuickStart}
                                                onClick={() =>
                                                  void launchQuickStart({
                                                    kind: 'difficulty',
                                                    count: diffCount,
                                                    freshness: 'any',
                                                    chapterId: topicItem.curriculumChapterId || selectedChapter?.curriculumChapterId || undefined,
                                                    topic: topicItem.topic,
                                                    filters: { difficulty: selectedTier },
                                                    inlineErrorTarget: 'difficulty',
                                                    topicKey: itemKey,
                                                  })
                                                }
                                                className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 disabled:opacity-50"
                                              >
                                                Start over
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <>
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                              <div>
                                                <p className="text-sm font-bold text-foreground">
                                                  Practice next {Math.min(diffCount, tierNew)} {tierLabel}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                  {tierNew < diffCount && tierTotal >= diffCount
                                                    ? `Only ${tierNew} new — rest will be revisited`
                                                    : `${tierNew} new of ${tierTotal} available`}
                                                </p>
                                              </div>
                                              <button
                                                type="button"
                                                disabled={launchingQuickStart || tierTotal === 0}
                                                onClick={() =>
                                                  void launchQuickStart({
                                                    kind: 'difficulty',
                                                    count: diffCount,
                                                    freshness: 'fresh',
                                                    chapterId: topicItem.curriculumChapterId || selectedChapter?.curriculumChapterId || undefined,
                                                    topic: topicItem.topic,
                                                    filters: { difficulty: selectedTier },
                                                    inlineErrorTarget: 'difficulty',
                                                    topicKey: itemKey,
                                                  })
                                                }
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                              >
                                                {launchingQuickStart ? (
                                                  <>
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    <span>Starting…</span>
                                                  </>
                                                ) : (
                                                  'Start Test'
                                                )}
                                              </button>
                                            </div>

                                            <div className="flex items-center gap-1.5 md:flex-wrap">
                                              <span className="text-[11px] font-semibold text-muted-foreground mr-1">Questions:</span>
                                              {([10, 20, 25, 50] as const).map((c) => {
                                                const active = diffCount === c;
                                                return (
                                                  <button
                                                    key={c}
                                                    type="button"
                                                    disabled={launchingQuickStart}
                                                    onClick={() => setDifficultyCountByTopic((prev) => ({ ...prev, [itemKey]: c }))}
                                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                                                      active
                                                        ? 'bg-primary text-primary-foreground border-primary'
                                                        : 'bg-card text-foreground border-border hover:bg-muted/50'
                                                    }`}
                                                  >
                                                    {c}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          </>
                                        )}

                                        {tierError && (
                                          <p className="text-xs text-destructive font-medium">{tierError}</p>
                                        )}
                                      </div>
                                    ) : validSubs.length === 0 ? (
                                      <div className="flex items-center justify-center py-4 gap-2 text-xs text-muted-foreground">
                                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                        <span>Loading sub-topics...</span>
                                      </div>
                                    ) : (
                                      <div className={`space-y-3 ${validSubs.length > 1 ? 'lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3' : ''}`}>
                                      {validSubs.map((sub, index) => {
                                        const isStarting = loadingSubTopicKey === `${itemKey}::${sub.subTopic}`;
                                        const progress = sub.progress;
                                        const completed = Boolean(progress?.completed);
                                        const testRun = sub.activeRuns?.test || (sub.activeRun?.mode === 'test' ? sub.activeRun : null);
                                        const status = getSubTopicStatus(progress, sub.activeRun, testRun);
                                        const showResume = Boolean(testRun) || (Boolean(progress?.hasTaken) && !completed);
                                        const buttonLabel = completed ? 'Retake Test' : showResume ? 'Resume Test' : 'Start Test';
                                        const ButtonIcon = completed ? RotateCcw : showResume ? Play : GraduationCap;
                                        const alignRight = index % 2 === 1;
                                        const mcqCount = sub.mcq_count ?? sub.uid_count;
                                        const flashcardCount = sub.flashcard_count ?? 0;
                                        const showQuizBtn = !qbankFlags.qb_quiz_revise || mcqCount > 0 || flashcardCount === 0;
                                        const showReviseBtn = qbankFlags.qb_quiz_revise && flashcardCount > 0;

                                        return (
                                          <motion.div
                                            key={`${topicItem.topic}-${sub.subTopic}`}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.03 }}
                                            className={`flex ${alignRight ? 'justify-end' : 'justify-start'} lg:block`}
                                          >
                                            <div className="w-full sm:w-[94%] lg:w-full lg:h-full">
                                              <div className={`rounded-2xl border p-3.5 ${status.node} lg:h-full`}>
                                                <div className="flex items-start gap-3">
                                                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${status.node}`}>
                                                    {completed ? (
                                                      <CheckCircle2 className="w-4 h-4 text-success" />
                                                    ) : progress?.hasTaken || Boolean(testRun) ? (
                                                      <Trophy className="w-4 h-4 text-warning" />
                                                    ) : (
                                                      <CircleDashed className="w-4 h-4 text-muted-foreground" />
                                                    )}
                                                  </div>

                                                  <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                      <p className="text-sm font-semibold text-foreground leading-snug md:min-w-0 md:break-words">
                                                        {sub.subTopic}
                                                      </p>
                                                      <span className={`text-[10px] px-2 py-0.5 rounded-full border shrink-0 md:whitespace-nowrap ${status.chip}`}>
                                                        {status.label}
                                                      </span>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground mb-2.5">
                                                      <span className="flex items-center gap-1">
                                                        <Hash className="w-3 h-3" />
                                                        {qbankFlags.qb_quiz_revise && flashcardCount > 0
                                                          ? `${mcqCount} MCQ`
                                                          : `${sub.uid_count} questions`}
                                                        {(sub.micro_count ?? 1) > 1 ? ` · ${sub.micro_count} micro-topics` : ''}
                                                        {flashcardCount > 0 && (
                                                          <span className="text-muted-foreground/80">
                                                            {' '}· +{flashcardCount} flashcards
                                                          </span>
                                                        )}
                                                      </span>
                                                      <span>Attempts: {progress?.attempts ?? 0}</span>
                                                      <span>Best: {progress?.bestScore ?? 0}%</span>
                                                      {progress?.hasTaken && progress?.lastScore !== undefined && (
                                                        <span>Last: {progress.lastScore}%</span>
                                                      )}
                                                      {testRun && (
                                                        <span className="text-primary font-semibold">
                                                          Resume Test ({testRun.attemptedQuestions}/{testRun.totalQuestions})
                                                        </span>
                                                      )}
                                                      {progress?.lastAttemptAt && (
                                                        <span className="flex items-center gap-1">
                                                          <Clock3 className="w-3 h-3" />
                                                          {new Date(progress.lastAttemptAt).toLocaleDateString()}
                                                        </span>
                                                      )}
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                      {showQuizBtn && (
                                                        <button
                                                          type="button"
                                                          disabled={isStarting}
                                                          onClick={() => launchQbankTest(topicItem, sub)}
                                                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-success/15 text-success border border-success/30 text-xs font-semibold hover:bg-success/25 transition-colors disabled:opacity-50"
                                                        >
                                                          {isStarting ? (
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                          ) : (
                                                            <ButtonIcon className="w-3.5 h-3.5" />
                                                          )}
                                                          {buttonLabel}
                                                        </button>
                                                      )}
                                                      {showReviseBtn && (
                                                        <button
                                                          type="button"
                                                          onClick={() => handleTabChange('flashcards')}
                                                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                                                        >
                                                          <Layers className="w-3.5 h-3.5" />
                                                          Revise cards
                                                        </button>
                                                      )}
                                                    </div>

                                                    {sub.kind === 'pack' && sub.micro_topics && sub.micro_topics.length > 1 && (
                                                      <details className="mt-2 text-[11px] text-muted-foreground">
                                                        <summary className="cursor-pointer select-none hover:text-foreground">
                                                          Includes {sub.micro_topics.length} micro-topics
                                                        </summary>
                                                        <ul className="mt-1 pl-4 list-disc space-y-0.5">
                                                          {sub.micro_topics.map((mt, mtIdx) => (
                                                            <li key={mtIdx}>{mt}</li>
                                                          ))}
                                                        </ul>
                                                      </details>
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          </motion.div>
                                        );
                                      })}
                                      </div>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyResourceState
                    title="No Q-Bank topics for this chapter"
                    description="Open the full curriculum Q-Bank to browse all chapters."
                    action={
                      <button
                        type="button"
                        onClick={() => navigate('/app/qbank')}
                        className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                      >
                        Open Classic Q-Bank
                      </button>
                    }
                  />
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </main>

      <ResourceViewerModal
        open={Boolean(activeViewerResource)}
        title={
          activeViewerResource
            ? tiles.find((tile) => tile.key === activeViewerResource)?.title || 'Resource'
            : 'Resource'
        }
        onBack={() => {
          if (activeViewerResource === 'crosswords' && crosswordIndex !== null) {
            setCrosswordIndex(null);
            return;
          }
          setActiveViewerResource(null);
        }}
        onClose={() => setActiveViewerResource(null)}
        headerMode={activeViewerResource === 'crosswords' && crosswordIndex !== null ? 'hidden' : 'default'}
      >
        {renderToppersModalContent()}
      </ResourceViewerModal>

      {pyqFilterOpen && (() => {
        const visibleYears =
          (selectedPyqExam ? pyqFacets?.yearsByExam?.[selectedPyqExam] : null) ?? pyqFacets?.years ?? [];
        const selectedYearFacet = selectedPyqYear
          ? visibleYears.find((y) => y.year === selectedPyqYear) || null
          : null;
        const selectedExamFacet = selectedPyqExam
          ? pyqFacets?.exams?.find((e) => e.name === selectedPyqExam) || null
          : null;
        const totalAll = pyqFacets?.summary?.total ?? pyqFacets?.exams?.reduce((s, e) => s + e.count, 0) ?? 0;
        const newAll = pyqFacets?.summary?.new ?? pyqFacets?.exams?.reduce((s, e) => s + (e.new ?? e.count), 0) ?? totalAll;
        const wrongAll = pyqFacets?.summary?.wrong ?? pyqFacets?.exams?.reduce((s, e) => s + (e.wrong ?? 0), 0) ?? 0;

        const activeTotal = selectedYearFacet
          ? selectedYearFacet.count
          : selectedExamFacet
            ? selectedExamFacet.count
            : totalAll;
        const activeNew = selectedYearFacet
          ? (selectedYearFacet.new ?? selectedYearFacet.count)
          : selectedExamFacet
            ? (selectedExamFacet.new ?? selectedExamFacet.count)
            : newAll;
        const activeWrong = selectedYearFacet
          ? (selectedYearFacet.wrong ?? 0)
          : selectedExamFacet
            ? (selectedExamFacet.wrong ?? 0)
            : wrongAll;

        const freshness = pyqFreshness === 'wrong' && activeWrong === 0 ? 'fresh' : pyqFreshness;
        const selectionTitle = [selectedPyqExam, selectedPyqYear].filter(Boolean).join(' ') || (selectedChapter ? selectedChapter.title : `All ${subjectMeta.label}`);
        const availableForMode =
          freshness === 'wrong'
            ? activeWrong
            : activeTotal;
        const buttonCount = Math.min(pyqCount, availableForMode);
        const showAllDone =
          !loadingPyqFacets &&
          freshness === 'fresh' &&
          activeTotal > 0 &&
          (activeNew === 0 || Boolean(pyqExhaustedInfo));
        const allDoneTotal = pyqExhaustedInfo?.total || activeTotal;
        const allDoneWrong = pyqExhaustedInfo?.wrong ?? activeWrong;
        const allDoneLabel = pyqExhaustedInfo?.label || selectionTitle;

        const filterContent = (
          <>
              <div className="flex items-center justify-between">
                <div className="md:min-w-0 md:pr-8">
                  <h2 className="text-base font-bold text-foreground md:truncate">
                    Filters{selectedChapter ? ` · ${selectedChapter.title}` : ''}
                  </h2>
                  {!loadingPyqFacets && activeTotal > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {selectionTitle} · {activeTotal} total · {activeNew} new
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={launchingQuickStart}
                  onClick={() => setPyqFilterOpen(false)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground disabled:opacity-40 md:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {loadingPyqFacets && !pyqFacets ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  {(pyqFacets?.exams?.length ?? 0) > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground">Exam</p>
                      <div className="flex flex-wrap gap-1.5">
                        {pyqFacets?.exams.map((ex) => {
                          const active = selectedPyqExam === ex.name;
                          return (
                            <button
                              key={ex.name}
                              type="button"
                              disabled={launchingQuickStart}
                              onClick={() => handleSelectPyqExam(active ? null : ex.name)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 ${
                                active
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-background text-foreground border-border hover:bg-muted/50'
                              }`}
                            >
                              {ex.name} {ex.count}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {visibleYears.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground">Year</p>
                      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto md:max-h-60">
                        {visibleYears.map((yr) => {
                          const active = selectedPyqYear === yr.year;
                          const yrNew = yr.new ?? yr.count;
                          return (
                            <button
                              key={yr.year}
                              type="button"
                              disabled={launchingQuickStart}
                              onClick={() => {
                                setSelectedPyqYear(active ? null : yr.year);
                                setPyqExhaustedInfo(null);
                                setPyqSheetError(null);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 ${
                                active
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-background text-foreground border-border hover:bg-muted/50'
                              }`}
                            >
                              {yr.year} · {yrNew} new
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(pyqFacets?.exams?.length ?? 0) === 0 && (pyqFacets?.years?.length ?? 0) === 0 && (
                    <p className="text-xs text-muted-foreground">No PYQ metadata available for this subject.</p>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">Questions</p>
                    <div className="flex flex-wrap gap-1.5">
                      {([10, 20, 30, 50] as const).map((cnt) => {
                        const active = pyqCount === cnt;
                        return (
                          <button
                            key={cnt}
                            type="button"
                            disabled={launchingQuickStart}
                            onClick={() => setPyqCount(cnt)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 ${
                              active
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-background text-foreground border-border hover:bg-muted/50'
                            }`}
                          >
                            {cnt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">Show me</p>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        { id: 'fresh', label: 'New only' },
                        { id: 'wrong', label: `My wrong ones (${activeWrong})` },
                      ] as const).map((mode) => {
                        const active = freshness === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            disabled={launchingQuickStart || (mode.id === 'wrong' && activeWrong === 0)}
                            onClick={() => {
                              setPyqFreshness(mode.id);
                              setPyqExhaustedInfo(null);
                              setPyqSheetError(null);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 ${
                              active
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-background text-foreground border-border hover:bg-muted/50'
                            }`}
                          >
                            {mode.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!showAllDone && freshness === 'fresh' && activeNew > 0 && activeNew < pyqCount && activeTotal >= pyqCount && (
                    <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                      {activeWrong > 0
                        ? `Only ${activeNew} new — rest will be questions you got wrong earlier`
                        : `Only ${activeNew} new — rest will be revisited questions`}
                    </p>
                  )}

                  {!showAllDone && availableForMode > 0 && availableForMode < pyqCount && (
                    <p className="text-xs text-muted-foreground">
                      Only {availableForMode} questions match
                    </p>
                  )}

                  {pyqSheetError && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive flex items-center justify-between gap-2">
                      <span>{pyqSheetError}</span>
                      <button
                        type="button"
                        disabled={launchingQuickStart}
                        onClick={() =>
                          void launchQuickStart({
                            kind: 'pyq',
                            count: pyqCount,
                            freshness: freshness,
                            chapterId: selectedChapter?.curriculumChapterId || undefined,
                            topic: pyqScope.topic,
                            filters: {
                              pyqExam: selectedPyqExam || undefined,
                              pyqYear: selectedPyqYear || undefined,
                              onlyPyq: true,
                            },
                            inlineErrorTarget: 'pyq',
                          })
                        }
                        className="font-semibold underline shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {showAllDone ? (
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-2.5">
                      <p className="text-sm font-bold text-foreground">
                        🎉 You&apos;ve solved all {allDoneTotal} {allDoneLabel} PYQs
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {allDoneWrong > 0 && (
                          <button
                            type="button"
                            disabled={launchingQuickStart}
                            onClick={() =>
                              void launchQuickStart({
                                kind: 'pyq',
                                count: pyqCount,
                                freshness: 'wrong',
                                chapterId: selectedChapter?.curriculumChapterId || undefined,
                            topic: pyqScope.topic,
                                filters: {
                                  pyqExam: selectedPyqExam || undefined,
                                  pyqYear: selectedPyqYear || undefined,
                                  onlyPyq: true,
                                },
                                inlineErrorTarget: 'pyq',
                              })
                            }
                            className="rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                          >
                            {launchingQuickStart ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin inline mr-1" />
                            ) : null}
                            Revise my wrong ones ({allDoneWrong})
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={launchingQuickStart}
                          onClick={() =>
                            void launchQuickStart({
                              kind: 'pyq',
                              count: pyqCount,
                              freshness: 'any',
                              chapterId: selectedChapter?.curriculumChapterId || undefined,
                            topic: pyqScope.topic,
                              filters: {
                                pyqExam: selectedPyqExam || undefined,
                                pyqYear: selectedPyqYear || undefined,
                                onlyPyq: true,
                              },
                              inlineErrorTarget: 'pyq',
                            })
                          }
                          className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 disabled:opacity-50"
                        >
                          Start over (ignore history)
                        </button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Your history stays saved.</p>
                    </div>
                  ) : (
                    <div className="sticky bottom-0 -mx-5 flex items-center justify-between gap-2 border-t border-border bg-card px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] md:mt-auto md:pb-4">
                      <button
                        type="button"
                        disabled={launchingQuickStart}
                        onClick={() => {
                          setSelectedPyqExam(null);
                          setSelectedPyqYear(null);
                          setPyqCount(30);
                          setPyqFreshness('fresh');
                          setPyqSheetError(null);
                          setPyqExhaustedInfo(null);
                          setAppliedPyqFilter(null);
                        }}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-40"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        disabled={launchingQuickStart || buttonCount === 0}
                        onClick={() =>
                          void launchQuickStart({
                            kind: 'pyq',
                            count: pyqCount,
                            freshness: freshness,
                            chapterId: selectedChapter?.curriculumChapterId || undefined,
                            topic: pyqScope.topic,
                            filters: {
                              pyqExam: selectedPyqExam || undefined,
                              pyqYear: selectedPyqYear || undefined,
                              onlyPyq: true,
                            },
                            inlineErrorTarget: 'pyq',
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                      >
                        {launchingQuickStart ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Preparing your questions…</span>
                          </>
                        ) : freshness === 'wrong' ? (
                          `Revise ${buttonCount} wrong Qs`
                        ) : freshness === 'fresh' && activeNew > 0 && activeNew < pyqCount && activeTotal >= pyqCount ? (
                          `Practice ${buttonCount} Qs (${activeNew} new)`
                        ) : (
                          `Practice ${buttonCount} Qs`
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
          </>
        );

        const filterSheetSide: 'bottom' | 'right' = breakpoint === 'mobile' ? 'bottom' : 'right';

        if (breakpoint === 'mobile') {
          return (
            <div
              className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/50 sm:p-4"
              onClick={(e) => { if (e.target === e.currentTarget && !launchingQuickStart) setPyqFilterOpen(false); }}
            >
              <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl border border-border bg-card p-5 pb-0 shadow-xl space-y-4">
                {filterContent}
              </div>
            </div>
          );
        }

        return (
          <Sheet
            open={pyqFilterOpen}
            onOpenChange={(nextOpen) => {
              if (!launchingQuickStart) setPyqFilterOpen(nextOpen);
            }}
          >
            <SheetContent
              side={filterSheetSide}
              className="w-[420px] max-w-[90vw] sm:max-w-[90vw] p-0 flex flex-col gap-0 bg-card overflow-hidden"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Filters{selectedChapter ? ` · ${selectedChapter.title}` : ''}</SheetTitle>
                <SheetDescription>Filter PYQ practice questions by exam, year, count and status.</SheetDescription>
              </SheetHeader>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 pb-0">
                <div className="min-h-full flex flex-col gap-4">
                  {filterContent}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        );
      })()}

      <BottomNav />
    </div>
  );
}
