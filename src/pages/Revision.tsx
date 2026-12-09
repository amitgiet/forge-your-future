import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Brain } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import NeuronzDashboard from '@/components/NeuronzDashboard';
import BottomNav from '@/components/BottomNav';
import NTATestPlayer, { type NTAQuestion, type NTASubmitData } from '@/components/NTATestPlayer';
import { SubjectContextBar } from '@/components/study/SubjectContextBar';
import { useStudy } from '@/contexts/StudyContext';
import { normalizeSubject, SUBJECT_META, type StudySubjectFilter } from '@/utils/subjectNormalizer';
import { buildLocalReportAttempt } from '@/lib/testReportAnalytics';
import {
  getMasteryProgress,
  loadDueQuestions,
  loadLevelQuestions,
  reviewBatch,
} from '@/store/slices/neuronzSlice';

type LevelQuestion = {
  questionId: string;
  question: string;
  options: string[];
  explanation?: string;
  correctIndex: number | null;
};

const REVISION_DURATION_SECONDS = 12 * 60 * 60;

const getCorrectIndex = (question: any, options: string[]): number | null => {
  const letter = String(question?.correct_option || '').trim().toUpperCase();
  if (['A', 'B', 'C', 'D'].includes(letter)) return letter.charCodeAt(0) - 65;
  const answerText = String(question?.correct_answer || '').trim().toLowerCase();
  if (!answerText) return null;
  const matched = options.findIndex((opt) => String(opt).trim().toLowerCase() === answerText);
  return matched >= 0 ? matched : null;
};

const normalizeLevelQuestions = (rawQuestions: any[] = []): LevelQuestion[] =>
  rawQuestions
    .map((question) => {
      const options = [
        String(question?.options?.A || ''),
        String(question?.options?.B || ''),
        String(question?.options?.C || ''),
        String(question?.options?.D || ''),
      ];
      return {
        questionId: String(question?.questionId || ''),
        question: String(question?.question || ''),
        options,
        explanation: question?.explanation ? String(question.explanation) : undefined,
        correctIndex: getCorrectIndex(question, options),
      };
    })
    .filter((q) => q.questionId && q.question && q.options.some((opt) => opt.trim().length > 0));

const toNTAQuestion = (question: LevelQuestion, level: number): NTAQuestion => {
  const optionMap = ['A', 'B', 'C', 'D'].reduce((acc, key, index) => {
    acc[key] = question.options[index] || '';
    return acc;
  }, {} as Record<string, string>);

  return {
    _id: question.questionId,
    id: question.questionId,
    questionId: question.questionId,
    type: 'mcq',
    question: question.question,
    explanation: question.explanation || '',
    questionDiagramRefs: [],
    explanationDiagramRefs: [],
    resolvedQuestionDiagrams: [],
    resolvedExplanationDiagrams: [],
    subject: 'neuronz',
    chapter: `Level ${level}`,
    topic: 'Spaced Revision',
    difficulty: '',
    imageUrl: null,
    explanationImageUrl: null,
    imageId: null,
    videoUrl: null,
    correctAnswer: question.correctIndex,
    typeData: {
      options: question.options,
      optionMap,
      correctOption: question.correctIndex !== null ? String.fromCharCode(65 + question.correctIndex) : null,
    },
    isSupported: true,
    unsupportedReason: null,
  };
};

const Revision = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { activeSubject, setActiveSubject } = useStudy();
  const { dueQuestions, isLoading, isLevelLoading, levelQuestions, error } = useAppSelector((state) => state.neuronz);

  const [subjectFilter, setSubjectFilter] = useState<StudySubjectFilter>(() => activeSubject);
  const level = Number(searchParams.get('level'));
  const activeLevelSubject = normalizeSubject(searchParams.get('subject')).subject;
  const isLevelMode = Number.isInteger(level) && level >= 1 && level <= 7;
  const [sessionMode, setSessionMode] = useState<'all' | '50' | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);

  useEffect(() => {
    setSubjectFilter(activeSubject);
  }, [activeSubject]);

  useEffect(() => {
    if (!isLevelMode) {
      setSessionMode(null);
      setQuizStarted(false);
      return;
    }

    setSessionMode(null);
    setQuizStarted(false);
    void dispatch(loadDueQuestions());
  }, [dispatch, isLevelMode, level]);

  const dueCount = useMemo(() => {
    if (!isLevelMode || !dueQuestions) return 0;
    const levelKey = `L${level}` as keyof typeof dueQuestions.byLevel;
    return dueQuestions.byLevel[levelKey]?.length || 0;
  }, [isLevelMode, dueQuestions, level]);

  useEffect(() => {
    if (!isLevelMode || sessionMode !== null) return;
    setSessionMode(dueCount > 50 ? '50' : 'all');
  }, [isLevelMode, dueCount, sessionMode]);

  useEffect(() => {
    if (!isLevelMode || sessionMode === null) return;
    void dispatch(
      loadLevelQuestions({
        level,
        limit: sessionMode === '50' ? 50 : null,
      })
    );
  }, [dispatch, isLevelMode, level, sessionMode]);

  const normalizedQuestions = useMemo(() => {
    if (!isLevelMode) return [];
    const raw = levelQuestions[level]?.questions || [];
    const filtered = activeLevelSubject
      ? raw.filter((q: any) => normalizeSubject(q?.subject || q?.source?.subject).subject === activeLevelSubject)
      : raw;
    return normalizeLevelQuestions(filtered);
  }, [isLevelMode, levelQuestions, level, activeLevelSubject]);

  const subjectDueLevels = useMemo(() => {
    if (!dueQuestions?.byLevel || subjectFilter === 'all') return [];
    return [1, 2, 3, 4, 5, 6]
      .map((lvl) => {
        const items = dueQuestions.byLevel[`L${lvl}` as keyof typeof dueQuestions.byLevel] || [];
        const count = items.filter(
          (item) => normalizeSubject(item.source?.subject).subject === subjectFilter
        ).length;
        return { level: lvl, count };
      })
      .filter((entry) => entry.count > 0);
  }, [dueQuestions, subjectFilter]);

  const totalSubjectDue = useMemo(
    () => subjectDueLevels.reduce((sum, entry) => sum + entry.count, 0),
    [subjectDueLevels]
  );

  const quizQuestions = useMemo<NTAQuestion[]>(
    () => normalizedQuestions.map((question) => toNTAQuestion(question, level)),
    [normalizedQuestions, level]
  );

  const batchLimit = sessionMode === '50' ? 50 : null;
  const sessionQuestionCount = quizQuestions.length;
  const remainingAfterSession = Math.max(dueCount - sessionQuestionCount, 0);

  const handleSubmitLevelQuiz = async (data: NTASubmitData) => {
    if (!isLevelMode || normalizedQuestions.length === 0) return;
    const payload: { questionId: string; wasCorrect: boolean; timeSpent?: number }[] = [];

    normalizedQuestions.forEach((question, index) => {
      const answerPayload = data.answers[index];
      if (answerPayload?.kind !== 'mcq' || !Number.isInteger(answerPayload.selectedOption)) return;
      const selectedOption = Number(answerPayload.selectedOption);
      const wasCorrect = question.correctIndex !== null && selectedOption === question.correctIndex;
      payload.push({
        questionId: question.questionId,
        wasCorrect,
        timeSpent: Number(data.meta[index]?.timeSpent || 0),
      });
    });

    if (payload.length > 0) {
      await dispatch(reviewBatch(payload)).unwrap();
      await dispatch(loadDueQuestions());
      await dispatch(getMasteryProgress());
    }

    const attemptData = buildLocalReportAttempt(
      quizQuestions,
      data,
      `NeuronZ Level ${level}`
    );

    navigate('/app/test/report/revision', {
      state: {
        attemptData,
        meta: data.meta,
        timeTaken: data.timeTaken,
        questions: quizQuestions,
        returnTo: '/app/revision',
        returnLabel: 'Back to Revision',
      },
    });
  };

  if (!isLevelMode) {
    const hasDueCard = Boolean(subjectFilter !== 'all' && dueQuestions);

    return (
      <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-28 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="sticky top-0 z-20 bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white shadow-sm">
          <div className="max-w-lg mx-auto px-4 pt-3.5 pb-3.5 space-y-3 md:max-w-[var(--content-wide)] md:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/app/dashboard'))}
                className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:hidden"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg font-bold text-white truncate">NeuronZ Revision</h1>
                <p className="text-xs text-blue-100">Spaced Repetition Ladder</p>
              </div>
            </div>
            <SubjectContextBar
              showAll
              showBioSub={false}
              value={subjectFilter}
              onChange={(next) => {
                setSubjectFilter(next);
                if (next !== 'all') {
                  setActiveSubject(next);
                }
              }}
            />
          </div>
        </div>

        <div className="p-4 max-w-lg mx-auto space-y-4 md:max-w-[var(--content-wide)] md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0 lg:items-start">
          {hasDueCard && (
            <div className="bg-white dark:bg-card rounded-[16px] border border-[#E2E8F0] dark:border-border p-3.5 shadow-sm lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-stretch lg:p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-foreground">
                  {SUBJECT_META[subjectFilter].label} Due Now
                </span>
                <span className="text-xs font-bold text-primary">
                  {totalSubjectDue} {totalSubjectDue === 1 ? 'question' : 'questions'}
                </span>
              </div>
              {subjectDueLevels.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {subjectDueLevels.map((entry) => (
                    <button
                      key={entry.level}
                      type="button"
                      onClick={() => navigate(`/app/revision?level=${entry.level}&subject=${subjectFilter}`)}
                      className="px-3 py-1 rounded-full border border-border bg-muted/50 hover:border-primary/40 text-xs font-semibold text-foreground transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                    >
                      L{entry.level} · {entry.count}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No due questions in {SUBJECT_META[subjectFilter].label} right now.
                </p>
              )}
            </div>
          )}
          <NeuronzDashboard splitLayout hasDueCard={hasDueCard} />
        </div>
        <BottomNav />
      </div>
    );
  }

  if (isLoading || sessionMode === null || (isLevelLoading && dueCount > 0 && normalizedQuestions.length === 0)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="nf-safe-area p-4 max-w-lg mx-auto md:max-w-[var(--content-default)] md:px-6 lg:px-8">
          <button onClick={() => navigate('/app/revision')} className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-destructive text-sm">{error}</div>
        </div>
      </div>
    );
  }

  if (quizQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-background md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="nf-safe-area p-4 max-w-lg mx-auto md:max-w-[var(--content-default)] md:px-6 lg:px-8">
          <button onClick={() => navigate('/app/revision')} className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="bg-card rounded-2xl border border-border p-6 text-center shadow-sm">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Brain className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-lg font-bold text-foreground mb-2">No Due Questions in L{level}</h1>
            <p className="text-sm text-muted-foreground">Come back when questions at this level reach their revision time.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="nf-safe-area p-4 max-w-2xl mx-auto md:max-w-[var(--content-default)] md:px-6 lg:px-8">
          <button onClick={() => navigate('/app/revision')} className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <h1 className="text-2xl font-bold text-foreground">NeuronZ Level {level}</h1>
              <p className="mt-2 text-sm text-muted-foreground">Use the richer test player while keeping the NeuronZ level progression intact.</p>
            </div>

            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground mb-4">Session Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-2xl font-bold text-primary">{dueCount}</p>
                  <p className="text-sm text-muted-foreground">Due Questions</p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-2xl font-bold text-primary">{sessionQuestionCount}</p>
                  <p className="text-sm text-muted-foreground">This Session</p>
                </div>
              </div>
              {remainingAfterSession > 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">{remainingAfterSession} questions will remain due for the next batch.</p>
              ) : null}
            </div>

            {dueCount > 50 ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSessionMode('50')}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    sessionMode === '50'
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:border-primary/40'
                  }`}
                >
                  <p className="text-sm font-semibold text-foreground">First 50</p>
                  <p className="mt-1 text-xs text-muted-foreground">Finish a smaller batch first, then continue later.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSessionMode('all')}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    sessionMode === 'all'
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:border-primary/40'
                  }`}
                >
                  <p className="text-sm font-semibold text-foreground">All Due</p>
                  <p className="mt-1 text-xs text-muted-foreground">Load every due question in this level.</p>
                </button>
              </div>
            ) : null}

            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground mb-3">Level Logic</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Correct answers move up to the next NeuronZ level and get their next revision time from the spaced-repetition logic. Wrong answers stay in the same level and are rescheduled from there.
              </p>
            </div>

            <button
              onClick={() => setQuizStarted(true)}
              className="w-full py-4 bg-gradient-to-r from-primary to-accent rounded-xl text-white font-bold text-lg shadow-sm md:max-w-md md:mx-auto md:block"
            >
              {batchLimit ? `Start First ${Math.min(batchLimit, sessionQuestionCount || dueCount)}` : `Start All ${sessionQuestionCount || dueCount}`}
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <NTATestPlayer
      questions={quizQuestions}
      title={`NeuronZ Level ${level}`}
      duration={REVISION_DURATION_SECONDS}
      onSubmit={handleSubmitLevelQuiz}
      embedded
    />
  );
};

export default Revision;
