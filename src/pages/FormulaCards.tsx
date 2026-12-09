import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Zap,
  BookOpen,
  FlaskConical,
  Atom,
  Layers,
  Loader2,
} from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import SubjectContextBar from '@/components/study/SubjectContextBar';
import { useStudy } from '@/contexts/StudyContext';
import apiService from '@/lib/apiService';
import { getStoredResumeIndex } from '@/hooks/useDeckResume';
import { normalizeSubject, type StudySubjectFilter } from '@/utils/subjectNormalizer';

type RevisionTab = 'formulas' | 'flashcards';

const subjectIcons: Record<string, React.ReactNode> = {
  physics: <Zap className="w-5 h-5 text-blue-500" />,
  chemistry: <FlaskConical className="w-5 h-5 text-amber-500" />,
  biology: <Atom className="w-5 h-5 text-emerald-500" />,
};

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

export default function FormulaCards() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeSubject, setActiveSubject } = useStudy();

  const tabParam = (searchParams.get('tab') as RevisionTab) || 'formulas';
  const [activeTab, setActiveTab] = useState<RevisionTab>(
    tabParam === 'flashcards' ? 'flashcards' : 'formulas'
  );
  const [selectedSubject, setSelectedSubject] = useState<StudySubjectFilter>(() => {
    const fromQuery = normalizeSubject(searchParams.get('subject')).subject;
    return fromQuery ?? 'all';
  });
  const [formulaSubjects, setFormulaSubjects] = useState<any[]>([]);
  const [flashcardSubjects, setFlashcardSubjects] = useState<any[]>([]);
  const [summaryData, setSummaryData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fromQuery = normalizeSubject(searchParams.get('subject')).subject;
    if (fromQuery && fromQuery !== activeSubject) {
      setActiveSubject(fromQuery);
      setSelectedSubject(fromQuery);
    }
  }, [searchParams, activeSubject, setActiveSubject]);

  const handleSubjectChange = (next: StudySubjectFilter) => {
    setSelectedSubject(next);
    if (next !== 'all') {
      setActiveSubject(next);
    }
  };

  // Synchronize state with URL param if searchParams change
  useEffect(() => {
    const currentParam = searchParams.get('tab') as RevisionTab;
    if (currentParam && (currentParam === 'formulas' || currentParam === 'flashcards')) {
      setActiveTab(currentParam);
    }
  }, [searchParams]);

  const switchTab = (tab: RevisionTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, fSubRes, fcSubRes] = await Promise.allSettled([
        apiService.revision.getHubSummary(),
        apiService.formulas.getSubjects(),
        apiService.flashcards.getSubjects(),
      ]);

      if (sumRes.status === 'fulfilled' && sumRes.value.data?.success) {
        setSummaryData(sumRes.value.data.data);
      }
      if (fSubRes.status === 'fulfilled' && fSubRes.value.data?.success) {
        setFormulaSubjects(fSubRes.value.data.data || []);
      }
      if (fcSubRes.status === 'fulfilled' && fcSubRes.value.data?.success) {
        setFlashcardSubjects(fcSubRes.value.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load revision hub data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const currentSubjects = useMemo(() => {
    const list = activeTab === 'formulas' ? formulaSubjects : flashcardSubjects;
    if (selectedSubject === 'all') return list;
    return list.filter(
      (s) => normalizeSubject(s.title).subject === selectedSubject
    );
  }, [activeTab, formulaSubjects, flashcardSubjects, selectedSubject]);

  const openFormulaChapter = (subjectTitle: string, chapter: any) => {
    navigate(`/app/formula-cards/${encodeURIComponent(chapter.title)}`, {
      state: {
        chapter: chapter.title,
        chapterTitle: chapter.title,
        subjectTitle,
        chapterColor: chapter.color,
      },
    });
  };

  const openFlashcardChapter = (subjectTitle: string, chapter: any) => {
    navigate(
      `/app/formula-cards/flashcard-viewer?chapterTitle=${encodeURIComponent(chapter.title)}`,
      {
        state: {
          chapterTitle: chapter.title,
          subjectTitle,
          chapterColor: chapter.color,
        },
      }
    );
  };

  const calculateCardsCount = (subject: any) => {
    return (
      subject.chapters?.reduce(
        (acc: number, curr: any) => acc + (curr.cardsCount || 0),
        0
      ) || 0
    );
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background text-foreground pb-24 overflow-x-hidden md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      {/* ── Royal Blue Hero Header ── */}
      <header className="sticky top-0 z-30 bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 pt-3.5 pb-3.5 md:max-w-[var(--content-wide)] md:px-6 lg:px-8">
          {/* Top Title Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <button
                onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/app/dashboard'))}
                className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0 md:hidden"
                title="Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="font-extrabold text-base sm:text-xl text-white truncate">
                  Formulas &amp; Flashcards
                </h1>
                <p className="text-[11px] sm:text-xs text-blue-100 font-medium truncate">
                  {activeTab === 'formulas'
                    ? 'Mathematical rapid retrieval & high-speed skimming'
                    : 'Active recall & NCERT diagram deciphering'}
                </p>
              </div>
            </div>

            {/* Streak */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white shadow-sm shrink-0">
              <Flame className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span className="text-xs font-bold font-mono whitespace-nowrap">
                {summaryData?.dailyStreak ?? 0}d
              </span>
            </div>
          </div>

          {/* ── 2-Tab Segmented Switcher ── */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 mb-3 md:max-w-md">
            <button
              type="button"
              onClick={() => switchTab('formulas')}
              className={`py-2 px-2 sm:px-3 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'formulas'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Formulas (Skim)</span>
            </button>

            <button
              type="button"
              onClick={() => switchTab('flashcards')}
              className={`py-2 px-2 sm:px-3 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'flashcards'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Flashcards (Recall)</span>
            </button>
          </div>

          <SubjectContextBar
            showAll
            allLabel="All Subjects"
            showBioSub={false}
            value={selectedSubject}
            onChange={handleSubjectChange}
          />
        </div>
      </header>

      {/* ── Main Content Area ── */}
      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-6 md:max-w-[var(--content-wide)] md:px-6 lg:px-8">
        {/* ── Spaced Repetition Due Today Hero Card ── */}
        {(() => {
          const activeDueCount =
            activeTab === 'formulas'
              ? (summaryData?.formulaDueCount ?? summaryData?.dailyDueCount ?? 0)
              : (summaryData?.flashcardDueCount ?? summaryData?.dailyDueCount ?? 0);
          return summaryData && activeDueCount > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 sm:p-5 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm md:flex md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base">⚡</span>
                  <h3 className="font-extrabold text-sm sm:text-base text-foreground">
                    Spaced Repetition Due Today
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {activeDueCount} cards
                  </span>{' '}
                  scheduled by the SM-2 retention engine for memory consolidation.
                </p>
              </div>

            <button
              onClick={() =>
                navigate(
                  activeTab === 'formulas'
                    ? '/app/formula-cards/viewer?mode=due'
                    : '/app/formula-cards/flashcard-viewer?mode=due'
                )
              }
              className={`py-2.5 px-5 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow-md transition-all shrink-0 md:w-auto ${
                activeTab === 'formulas'
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/30'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/30'
              }`}
            >
              <span>Start Blitz ▶</span>
            </button>
          </motion.div>
          ) : null;
        })()}

        {/* ── Subjects & Chapters Grid / Carousels ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="w-9 h-9 text-emerald-500 animate-spin mb-3" />
            <p className="text-sm text-muted-foreground font-medium">
              Loading curriculum decks & mastery stats...
            </p>
          </div>
        ) : currentSubjects.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl border border-border p-8">
            <div className="w-12 h-12 rounded-2xl bg-muted text-muted-foreground flex items-center justify-center mx-auto mb-3">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-foreground text-base mb-1">No Decks Found</h3>
            <p className="text-xs text-muted-foreground">
              No {activeTab} available for {selectedSubject === 'all' ? 'the selected filter' : selectedSubject}.
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {currentSubjects.map((subject) => (
              <div key={subject._id || subject.title} className="space-y-3">
                {/* Subject Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center shadow-xs">
                      {subjectIcons[(subject.title || '').toLowerCase()] || (
                        <Atom className="w-5 h-5 text-foreground" />
                      )}
                    </div>
                    <div>
                      <h2 className="font-bold text-sm sm:text-base text-foreground capitalize">
                        {subject.displayName || subject.title}
                      </h2>
                      <p className="text-[11px] text-muted-foreground font-medium">
                        {calculateCardsCount(subject)}{' '}
                        {activeTab === 'formulas' ? 'Formula Cards' : 'Active Flashcards'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>

                {/* Chapters Carousel / Row */}
                <div className="flex gap-3 overflow-x-auto pb-3 -mx-4 px-4 scrollbar-hide md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:mx-0 md:px-0 md:pb-0 lg:grid-cols-4 xl:grid-cols-5">
                  {subject.chapters?.map((chapter: any) => {
                    const localResume = getStoredResumeIndex(
                      activeTab === 'formulas' ? 'formula' : 'flashcard',
                      chapter.title
                    );
                    const resumePointer =
                      chapter.resumeIndex && chapter.resumeIndex > 0
                        ? chapter.resumeIndex
                        : localResume;
                    const hasResume = resumePointer > 0;
                    const hasMastery =
                      chapter.masteryPercentage !== undefined &&
                      chapter.masteryPercentage > 0;

                    const bgImg = normalizeDriveUrl(chapter.bgColor);

                    return (
                      <motion.button
                        key={chapter._id || chapter.title}
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                          activeTab === 'formulas'
                            ? openFormulaChapter(subject.title, chapter)
                            : openFlashcardChapter(subject.title, chapter)
                        }
                        className="w-[170px] sm:w-[190px] h-[150px] sm:h-[160px] shrink-0 rounded-2xl p-4 flex flex-col justify-between text-left relative overflow-hidden transition-shadow hover:shadow-lg focus:outline-none md:w-auto md:shrink md:focus-visible:ring-2 md:focus-visible:ring-ring"
                        style={{
                          backgroundColor:
                            chapter.color ||
                            (activeTab === 'formulas' ? '#2563eb' : '#059669'),
                        }}
                      >
                        {/* Top: Title & Resume Pill */}
                        <div className="relative z-10">
                          <h3 className="text-xs sm:text-sm font-bold text-white leading-tight line-clamp-3 drop-shadow-sm">
                            {chapter.title}
                          </h3>

                          {hasResume && (
                            <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-bold text-[10px] tracking-wide shadow-sm">
                              Resume: #{resumePointer} ▶
                            </div>
                          )}
                        </div>

                        {/* Bottom: Mastery Progress & Card Count */}
                        <div className="relative z-10 space-y-2">
                          <div>
                            <div className="w-full h-1.5 bg-black/25 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-white rounded-full transition-all"
                                style={{ width: `${hasMastery ? Math.min(100, chapter.masteryPercentage) : 0}%` }}
                              />
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-white/90 font-medium">
                              <span>{hasMastery ? `${chapter.masteryPercentage}% mastered` : 'Not started'}</span>
                              <span>{chapter.cardsCount || 0} cards</span>
                            </div>
                          </div>
                        </div>

                        {/* Background Decorative Shapes */}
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
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
