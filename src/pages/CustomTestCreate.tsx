/**
 * CustomTestCreate.tsx – Melvano-themed Custom Test Generator
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ChevronRight, BookOpen, Beaker, Atom,
  Zap, Target, BarChart3, CheckCircle2, Loader2, AlertCircle, ChevronDown,
  Shuffle, ClockIcon, Search,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { apiService } from '@/lib/apiService';
import BottomNav from '@/components/BottomNav';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ChapterSource {
  curriculumChapterId: string;
  topic: string;
  typeLabel: string;
  question_count: number;
}

interface Chapter {
  _id: string;
  subject: string;
  order: number;
  title?: string;
  classLevel?: number | null;
  questionCount?: number;
  sources?: ChapterSource[];
}

interface SubTopic {
  subTopic: string;
  uid_count: number;
  progress?: { hasTaken: boolean; bestScore: number };
}

interface TopicGroup {
  topic: string;
  sub_topics: SubTopic[];
  groupKey?: string;
  label?: string;
  sourceId?: string;
}

type Subject = 'biology' | 'chemistry' | 'physics';
type Step = 'subject' | 'chapter' | 'subtopics' | 'config';
type Mode = 'practice' | 'test';
type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

// ── Constants ──────────────────────────────────────────────────────────────────

const SUBJECT_CONFIG: Record<Subject, { label: string; Icon: React.ElementType; emoji: string }> = {
  biology: { label: 'Biology', Icon: BookOpen, emoji: '🧬' },
  chemistry: { label: 'Chemistry', Icon: Beaker, emoji: '⚗️' },
  physics: { label: 'Physics', Icon: Atom, emoji: '⚛️' },
};

const DIFFICULTY_OPTIONS: { value: Difficulty; label: string; emoji: string }[] = [
  { value: 'mixed', label: 'Mixed', emoji: '🎲' },
  { value: 'easy', label: 'Easy', emoji: '🟢' },
  { value: 'medium', label: 'Medium', emoji: '🟡' },
  { value: 'hard', label: 'Hard', emoji: '🔴' },
];

const QUESTION_PRESETS = [10, 20, 30, 45, 60, 90];

const STEPS: Step[] = ['subject', 'chapter', 'subtopics', 'config'];
const STEP_LABELS: Record<Step, string> = {
  subject: 'Subject',
  chapter: 'Chapter',
  subtopics: 'Topics',
  config: 'Configure',
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function sameName(a?: string, b?: string): boolean {
  const norm = (v?: string) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  return norm(a) === norm(b);
}

function formatChapterId(id: string): string {
  return id
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function CustomTestCreate() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>('subject');
  const [selectedSubjects, setSelectedSubjects] = useState<Set<Subject>>(new Set());
  const subject: Subject | null = selectedSubjects.size === 1 ? [...selectedSubjects][0] : null;
  const isMultiSubject = selectedSubjects.size > 1;

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapters, setSelectedChapters] = useState<Set<string>>(new Set());
  const [topicGroups, setTopicGroups] = useState<TopicGroup[]>([]);
  const [selectedSubTopics, setSelectedSubTopics] = useState<Set<string>>(new Set());
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [chapterSearch, setChapterSearch] = useState('');

  const [difficulty, setDifficulty] = useState<Difficulty>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(30);
  const [duration, setDuration] = useState<number>(45);
  const [mode, setMode] = useState<Mode>('test');
  const [title, setTitle] = useState<string>('');
  const [isPYQ, setIsPYQ] = useState<boolean>(false);

  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingSubTopics, setLoadingSubTopics] = useState(false);
  const [loadingTest, setLoadingTest] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Load chapters ──────────────────────────────────────────────────────────
  const loadChaptersBatch = useCallback(async (subs: Subject[]) => {
    setLoadingChapters(true);
    setError(null);
    try {
      // Real NEET chapters merged across Q-Bank sources; older backends fall back to the source-bucket list.
      try {
        const indexResponses = await Promise.all(subs.map((s) => api.get(`/curriculum/${s}/chapter-index`)));
        const indexed: Chapter[] = [];
        indexResponses.forEach((res, i) => {
          const rows = Array.isArray(res.data?.data) ? res.data.data : [];
          rows
            .filter((row: any) => Number(row.question_count) > 0)
            .forEach((row: any) => {
              indexed.push({
                _id: `${subs[i]}::${row.id}`,
                subject: subs[i],
                order: Number(row.order ?? 0),
                title: row.isOther ? formatChapterId(String(row.name)) : String(row.name),
                classLevel: row.class ?? null,
                questionCount: Number(row.question_count || 0),
                sources: Array.isArray(row.sources) ? row.sources : [],
              });
            });
        });
        if (indexed.length > 0) {
          setChapters(indexed);
          return;
        }
      } catch {
        // fall through to the legacy list
      }
      const responses = await Promise.all(
        subs.map((s) => api.get(`/curriculum/${s}/chapters`))
      );
      const allChapters: Chapter[] = [];
      responses.forEach((res, i) => {
        const data = Array.isArray(res.data?.data) ? res.data.data : [];
        allChapters.push(...data.map((c: any) => ({ ...c, subject: subs[i] })));
      });
      setChapters(allChapters);
    } catch {
      setError('Failed to load chapters. Please try again.');
    } finally {
      setLoadingChapters(false);
    }
  }, []);

  // ── Load subtopics ─────────────────────────────────────────────────────────
  const loadSubTopicsBatch = useCallback(async (
    selections: { subject: Subject; chapterId: string; topic?: string; label?: string }[]
  ) => {
    setLoadingSubTopics(true);
    setError(null);
    try {
      const responses = await Promise.all(
        selections.map((sel) =>
          api.get(`/curriculum/${sel.subject}/chapters/${encodeURIComponent(sel.chapterId)}/subtopics`, {
            params: sel.topic ? { topic: sel.topic } : undefined,
          })
        )
      );

      const combinedGroups: TopicGroup[] = [];
      responses.forEach((res, i) => {
        const data: TopicGroup[] = Array.isArray(res.data?.data) ? res.data.data : [];
        const sel = selections[i];
        data.forEach((tg) => {
          combinedGroups.push(
            sel.topic
              ? { ...tg, sourceId: sel.chapterId, groupKey: `${sel.chapterId}::${tg.topic}`, label: sel.label || tg.topic }
              : tg
          );
        });
      });
      
      setTopicGroups(combinedGroups);
    } catch {
      setError('Failed to load subtopics. Please try again.');
    } finally {
      setLoadingSubTopics(false);
    }
  }, []);

  const availableQuestionCount = useMemo(() => {
    if (selectedSubTopics.size === 0 && topicGroups.length === 0) return 0;
    let total = 0;
    topicGroups.forEach((tg) => {
      tg.sub_topics.forEach((st) => {
        const key = `${tg.groupKey || tg.topic}|||${st.subTopic}`;
        if (selectedSubTopics.size === 0 || selectedSubTopics.has(key)) {
          total += st.uid_count;
        }
      });
    });
    return total;
  }, [topicGroups, selectedSubTopics]);

  const filteredChapters = useMemo(() => {
    if (!chapterSearch.trim()) return chapters;
    const q = chapterSearch.toLowerCase();
    return chapters.filter((ch) => (ch.title || ch._id).toLowerCase().includes(q));
  }, [chapters, chapterSearch]);

  // ── Step handlers ──────────────────────────────────────────────────────────
  const toggleSubject = (sub: Subject) => {
    setSelectedSubjects((prev) => {
      const next = new Set(prev);
      if (next.has(sub)) next.delete(sub);
      else next.add(sub);
      return next;
    });
  };

  const handleProceedFromSubject = () => {
    if (selectedSubjects.size === 0) return;
    setChapters([]);
    setSelectedChapters(new Set());
    setTopicGroups([]);
    setSelectedSubTopics(new Set());
    setExpandedTopic(null);

    loadChaptersBatch(Array.from(selectedSubjects));
    setStep('chapter');
  };

  const toggleChapter = (chapterId: string) => {
    setSelectedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) next.delete(chapterId);
      else next.add(chapterId);
      return next;
    });
  };

  const handleProceedFromChapters = () => {
    if (selectedChapters.size === 0) return;
    setTopicGroups([]);
    setSelectedSubTopics(new Set());
    setExpandedTopic(null);

    // Filter selected chapters and get their subjects
    const selections = chapters
      .filter(ch => selectedChapters.has(ch._id))
      .flatMap(ch =>
        ch.sources && ch.sources.length > 0
          ? ch.sources.map((src) => ({
              subject: ch.subject as Subject,
              chapterId: src.curriculumChapterId,
              topic: src.topic,
              label: sameName(src.topic, ch.title) ? src.typeLabel : `${src.typeLabel} · ${src.topic.trim()}`,
            }))
          : [{ subject: ch.subject as Subject, chapterId: ch._id }]
      );

    loadSubTopicsBatch(selections);
    setStep('subtopics');
  };

  const toggleSubTopic = (topicName: string, subTopicName: string) => {
    const key = `${topicName}|||${subTopicName}`;
    setSelectedSubTopics((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const selectAllSubTopicsInTopic = (topicName: string, topicGroup: TopicGroup) => {
    setSelectedSubTopics((prev) => {
      const next = new Set(prev);
      const allSelected = topicGroup.sub_topics.every((st) =>
        next.has(`${topicName}|||${st.subTopic}`)
      );
      topicGroup.sub_topics.forEach((st) => {
        const key = `${topicName}|||${st.subTopic}`;
        if (allSelected) next.delete(key);
        else next.add(key);
      });
      return next;
    });
  };

  // ── Generate test ──────────────────────────────────────────────────────────
  const handleGenerateTest = async () => {
    if (!subject && !isMultiSubject) {
      toast({ title: 'Missing Subject', description: 'Please select at least one subject', variant: 'destructive' });
      return;
    }
    setLoadingTest(true);
    setError(null);

    try {
      const payload: any = {
        title: title.trim() || (isMultiSubject ? 'Combined Custom Test' : `${SUBJECT_CONFIG[[...selectedSubjects][0]!].label} Custom Test`),
        questionCount: Number(effectiveQuestionCount),
        duration: Number(duration),
        difficulty: difficulty === 'mixed' ? undefined : difficulty,
        ncertOnly: isPYQ,
      };

      payload.subjects = Array.from(selectedSubjects).map(s => s.charAt(0).toUpperCase() + s.slice(1));
      const chapterFirst = topicGroups.some((tg) => tg.sourceId);
      if (chapterFirst) {
        // Send exact (source, chapter topic, sub-topics) picks so only these chapters' questions are used.
        payload.sources = topicGroups
          .filter((tg) => tg.sourceId)
          .map((tg) => {
            const picked = tg.sub_topics
              .filter((st) => selectedSubTopics.has(`${tg.groupKey}|||${st.subTopic}`))
              .map((st) => st.subTopic);
            return { chapterId: tg.sourceId, topic: tg.topic, subTopics: picked };
          })
          .filter((src) => selectedSubTopics.size === 0 || src.subTopics.length > 0);
        payload.chapterNames = chapters.filter((ch) => selectedChapters.has(ch._id)).map((ch) => ch.title || ch._id);
      } else {
        if (selectedChapters.size > 0) payload.chapters = Array.from(selectedChapters);
        if (selectedSubTopics.size > 0) payload.subTopics = Array.from(selectedSubTopics).map((entry) => entry.split('|||')[1]);
      }

      // 1. Create the Custom Test
      const createRes = await apiService.tests.createCustomTest(payload);
      const testData = createRes.data?.data;
      const testId = testData?._id;
      
      if (!testId) throw new Error('Custom test ID missing from response');

      // 2. Start the Test Attempt
      const startRes = await apiService.tests.startTest(testId);
      const attemptData = startRes.data?.data;
      const attemptId = attemptData?.attemptId || attemptData?._id;

      if (!attemptId) throw new Error('Attempt ID missing from response');

      // 3. Navigate to the Session with the attempt ID
      navigate('/app/test/custom-session', {
        state: {
          testId,
          attemptId,
          title: payload.title,
          duration: payload.duration,
          subject: isMultiSubject ? 'Mixed' : [...selectedSubjects][0],
        },
      });
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || 'Failed to generate test. Please try again.');
      toast({ title: 'Generation Failed', description: message || 'Failed to create test', variant: 'destructive' });
    } finally {
      setLoadingTest(false);
    }
  };

  const effectiveQuestionCount = Math.min(questionCount, availableQuestionCount || questionCount);

  const handleBack = () => {
    if (step === 'subject') navigate(-1);
    else if (step === 'chapter') setStep('subject');
    else if (step === 'subtopics') setStep('chapter');
    else if (step === 'config') setStep('subtopics');
  };

  const currentStepIndex = STEPS.indexOf(step);
  const selectedDifficultyOption = DIFFICULTY_OPTIONS.find((d) => d.value === difficulty);
  const canStartFromSummary = selectedSubjects.size > 0 && (step === 'subtopics' || step === 'config');

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      {/* Sticky Royal Blue Hero Header */}
      <div className="sticky top-0 z-30 bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white shadow-sm lg:static">
        <div className="max-w-lg mx-auto px-4 py-3.5 md:max-w-2xl md:px-6 lg:max-w-[var(--content-wide)] lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-extrabold text-white tracking-tight">Custom Test</h1>
              <p className="text-xs text-white/80">Build your perfect practice</p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 rounded-full md:hidden">
              <Target className="w-3.5 h-3.5 text-white" />
              <span className="text-xs font-bold text-white">
                {currentStepIndex + 1}/{STEPS.length}
              </span>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-1 mt-3.5">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    i < currentStepIndex
                      ? 'bg-emerald-400 text-slate-950'
                      : i === currentStepIndex
                      ? 'bg-white text-[#1E3A8A] shadow-sm'
                      : 'bg-white/15 text-white/70 md:bg-white/25 md:text-white/90'
                  }`}>
                    {i < currentStepIndex ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs hidden sm:inline ${
                    i === currentStepIndex ? 'text-white font-semibold' : 'text-white/70 md:text-white/80'
                  }`}>
                    {STEP_LABELS[s]}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 rounded-full mx-1 ${
                    i < currentStepIndex ? 'bg-emerald-400' : 'bg-white/20'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 md:max-w-2xl md:px-6 lg:max-w-[var(--content-wide)] lg:px-8 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 p-3 mb-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive text-sm lg:col-span-full"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="contents lg:block lg:col-span-7">
        <AnimatePresence mode="wait">
          {/* ── STEP 1: Subject ─────────────────────────────────────────── */}
          {step === 'subject' && (
            <motion.div key="subject" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="mb-4">
                <h2 className="text-xl font-bold text-foreground">Choose Subject</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Select one for chapter control, or multiple for a combined quiz
                </p>
              </div>

              <div className="space-y-3 mb-5 md:w-full md:grid md:grid-cols-3 md:gap-3 md:space-y-0 lg:mb-3">
                {(Object.entries(SUBJECT_CONFIG) as [Subject, typeof SUBJECT_CONFIG[Subject]][]).map(([sub, cfg]) => {
                  const selected = selectedSubjects.has(sub);
                  return (
                    <motion.button
                      key={sub}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleSubject(sub)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all md:flex-col md:items-start md:gap-2.5 md:relative md:h-full lg:p-3.5 xl:p-4 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${
                        selected
                          ? 'border-primary bg-primary/5 shadow-sm'
                          : 'border-border bg-card hover:border-primary/30'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl md:w-10 md:h-10 md:text-xl xl:w-12 xl:h-12 xl:text-2xl ${
                        selected ? 'bg-primary/10' : 'bg-muted'
                      }`}>
                        {cfg.emoji}
                      </div>
                      <div className="text-left flex-1 md:w-full md:min-w-0">
                        <div className="font-bold text-foreground">{cfg.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {selected
                            ? selectedSubjects.size === 1 ? 'Chapter & subtopic control →' : 'Added to combined quiz'
                            : 'Tap to select'}
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all md:absolute md:top-3.5 md:right-3.5 ${
                        selected ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                      }`}>
                        {selected && <CheckCircle2 className="w-4 h-4 text-primary-foreground" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <p className="hidden lg:block text-xs text-muted-foreground mb-5">
                Select one subject for chapter-level control, or several for a combined test.
              </p>

              {selectedSubjects.size > 0 && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleProceedFromSubject}
                  className="w-full py-4 bg-primary rounded-2xl text-primary-foreground font-bold text-base flex items-center justify-center gap-2 shadow-sm md:max-w-md md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                >
                  {isMultiSubject
                    ? `⚡ Combined Quiz (${selectedSubjects.size} subjects)`
                    : `Continue with ${SUBJECT_CONFIG[[...selectedSubjects][0]].label}`}
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ── STEP 2: Chapter ──────────────────────────────────────────── */}
          {step === 'chapter' && (
            <motion.div key="chapter" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="mb-4">
                <h2 className="text-xl font-bold text-foreground">Select Chapter</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {isMultiSubject 
                    ? `${selectedSubjects.size} subjects · ${chapters.length} chapters`
                    : `${subject && SUBJECT_CONFIG[subject].emoji} ${subject && SUBJECT_CONFIG[subject].label} · ${chapters.length} chapters`}
                </p>
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search chapters..."
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              {loadingChapters ? (
                <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span className="text-sm">Loading chapters…</span>
                </div>
              ) : (
                <div className={cn('space-y-2', filteredChapters.length > 1 && 'lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0')}>
                  {filteredChapters.map((ch, idx) => (
                    <motion.button
                      key={ch._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleChapter(ch._id)}
                      className={cn(
                        `w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left lg:h-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${
                          selectedChapters.has(ch._id)
                            ? 'border-primary bg-primary/5 shadow-sm'
                            : 'border-border bg-card hover:border-primary/30'
                        }`,
                        filteredChapters.length > 2 && filteredChapters.length % 2 === 1 && idx === filteredChapters.length - 1 && 'lg:col-span-2',
                      )}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        selectedChapters.has(ch._id) ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                      }`}>
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-foreground truncate">{ch.title || formatChapterId(ch._id)}</div>
                        <div className="text-[10px] text-muted-foreground capitalize">
                          {ch.subject}
                          {ch.classLevel ? ` · Class ${ch.classLevel}` : ''}
                          {typeof ch.questionCount === 'number' ? ` · ${ch.questionCount.toLocaleString()} Qs` : ''}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                        selectedChapters.has(ch._id) ? 'border-primary bg-primary' : 'border-muted-foreground/30'
                      }`}>
                        {selectedChapters.has(ch._id) && <CheckCircle2 className="w-3.5 h-3.5 text-primary-foreground" />}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}

              {selectedChapters.size > 0 && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleProceedFromChapters}
                  className="w-full mt-6 py-4 bg-primary rounded-2xl text-primary-foreground font-bold text-base flex items-center justify-center gap-2 shadow-sm md:max-w-md md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                >
                  Continue with {selectedChapters.size} Chapter(s)
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              )}
            </motion.div>
          )}

          {/* ── STEP 3: Subtopics ─────────────────────────────────────────── */}
          {step === 'subtopics' && (
            <motion.div key="subtopics" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="mb-4">
                <h2 className="text-xl font-bold text-foreground">Select Topics</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedChapters.size > 1 
                    ? `${selectedChapters.size} Chapters Selected`
                    : (() => {
                        const only = chapters.find((ch) => selectedChapters.has(ch._id));
                        return only?.title || formatChapterId([...selectedChapters][0] || '');
                      })()}
                </p>
              </div>

              {loadingSubTopics ? (
                <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span className="text-sm">Loading topics…</span>
                </div>
              ) : (
                <>
                  {/* Selection summary */}
                  <div className="flex items-center justify-between mb-3 p-3 bg-card border border-border rounded-xl">
                    <p className="text-xs text-muted-foreground">
                      {selectedSubTopics.size > 0
                        ? <><span className="font-semibold text-primary">{selectedSubTopics.size}</span> selected · ~{availableQuestionCount} Qs</>
                        : 'Select topics or leave empty for all'}
                    </p>
                    {selectedSubTopics.size > 0 && (
                      <button
                        onClick={() => setSelectedSubTopics(new Set())}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className={cn('space-y-3 mb-6', topicGroups.length > 1 && 'lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 lg:items-start')}>
                    {topicGroups.map((tg, tgIdx) => {
                      const gKey = tg.groupKey || tg.topic;
                      const allInTopic = tg.sub_topics.every((st) =>
                        selectedSubTopics.has(`${gKey}|||${st.subTopic}`)
                      );
                      const isExpanded = expandedTopic === gKey;
                      const selectedCount = tg.sub_topics.filter((st) =>
                        selectedSubTopics.has(`${gKey}|||${st.subTopic}`)
                      ).length;
                      const totalQs = tg.sub_topics.reduce((sum, st) => sum + st.uid_count, 0);
                      const isOddLastTopic = topicGroups.length > 2 && topicGroups.length % 2 === 1 && tgIdx === topicGroups.length - 1;

                      return (
                        <div key={`${gKey}-${tg.sub_topics.length}`} className={cn('bg-card border border-border rounded-2xl overflow-hidden', isOddLastTopic && 'lg:col-span-2')}>
                          {/* Topic header — tap to expand/collapse */}
                          <button
                            onClick={() => setExpandedTopic(isExpanded ? null : gKey)}
                            className="w-full flex items-center justify-between p-3 bg-muted/30 text-left"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm text-foreground truncate">{tg.label || tg.topic}</div>
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {tg.sub_topics.length} subtopics · {totalQs}Q
                                {selectedCount > 0 && (
                                  <span className="text-primary font-medium"> · {selectedCount} selected</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 ml-2">
                              {selectedCount > 0 && (
                                <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                                  {selectedCount}
                                </span>
                              )}
                              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </div>
                          </button>

                          {/* Collapsible subtopics */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="border-t border-border">
                                  {/* Select All button */}
                                  <div className="px-3 pt-2 pb-1 flex justify-end">
                                    <button
                                      onClick={() => selectAllSubTopicsInTopic(gKey, tg)}
                                      className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${
                                        allInTopic
                                          ? 'bg-primary text-primary-foreground'
                                          : 'bg-card border border-border text-muted-foreground hover:border-primary/40'
                                      }`}
                                    >
                                      {allInTopic ? '✓ Deselect All' : 'Select All'}
                                    </button>
                                  </div>

                                  <div className="p-2 space-y-1">
                                    {tg.sub_topics.map((st) => {
                                      const key = `${gKey}|||${st.subTopic}`;
                                      const selected = selectedSubTopics.has(key);
                                      return (
                                        <button
                                          key={st.subTopic}
                                          onClick={() => toggleSubTopic(gKey, st.subTopic)}
                                          className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm transition-all ${
                                            selected
                                              ? 'bg-primary/10 text-foreground'
                                              : 'text-muted-foreground hover:bg-muted/50'
                                          }`}
                                        >
                                          <span className="text-left leading-tight text-xs">{st.subTopic}</span>
                                          <div className="flex items-center gap-2 shrink-0 ml-2">
                                            <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{st.uid_count}Q</span>
                                            {selected && <CheckCircle2 className="w-4 h-4 text-primary" />}
                                          </div>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep('config')}
                    className="w-full py-4 bg-primary rounded-2xl text-primary-foreground font-bold text-base flex items-center justify-center gap-2 shadow-sm md:max-w-md md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                  >
                    <Target className="w-5 h-5" />
                    Configure Test
                    <ChevronRight className="w-5 h-5" />
                  </motion.button>
                </>
              )}
            </motion.div>
          )}

          {/* ── STEP 4: Config & Generate ─────────────────────────────────── */}
          {step === 'config' && (
            <motion.div key="config" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="mb-2">
                <h2 className="text-xl font-bold text-foreground">Configure Test</h2>
                <p className="text-sm text-muted-foreground mt-1">Set your preferences and start</p>
              </div>

              {/* Summary card */}
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <div className="text-sm flex-1">
                  <div className="font-bold text-foreground">
                    {isMultiSubject
                      ? `${Array.from(selectedSubjects).map(s => s.charAt(0).toUpperCase()).join('+')} · ${selectedChapters.size} Chapter(s)`
                      : `${subject && SUBJECT_CONFIG[subject].label} · ${selectedChapters.size} Chapter(s)`}
                  </div>
                  <div className="text-muted-foreground text-xs mt-0.5">
                    {selectedSubTopics.size > 0
                      ? `${selectedSubTopics.size} subtopic(s) · ~${availableQuestionCount} available Qs`
                      : `All subtopics · ~${availableQuestionCount} available Qs`}
                  </div>
                </div>
              </div>

              {/* Title */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="block text-sm font-bold text-foreground mb-2">Test Title (Optional)</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`${subject ? SUBJECT_CONFIG[subject].label : 'Combined'} Test`}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              {/* Duration Settings */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="block text-sm font-bold text-foreground mb-3">
                  Duration: <span className="text-primary">{duration} minutes</span>
                </label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[15, 30, 45, 60].map(d => (
                    <button
                      key={d}
                      onClick={() => setDuration(d)}
                      className={`py-2 rounded-lg text-xs font-bold border ${duration === d ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/50 text-muted-foreground border-border'}`}
                    >
                      {d}m
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={5} max={180} step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              {/* Mode */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="block text-sm font-bold text-foreground mb-3">Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['practice', 'test'] as Mode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`py-3 rounded-xl font-semibold text-sm border-2 transition-all ${
                        mode === m
                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                          : 'border-border bg-background text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      {m === 'practice' ? '📚 Practice' : '⏱️ Timed Test'}
                    </button>
                  ))}
                </div>
                {mode === 'test' && (
                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
                    <ClockIcon className="w-3 h-3" />
                    Strict timing per question
                  </p>
                )}
              </div>

              {/* Difficulty */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="block text-sm font-bold text-foreground mb-3">Difficulty</label>
                <div className="grid grid-cols-4 gap-2">
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => setDifficulty(d.value)}
                      className={`py-2.5 rounded-xl font-semibold text-xs border-2 transition-all flex flex-col items-center gap-1 ${
                        difficulty === d.value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-background text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      <span>{d.emoji}</span>
                      <span>{d.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* PYQ Toggle */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => setIsPYQ(!isPYQ)}
                    className={`w-12 h-7 rounded-full transition-all relative ${isPYQ ? 'bg-primary' : 'bg-muted'}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-card rounded-full shadow-sm transition-all ${isPYQ ? 'left-6' : 'left-1'}`} />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-foreground">NCERT Only</div>
                    <div className="text-xs text-muted-foreground">Only standard NCERT questions</div>
                  </div>
                </label>
              </div>

              {/* Question Count */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <label className="block text-sm font-bold text-foreground mb-3">
                  Questions: <span className="text-primary">{effectiveQuestionCount}</span>
                  {availableQuestionCount > 0 && questionCount > availableQuestionCount && (
                    <span className="text-xs text-destructive ml-2">(max available)</span>
                  )}
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {QUESTION_PRESETS.map((n) => (
                    <button
                      key={n}
                      onClick={() => setQuestionCount(n)}
                      className={`py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                        questionCount === n
                          ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                          : 'bg-background text-muted-foreground border-border hover:border-primary/30'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={5} max={200} step={5}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              {/* Generate button */}
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleGenerateTest}
                disabled={loadingTest}
                className="w-full py-4 bg-primary rounded-2xl text-primary-foreground font-bold text-lg flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 md:max-w-md md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
              >
                {loadingTest ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Shuffle className="w-5 h-5" />
                    Start {mode === 'test' ? 'Test' : 'Practice'}
                    <Zap className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        </div>

        <aside className="hidden md:block md:mt-6 lg:mt-0 lg:col-span-5 lg:sticky lg:top-4 self-start">
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-foreground truncate">Your Test Summary</h3>
                  <p className="text-xs text-muted-foreground md:hidden">Step {currentStepIndex + 1} of {STEPS.length}</p>
                </div>
              </div>
              {title.trim() && (
                <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full truncate max-w-[160px]">
                  {title.trim()}
                </span>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium text-muted-foreground shrink-0">Subject(s)</span>
                <span className={cn('text-xs font-semibold text-right', selectedSubjects.size === 0 ? 'text-muted-foreground' : 'text-foreground')}>
                  {selectedSubjects.size > 0
                    ? Array.from(selectedSubjects).map((s) => `${SUBJECT_CONFIG[s].emoji} ${SUBJECT_CONFIG[s].label}`).join(', ')
                    : 'Not selected yet'}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium text-muted-foreground shrink-0">Chapters</span>
                <span className={cn('text-xs font-semibold text-right', selectedChapters.size === 0 ? 'text-muted-foreground' : 'text-foreground')}>
                  {selectedChapters.size > 0
                    ? `${selectedChapters.size} chapter${selectedChapters.size === 1 ? '' : 's'} selected`
                    : selectedSubjects.size > 0
                      ? 'Select chapters in Step 2'
                      : 'Pending subject'}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium text-muted-foreground shrink-0">Topics / Pool</span>
                <span className={cn('text-xs font-semibold text-right', topicGroups.length === 0 ? 'text-muted-foreground' : 'text-foreground')}>
                  {topicGroups.length > 0
                    ? selectedSubTopics.size > 0
                      ? `${selectedSubTopics.size} topic(s) · ~${availableQuestionCount} Qs`
                      : `All topics · ~${availableQuestionCount} Qs`
                    : 'Available after chapters'}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-border">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">Configuration</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-border bg-muted/30 p-2.5">
                  <p className="text-[11px] text-muted-foreground">Mode</p>
                  <p className="text-xs font-bold text-foreground mt-0.5">
                    {mode === 'practice' ? '📚 Practice' : '⏱️ Timed Test'}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-2.5">
                  <p className="text-[11px] text-muted-foreground">Difficulty</p>
                  <p className="text-xs font-bold text-foreground mt-0.5">
                    {selectedDifficultyOption ? `${selectedDifficultyOption.emoji} ${selectedDifficultyOption.label}` : difficulty}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-2.5">
                  <p className="text-[11px] text-muted-foreground">NCERT Only</p>
                  <p className="text-xs font-bold text-foreground mt-0.5">
                    {isPYQ ? 'Yes (NCERT)' : 'No (All Qs)'}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-2.5">
                  <p className="text-[11px] text-muted-foreground">Questions</p>
                  <p className="text-xs font-bold text-foreground mt-0.5">
                    {effectiveQuestionCount} Qs · {duration}m
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleGenerateTest}
                disabled={loadingTest || !canStartFromSummary}
                className="w-full md:max-w-md md:mx-auto py-3.5 bg-primary hover:bg-primary/90 rounded-2xl text-primary-foreground font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed md:disabled:bg-muted md:disabled:text-muted-foreground md:disabled:opacity-100 md:disabled:hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {loadingTest ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Shuffle className="w-4 h-4" />
                    Start {mode === 'test' ? 'Test' : 'Practice'}
                    <Zap className="w-4 h-4" />
                  </>
                )}
              </button>
              <p className="text-[11px] text-center text-muted-foreground">
                {!canStartFromSummary
                  ? 'Select subjects and confirm chapters to enable Start.'
                  : step === 'subtopics'
                    ? 'Ready with defaults, or click Configure Test to customize.'
                    : 'All settings ready to launch.'}
              </p>
            </div>
          </div>
        </aside>
      </div>

      <BottomNav />
    </div>
  );
}
