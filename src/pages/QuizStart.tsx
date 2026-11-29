import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Target, Clock } from 'lucide-react';
import { SubjectContextBar } from '@/components/study/SubjectContextBar';
import { TaxonomyPopoverOrSheet, type TaxonomyItem } from '@/components/study/TaxonomyPopoverOrSheet';
import { useStudy } from '@/contexts/StudyContext';
import apiService from '@/lib/apiService';
import {
  inferBioSub,
  normalizeCanonicalSubject,
  SUBJECT_META,
  type CanonicalSubject,
} from '@/utils/subjectNormalizer';

interface CurriculumChapterItem {
  _id: string;
  isHidden?: boolean;
  type?: string;
}

const QuizStart = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state || {}) as {
    topic?: string;
    subject?: string;
    weakness?: number;
  };
  const hasFixedSubject = Boolean(routeState.subject);
  const hasFixedTopic = Boolean(routeState.topic);
  const { activeSubject, activeBioSub, lastChapterBySubject, setActiveSubject, setLastChapter } = useStudy();

  const [selectedSubject, setSelectedSubject] = useState<CanonicalSubject>(() =>
    routeState.subject ? normalizeCanonicalSubject(routeState.subject, activeSubject) : activeSubject
  );
  const [selectedChapter, setSelectedChapter] = useState<string>(
    () => routeState.topic || lastChapterBySubject[selectedSubject]?.chapterTitle || ''
  );
  const [chapters, setChapters] = useState<CurriculumChapterItem[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(false);

  const mode = 'test' as const;
  const [questionCount, setQuestionCount] = useState(25);

  useEffect(() => {
    if (hasFixedSubject) return;
    setSelectedSubject(activeSubject);
    if (!hasFixedTopic) {
      setSelectedChapter(lastChapterBySubject[activeSubject]?.chapterTitle || '');
    }
  }, [activeSubject, hasFixedSubject, hasFixedTopic, lastChapterBySubject]);

  useEffect(() => {
    if (hasFixedTopic) return;
    let cancelled = false;
    const loadChapters = async () => {
      setLoadingChapters(true);
      try {
        const res = await apiService.curriculum.getChapters(selectedSubject);
        if (cancelled) return;
        const rows: CurriculumChapterItem[] = Array.isArray(res.data?.data) ? res.data.data : [];
        setChapters(rows.filter((c) => !c.isHidden));
      } catch {
        if (!cancelled) setChapters([]);
      } finally {
        if (!cancelled) setLoadingChapters(false);
      }
    };
    loadChapters();
    return () => {
      cancelled = true;
    };
  }, [selectedSubject, hasFixedTopic]);

  const chapterItems = useMemo<TaxonomyItem[]>(() => {
    const filtered =
      selectedSubject === 'biology' && activeBioSub !== 'all'
        ? chapters.filter((c) => {
            const bio = inferBioSub(c._id);
            return bio === 'all' || bio === activeBioSub;
          })
        : chapters;

    return [
      { value: '', label: 'All Chapters (Mixed Quiz)' },
      ...filtered.map((ch) => ({
        value: ch._id,
        label: ch._id,
        badge: ch.type,
      })),
    ];
  }, [chapters, selectedSubject, activeBioSub]);

  const effectiveSubject = hasFixedSubject
    ? normalizeCanonicalSubject(routeState.subject, selectedSubject)
    : selectedSubject;
  const effectiveTopic = routeState.topic || selectedChapter || 'General Quiz';
  const weakness = routeState.weakness;

  const handleStart = () => {
    navigate('/app/quiz-session', {
      state: {
        mode,
        questionCount,
        topic: effectiveTopic,
        subject: effectiveSubject,
        weakness
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="nf-safe-area p-4 max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-card border-2 border-border flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Start Quiz</h1>
            <p className="text-xs text-muted-foreground">
              {SUBJECT_META[effectiveSubject].label} • {effectiveTopic}
            </p>
          </div>
        </div>

        {(!hasFixedSubject || !hasFixedTopic) && (
          <div className="nf-card mb-6 space-y-3">
            {!hasFixedSubject && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Subject
                </label>
                <SubjectContextBar
                  value={selectedSubject}
                  onChange={(next) => {
                    if (next !== 'all') {
                      setSelectedSubject(next);
                      setActiveSubject(next);
                      if (!hasFixedTopic) {
                        setSelectedChapter(lastChapterBySubject[next]?.chapterTitle || '');
                      }
                    }
                  }}
                />
              </div>
            )}
            {!hasFixedTopic && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Chapter
                </label>
                <TaxonomyPopoverOrSheet
                  items={chapterItems}
                  value={selectedChapter}
                  onSelect={(val) => {
                    setSelectedChapter(val);
                    if (val) {
                      setLastChapter(selectedSubject, { chapterId: val, chapterTitle: val });
                    }
                  }}
                  placeholder={loadingChapters ? 'Loading chapters...' : 'All Chapters (Mixed Quiz)'}
                  searchPlaceholder="Search chapter..."
                  emptyText="No matching chapters found."
                  title="Select Chapter"
                  disabled={loadingChapters}
                />
              </div>
            )}
          </div>
        )}

        {/* Weakness Alert */}
        {weakness && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="nf-card bg-destructive/10 border-destructive/30 mb-6"
          >
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-destructive" />
              <div>
                <p className="text-sm font-semibold text-destructive">Weakness Detected</p>
                <p className="text-xs text-muted-foreground">{effectiveTopic} accuracy: {weakness}%</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quiz Configuration */}
        <div className="nf-card mb-6">
          <h2 className="text-lg font-bold text-foreground mb-4">Configuration</h2>

          {/* Question Count */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-foreground mb-2">
              Number of Questions
            </label>
            <div className="flex gap-2">
              {[10, 25, 50, 100].map((count) => (
                <button
                  key={count}
                  onClick={() => setQuestionCount(count)}
                  className={`flex-1 py-2 rounded-lg border-2 font-semibold text-sm transition-all ${
                    questionCount === count
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-card border-border text-foreground'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          {/* Time Limit */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Time Limit</span>
            </div>
            <span className="text-sm font-bold text-foreground">
              {`${questionCount * 1.5} min`}
            </span>
          </div>
        </div>

        {/* Mode Info */}
        <div className="nf-card bg-muted/30 mb-6">
          <h3 className="text-sm font-bold text-foreground mb-2">
            🏆 Test Mode
          </h3>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>✓ Exam-like environment</li>
            <li>✓ Results shown at the end</li>
            <li>✓ Timed challenge</li>
            <li>✓ Rank & analytics</li>
          </ul>
        </div>

        {/* Start Button */}
        <button
          onClick={handleStart}
          className="nf-btn-primary w-full"
        >
          Start Test 🚀
        </button>
      </div>
    </div>
  );
};

export default QuizStart;
