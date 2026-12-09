import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Clock, Menu, X, Flag, Star, StickyNote,
  AlertTriangle, Eraser, CheckCircle2, Send, Eye, BookOpen, Loader2,
  ArrowUp, ArrowDown, Link as LinkIcon, RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  AnswerPayload, NormalizedQuestion, MatchPair, OrderItem,
  isAnswerPayloadAttempted, getCorrectOptionIndex,
} from '@/lib/questionNormalization';
import DiagramGallery, { uniqueDiagrams } from '@/components/questions/DiagramGallery';
import { DiagramLightboxViewer } from '@/components/questions/DiagramLightboxViewer';
import { MatchColumnRenderer } from '@/components/questions/MatchColumnRenderer';
import { SyllableChipAssembler } from '@/components/questions/SyllableChipAssembler';
import { AssertionReasonRenderer } from '@/components/questions/AssertionReasonRenderer';
import { StatementRenderer } from '@/components/questions/StatementRenderer';
import { apiService } from '@/lib/apiService';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { cn } from '@/lib/utils';

const DESKTOP_TEST_LAYOUT = import.meta.env.VITE_DESKTOP_TEST_LAYOUT !== 'false';

export type NTAQuestion = NormalizedQuestion;
export type QuestionState = 'not-visited' | 'not-answered' | 'answered' | 'marked-review' | 'answered-marked';
export interface NTASection { name: string; emoji?: string; startIndex: number; endIndex: number; }
export interface QuestionMeta { state: QuestionState; answerPayload: AnswerPayload | null; bookmarked: boolean; note: string; timeSpent: number; }
export interface NTASubmitData { answers: (AnswerPayload | null)[]; meta: QuestionMeta[]; timeTaken: number; }
export interface NTATestPlayerProps {
  questions: NTAQuestion[]; sections?: NTASection[]; title?: string; duration: number;
  onSubmit: (data: NTASubmitData) => void;
  onAnswerChange?: (questionIndex: number, answer: AnswerPayload | null, meta: QuestionMeta) => void;
  initialMeta?: QuestionMeta[]; readOnly?: boolean; embedded?: boolean;
}

const DEFAULT_SECTIONS: NTASection[] = [
  { name: 'Physics', emoji: '⚛️', startIndex: 0, endIndex: 44 },
  { name: 'Chemistry', emoji: '🧪', startIndex: 45, endIndex: 89 },
  { name: 'Botany', emoji: '🌿', startIndex: 90, endIndex: 134 },
  { name: 'Zoology', emoji: '🐾', startIndex: 135, endIndex: 179 },
];

const STATE_COLORS: Record<QuestionState, string> = {
  'not-visited': 'bg-muted text-muted-foreground border-border',
  'not-answered': 'bg-destructive/20 text-destructive border-destructive/30',
  'answered': 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  'marked-review': 'bg-violet-500/20 text-violet-700 dark:text-violet-400 border-violet-500/30',
  'answered-marked': 'bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30',
};

const STATE_LABELS: Record<QuestionState, string> = {
  'not-visited': 'Not Visited',
  'not-answered': 'Not Answered',
  'answered': 'Answered',
  'marked-review': 'Marked for Review',
  'answered-marked': 'Answered & Marked',
};

function formatTime(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

const isAttempted = (answerPayload: AnswerPayload | null | undefined) => isAnswerPayloadAttempted(answerPayload);

const canSelectMcqOption = (question: NTAQuestion | undefined, optionIndex: number): boolean => {
  if (!question || !question.isSupported) return false;
  const kind = question.typeData?.kind;
  if (kind === 'assertion_reason' || question.type === 'assertion_reason') {
    return optionIndex >= 0 && optionIndex < 4;
  }
  if (kind === 'statement' || question.type === 'statement') {
    return optionIndex >= 0 && optionIndex < 4;
  }
  if (kind === 'match' || question.typeData?.matrixData) {
    const label = ['A', 'B', 'C', 'D'][optionIndex];
    const matrixOpt = question.typeData?.matrixData?.matrixOptions?.[label];
    const arrOpt = Array.isArray(question.options) ? question.options[optionIndex] : undefined;
    const objOpt =
      question.options && !Array.isArray(question.options) && typeof question.options === 'object'
        ? (question.options as Record<string, unknown>)[label] ??
          (question.options as Record<string, unknown>)[label.toLowerCase()]
        : undefined;
    return Boolean(String(matrixOpt ?? arrOpt ?? objOpt ?? '').trim());
  }
  if (question.type !== 'mcq') return false;
  const options = Array.isArray(question.typeData?.options)
    ? question.typeData.options
    : Array.isArray(question.options)
      ? question.options
      : [];
  return Boolean(String(options[optionIndex] || '').trim());
};

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

const getEmbeddableVideoUrl = (value: string | null | undefined) => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_PATTERN.test(trimmed)) return `https://www.youtube.com/embed/${trimmed}`;

  const match = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/);
  return match?.[1] ? `https://www.youtube.com/embed/${match[1]}` : trimmed;
};

const getVideoSource = (question: NTAQuestion) => {
  const candidates = [
    question.videoUrl,
    question.typeData?.videoUrl,
    question.imageId,
    question.question,
  ];

  for (const candidate of candidates) {
    const embeddableUrl = getEmbeddableVideoUrl(candidate);
    if (embeddableUrl) {
      return {
        embedUrl: embeddableUrl,
        rawValue: typeof candidate === 'string' ? candidate.trim() : '',
      };
    }
  }

  return {
    embedUrl: null,
    rawValue: '',
  };
};

interface RendererProps {
  question: NTAQuestion;
  answerPayload: AnswerPayload | null;
  onChange: (answer: AnswerPayload | null) => void;
  readOnly: boolean;
}

const MCQRenderer: React.FC<RendererProps> = ({ question, answerPayload, onChange, readOnly }) => {
  const options = Array.isArray(question.typeData?.options)
    ? question.typeData.options
    : Array.isArray(question.options)
      ? question.options
      : [];
  const selected = answerPayload?.kind === 'mcq' ? answerPayload.selectedOption : null;
  const correctIdx = getCorrectOptionIndex(question);
  const labels = ['A', 'B', 'C', 'D'];

  return (
    <div className="space-y-2.5">
      {options.map((opt: string, i: number) => {
        if (!String(opt || '').trim()) return null;
        const isSelected = selected === i;
        let row = 'flex items-start gap-3 p-3.5 md:w-full md:py-3 rounded-xl border-2 transition-all duration-150 cursor-pointer select-none ';
        if (readOnly) {
          row += correctIdx === i
            ? 'border-emerald-500 bg-emerald-500/10'
            : isSelected ? 'border-destructive bg-destructive/10' : 'border-border bg-card';
        } else {
          row += isSelected
            ? 'border-primary bg-primary/10 shadow-sm'
            : 'border-border bg-card hover:border-primary/40 hover:bg-primary/5 active:scale-[0.98]';
        }
        return (
          <motion.button key={i} className={row} onClick={() => onChange({ kind: 'mcq', selectedOption: i })} disabled={readOnly} whileTap={readOnly ? {} : { scale: 0.98 }}>
            <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30 text-muted-foreground'}`}>
              {labels[i] || String(i + 1)}
            </span>
            <span className="text-sm text-left leading-relaxed pt-0.5 md:flex-1 md:min-w-0" style={{ whiteSpace: 'pre-wrap' }}>{(opt || '').replace(/\\n/g, '\n').replace(/\/n/g, '\n')}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

const FillupRenderer: React.FC<RendererProps> = ({ answerPayload, onChange, readOnly }) => (
  <div className="rounded-xl border border-border bg-card p-4">
    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Your Answer</label>
    <Input
      className="mt-2 h-11"
      value={answerPayload?.kind === 'fillup' ? answerPayload.value : ''}
      disabled={readOnly}
      placeholder="Type your answer"
      onChange={(e) => onChange({ kind: 'fillup', value: e.target.value })}
    />
  </div>
);

const MatchRenderer: React.FC<RendererProps> = ({ question, answerPayload, onChange, readOnly }) => {
  const pairs: MatchPair[] = Array.isArray(question.typeData?.pairs) ? question.typeData.pairs : [];
  const selectedPairs = answerPayload?.kind === 'match' ? answerPayload.pairs : {};
  const [activeLeft, setActiveLeft] = useState<string | null>(null);
  const rightColumn = useMemo(() => [...pairs].sort((a, b) => a.right.localeCompare(b.right)), [pairs]);

  const assign = (leftId: string, rightValue: string) => {
    onChange({ kind: 'match', pairs: { ...selectedPairs, [leftId]: rightValue } });
    setActiveLeft(null);
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
      <div className="rounded-xl border border-border bg-card p-2.5 sm:p-3 space-y-2 min-w-0">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Column A</p>
        {pairs.map((pair) => (
          <button key={pair.id} disabled={readOnly} onClick={() => setActiveLeft(pair.id)} className={`w-full rounded-lg border px-2.5 sm:px-3 py-2 text-left text-xs sm:text-sm ${activeLeft === pair.id ? 'border-primary bg-primary/10' : 'border-border bg-background'}`}>
            <div className="font-medium text-foreground whitespace-pre-wrap break-words">{pair.left}</div>
            <div className="mt-1 text-[11px] sm:text-xs text-muted-foreground">{selectedPairs[pair.id] ? `Matched: ${selectedPairs[pair.id]}` : 'Select this row, then choose from Column B'}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card p-2.5 sm:p-3 space-y-2 min-w-0">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Column B</p>
        {rightColumn.map((pair) => {
          const linked = Object.entries(selectedPairs).find(([, value]) => value === pair.right)?.[0];
          return (
            <button key={`${pair.id}-right`} disabled={readOnly || !activeLeft} onClick={() => activeLeft && assign(activeLeft, pair.right)} className={`w-full rounded-lg border px-2.5 sm:px-3 py-2 text-left text-xs sm:text-sm ${linked ? 'border-primary/40 bg-primary/5' : 'border-border bg-background'} ${!activeLeft && !readOnly ? 'opacity-60' : ''}`}>
              <div className="font-medium text-foreground whitespace-pre-wrap break-words">{pair.right}</div>
              <div className="mt-1 text-[11px] sm:text-xs text-muted-foreground">{linked ? `Assigned to ${pairs.find((item) => item.id === linked)?.left || 'left item'}` : 'Tap after selecting a left item'}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const OrderRenderer: React.FC<RendererProps> = ({ question, answerPayload, onChange, readOnly }) => {
  const items: OrderItem[] = Array.isArray(question.typeData?.items) ? question.typeData.items : [];
  const orderedIds = answerPayload?.kind === 'order' && answerPayload.orderedIds.length ? answerPayload.orderedIds : items.map((item) => item.id);

  const move = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= orderedIds.length) return;
    const next = [...orderedIds];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onChange({ kind: 'order', orderedIds: next });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-3 space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Arrange in the correct order</p>
      {orderedIds.map((id, index) => {
        const item = items.find((entry) => entry.id === id);
        return (
          <div key={id} className="rounded-lg border border-border bg-background px-3 py-2 flex items-center gap-3">
            <span className="text-xs font-bold text-muted-foreground w-5">{index + 1}</span>
            <span className="flex-1 text-sm text-foreground whitespace-pre-wrap">{item?.text || id}</span>
            {!readOnly && (
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => move(index, -1)} disabled={index === 0}><ArrowUp className="w-4 h-4" /></Button>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => move(index, 1)} disabled={index === orderedIds.length - 1}><ArrowDown className="w-4 h-4" /></Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const FlashcardRenderer: React.FC<RendererProps> = ({ question, answerPayload, onChange, readOnly }) => {
  const flipped = answerPayload?.kind === 'flashcard' ? answerPayload.flipped : false;
  const completed = answerPayload?.kind === 'flashcard' ? answerPayload.completed : false;
  const front = question.typeData?.front || question.question;
  const back = question.typeData?.back || question.explanation;

  const update = (next: Partial<{ flipped: boolean; completed: boolean }>) => {
    onChange({ kind: 'flashcard', flipped: next.flipped ?? flipped, completed: next.completed ?? completed });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="min-h-[180px] rounded-xl border border-primary/20 bg-primary/5 p-4 flex items-center justify-center text-center">
        <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{(flipped ? back : front || '').replace(/\\n/g, '\n').replace(/\/n/g, '\n')}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="flex-1" disabled={readOnly} onClick={() => update({ flipped: !flipped })}>
          <RotateCcw className="w-4 h-4 mr-2" />
          {flipped ? 'Show Front' : 'Flip Card'}
        </Button>
        <Button className="flex-1" disabled={readOnly} onClick={() => update({ completed: !completed, flipped: true })}>
          {completed ? 'Completed' : 'Mark Complete'}
        </Button>
      </div>
    </div>
  );
};

const VideoRenderer: React.FC<RendererProps> = ({ question, answerPayload, onChange, readOnly }) => {
  const completed = answerPayload?.kind === 'video' ? answerPayload.completed : false;
  const { embedUrl: videoUrl, rawValue: rawVideoValue } = getVideoSource(question);
  const prompt = question.typeData?.prompt || question.question;
  const openVideoUrl = rawVideoValue
    ? (YOUTUBE_ID_PATTERN.test(rawVideoValue) ? `https://www.youtube.com/watch?v=${rawVideoValue}` : rawVideoValue)
    : null;

  return (
    <div className="space-y-3">
      {videoUrl ? (
        <div className="rounded-xl overflow-hidden border border-border bg-card aspect-video">
          <iframe
            src={videoUrl}
            title={`Video question ${question.id}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">Video URL is not available for this question.</div>
      )}

      {prompt ? <div className="rounded-xl border border-border bg-card p-4 text-sm text-foreground whitespace-pre-wrap">{(prompt || '').replace(/\\n/g, '\n').replace(/\/n/g, '\n')}</div> : null}

      <div className="flex items-center gap-2">
        <Button className="flex-1" disabled={readOnly} onClick={() => onChange({ kind: 'video', completed: !completed })}>
          {completed ? 'Completed' : 'Mark Watched'}
        </Button>
        {openVideoUrl ? (
          <Button variant="outline" className="flex-1" asChild>
            <a href={openVideoUrl} target="_blank" rel="noreferrer">
              <LinkIcon className="w-4 h-4 mr-2" />
              Open Video
            </a>
          </Button>
        ) : null}
      </div>
    </div>
  );
};

const UnsupportedRenderer: React.FC<RendererProps> = ({ question }) => (
  <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
    <p className="text-sm font-semibold text-destructive">This question type is not available in the current dataset.</p>
    <p className="mt-2 text-xs text-muted-foreground">Type: {question.type}</p>
    <p className="text-xs text-muted-foreground">Question ID: {question.questionId || question.id}</p>
    <p className="mt-2 text-sm text-foreground">{question.unsupportedReason || 'Missing structured data for rendering.'}</p>
  </div>
);

const QuestionRenderer: React.FC<RendererProps> = (props) => {
  const { question, answerPayload, onChange, readOnly } = props;
  if (!question.isSupported) return <UnsupportedRenderer {...props} />;

  const kind = question.typeData?.kind;

  if (kind === 'assertion_reason' || question.type === 'assertion_reason') {
    return (
      <AssertionReasonRenderer
        question={question}
        answerPayload={answerPayload}
        onChange={onChange}
        readOnly={readOnly}
      />
    );
  }

  if (kind === 'statement' || question.type === 'statement') {
    return (
      <StatementRenderer
        question={question}
        answerPayload={answerPayload}
        onChange={onChange}
        readOnly={readOnly}
      />
    );
  }

  if (kind === 'match' || question.typeData?.matrixData) {
    return (
      <MatchColumnRenderer
        question={question}
        answerPayload={answerPayload}
        onChange={onChange}
        readOnly={readOnly}
      />
    );
  }

  switch (question.type) {
    case 'mcq':
      return <MCQRenderer {...props} />;
    case 'fillup':
      if (question.typeData?.syllables?.syllableTokens?.length) {
        return (
          <SyllableChipAssembler
            question={question}
            answerPayload={answerPayload}
            onChange={onChange}
            readOnly={readOnly}
          />
        );
      }
      return <FillupRenderer {...props} />;
    case 'match':
      return <MatchRenderer {...props} />;
    case 'order':
      return <OrderRenderer {...props} />;
    case 'flashcard':
      return <FlashcardRenderer {...props} />;
    case 'video':
      return <VideoRenderer {...props} />;
    default:
      return <UnsupportedRenderer {...props} />;
  }
};

const NTATestPlayer: React.FC<NTATestPlayerProps> = ({
  questions, sections: sectionsProp, title = 'Mock Test', duration, onSubmit, onAnswerChange, initialMeta, readOnly = false, embedded = false,
}) => {
  const breakpoint = useBreakpoint();
  const totalQ = questions.length;
  const sections = useMemo(() => {
    if (sectionsProp?.length) return sectionsProp;
    if (totalQ <= 50) return [{ name: 'All', emoji: '📝', startIndex: 0, endIndex: totalQ - 1 }];
    return DEFAULT_SECTIONS.map((section) => ({ ...section, endIndex: Math.min(section.endIndex, totalQ - 1) })).filter((section) => section.startIndex < totalQ);
  }, [sectionsProp, totalQ]);

  const [currentQ, setCurrentQ] = useState(0);
  const [meta, setMeta] = useState<QuestionMeta[]>(() => initialMeta ?? Array.from({ length: totalQ }, () => ({
    state: 'not-visited' as QuestionState, answerPayload: null, bookmarked: false, note: '', timeSpent: 0,
  })));
  const [timeLeft, setTimeLeft] = useState(duration);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchedImages, setFetchedImages] = useState<Record<string, string>>({});
  const [timerTick, setTimerTick] = useState(0);
  const questionEntryTime = useRef(Date.now());

  useEffect(() => {
    const q = questions[currentQ];
    if (q && !q.imageUrl && q.questionId && (q.subject === 'biology' || !q.subject) && !fetchedImages[q.questionId]) {
      apiService.curriculum.getImageFallback(q.subject || 'biology', String(q.questionId))
      .then(res => {
        if (res.data.success && res.data.imageUrl) {
          setFetchedImages(prev => ({ ...prev, [String(q.questionId)]: res.data.imageUrl }));
        }
      })
      .catch(err => console.log('Image fetch fallback failed', err));
    }
  }, [currentQ, questions, fetchedImages]);

  useEffect(() => {
    questionEntryTime.current = Date.now();
    setMeta((prev) => {
      const next = [...prev];
      if (next[currentQ]?.state === 'not-visited') next[currentQ] = { ...next[currentQ], state: 'not-answered' };
      return next;
    });
  }, [currentQ]);

  const recordTimeSpent = useCallback(() => {
    const elapsed = Math.round((Date.now() - questionEntryTime.current) / 1000);
    setMeta((prev) => {
      const next = [...prev];
      const nextEntry = { ...next[currentQ], timeSpent: next[currentQ].timeSpent + Math.max(0, elapsed) };
      next[currentQ] = nextEntry;
      onAnswerChange?.(currentQ, nextEntry.answerPayload, nextEntry);
      return next;
    });
    questionEntryTime.current = Date.now();
  }, [currentQ]);

  useEffect(() => {
    if (readOnly) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
      setTimerTick((value) => value + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [readOnly]);

  useEffect(() => {
    if (readOnly) return;
    const onVisibilityChange = () => {
      if (document.hidden) recordTimeSpent();
      else questionEntryTime.current = Date.now();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [recordTimeSpent, readOnly]);

  const currentSection = useMemo(() => sections.find((section) => currentQ >= section.startIndex && currentQ <= section.endIndex) ?? sections[0], [currentQ, sections]);

  const stats = useMemo(() => {
    const counts = { answered: 0, notAnswered: 0, markedReview: 0, notVisited: 0, answeredMarked: 0 };
    meta.forEach((entry) => {
      if (entry.state === 'answered') counts.answered++;
      else if (entry.state === 'not-answered') counts.notAnswered++;
      else if (entry.state === 'marked-review') counts.markedReview++;
      else if (entry.state === 'not-visited') counts.notVisited++;
      else if (entry.state === 'answered-marked') counts.answeredMarked++;
    });
    return counts;
  }, [meta]);

  const sectionStats = useCallback((section: NTASection) => {
    let attempted = 0; let total = 0;
    for (let index = section.startIndex; index <= Math.min(section.endIndex, totalQ - 1); index += 1) {
      total += 1;
      if (isAttempted(meta[index]?.answerPayload)) attempted += 1;
    }
    return { attempted, total };
  }, [meta, totalQ]);

  const updateCurrentMeta = (updater: (current: QuestionMeta) => QuestionMeta) => {
    setMeta((prev) => {
      const next = [...prev];
      next[currentQ] = updater(next[currentQ]);
      onAnswerChange?.(currentQ, next[currentQ].answerPayload, next[currentQ]);
      return next;
    });
  };

  const q = questions[currentQ];
  const curMeta = meta[currentQ];

  const isSectionB = useMemo(() => {
    if (q?.sectionKey) return q.sectionKey.endsWith('_B');
    if (currentQ >= 35 && currentQ <= 49) return true;
    if (currentQ >= 85 && currentQ <= 99) return true;
    if (currentQ >= 135 && currentQ <= 149) return true;
    if (currentQ >= 185 && currentQ <= 199) return true;
    return false;
  }, [currentQ, q?.sectionKey]);

  const sectionBQuestionIndices = useMemo(() => {
    if (!isSectionB) return [];
    if (q?.sectionKey) {
      const list: number[] = [];
      questions.forEach((question, idx) => {
        if (question.sectionKey === q.sectionKey) list.push(idx);
      });
      if (list.length > 0) return list;
    }
    if (currentQ >= 35 && currentQ <= 49) return Array.from({ length: 15 }, (_, i) => 35 + i);
    if (currentQ >= 85 && currentQ <= 99) return Array.from({ length: 15 }, (_, i) => 85 + i);
    if (currentQ >= 135 && currentQ <= 149) return Array.from({ length: 15 }, (_, i) => 135 + i);
    if (currentQ >= 185 && currentQ <= 199) return Array.from({ length: 15 }, (_, i) => 185 + i);
    return [];
  }, [currentQ, isSectionB, q?.sectionKey, questions]);

  const sectionBAttemptedCount = useMemo(() => {
    if (!isSectionB || sectionBQuestionIndices.length === 0) return 0;
    return sectionBQuestionIndices.reduce((count, idx) => {
      const entry = meta[idx];
      const attempted = entry && (entry.state === 'answered' || entry.state === 'answered-marked' || isAttempted(entry.answerPayload));
      return count + (attempted ? 1 : 0);
    }, 0);
  }, [isSectionB, sectionBQuestionIndices, meta]);

  const isCurrentAttempted = useMemo(() => {
    return isAttempted(curMeta?.answerPayload) || curMeta?.state === 'answered' || curMeta?.state === 'answered-marked';
  }, [curMeta]);

  const isCurrentLocked = isSectionB && sectionBAttemptedCount >= 10 && !isCurrentAttempted;

  const handleAnswerPayloadChange = (answerPayload: AnswerPayload | null) => {
    if (readOnly) return;
    if (isCurrentLocked && isAttempted(answerPayload)) return;
    updateCurrentMeta((current) => {
      const attempted = isAttempted(answerPayload);
      const marked = current.state === 'marked-review' || current.state === 'answered-marked';
      return { ...current, answerPayload, state: attempted ? (marked ? 'answered-marked' : 'answered') : (marked ? 'marked-review' : 'not-answered') };
    });
  };

  const clearAnswer = () => !readOnly && handleAnswerPayloadChange(null);
  const toggleMarkReview = () => !readOnly && updateCurrentMeta((current) => {
    const attempted = isAttempted(current.answerPayload);
    const marked = current.state === 'marked-review' || current.state === 'answered-marked';
    return { ...current, state: marked ? (attempted ? 'answered' : 'not-answered') : (attempted ? 'answered-marked' : 'marked-review') };
  });
  const toggleBookmark = () => updateCurrentMeta((current) => ({ ...current, bookmarked: !current.bookmarked }));
  const updateNote = (text: string) => updateCurrentMeta((current) => ({ ...current, note: text }));
  const goTo = (index: number) => { if (index < 0 || index >= totalQ) return; recordTimeSpent(); setCurrentQ(index); setPaletteOpen(false); };
  const saveAndNext = () => { recordTimeSpent(); if (currentQ < totalQ - 1) setCurrentQ(currentQ + 1); };
  const markAndNext = () => { if (!readOnly) toggleMarkReview(); recordTimeSpent(); if (currentQ < totalQ - 1) setCurrentQ(currentQ + 1); };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true); setShowSubmitDialog(false); recordTimeSpent();
    try {
      await onSubmit({ answers: meta.map((entry) => entry.answerPayload), meta, timeTaken: duration - timeLeft });
    } catch (error) {
      console.error('Failed to submit test:', error);
      setIsSubmitting(false); setShowSubmitDialog(true);
    }
  };

  const currentQuestionElapsed = useMemo(() => {
    const stored = Number(curMeta?.timeSpent || 0);
    if (readOnly || isSubmitting) return stored;
    return stored + Math.max(0, Math.round((Date.now() - questionEntryTime.current) / 1000));
  }, [curMeta?.timeSpent, isSubmitting, readOnly, timerTick]);
  const isMarked = curMeta?.state === 'marked-review' || curMeta?.state === 'answered-marked';
  const timerUrgent = timeLeft < 300;
  const timerWarning = timeLeft < 900 && !timerUrgent;

  useEffect(() => {
    if (DESKTOP_TEST_LAYOUT && breakpoint === 'desktop' && paletteOpen) {
      setPaletteOpen(false);
    }
  }, [breakpoint, paletteOpen]);

  const keyboardActionsRef = useRef({
    goTo,
    saveAndNext,
    markAndNext,
    clearAnswer,
    handleAnswerPayloadChange,
  });
  keyboardActionsRef.current = {
    goTo,
    saveAndNext,
    markAndNext,
    clearAnswer,
    handleAnswerPayloadChange,
  };

  useEffect(() => {
    if (!DESKTOP_TEST_LAYOUT || breakpoint === 'mobile' || showSubmitDialog || paletteOpen || isSubmitting) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable ||
        Boolean(target?.closest('[contenteditable="true"], [contenteditable=""]'))
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;

      const actions = keyboardActionsRef.current;

      if (event.key === 'Enter' && event.shiftKey) {
        if (!readOnly) {
          event.preventDefault();
          setShowSubmitDialog(true);
        }
        return;
      }

      if (event.shiftKey) return;

      const key = event.key.toLowerCase();
      if (key === 'n' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (readOnly) actions.goTo(currentQ + 1);
        else actions.saveAndNext();
      } else if (key === 'p' || event.key === 'ArrowLeft') {
        event.preventDefault();
        actions.goTo(currentQ - 1);
      } else if (key === 'm' && !readOnly) {
        event.preventDefault();
        actions.markAndNext();
      } else if (key === 'c' && !readOnly) {
        event.preventDefault();
        actions.clearAnswer();
      } else if (!readOnly && ['1', '2', '3', '4'].includes(event.key)) {
        const optionIndex = Number(event.key) - 1;
        if (canSelectMcqOption(q, optionIndex)) {
          event.preventDefault();
          actions.handleAnswerPayloadChange({ kind: 'mcq', selectedOption: optionIndex });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [breakpoint, currentQ, isSubmitting, paletteOpen, q, readOnly, showSubmitDialog]);

  return (
    <div
      className={cn(
        'flex flex-col h-screen bg-[#F1F5F9] dark:bg-background overflow-hidden',
        embedded ? 'md:h-[calc(100dvh-var(--shell-topbar))]' : 'md:h-dvh',
      )}
    >
      <div className="flex-shrink-0 bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] text-white border-b border-white/15 px-3 py-2.5 safe-area-top shadow-sm md:px-5 lg:px-6">
        <div className="flex items-center justify-between mb-1.5">
          <h1 className="text-sm font-bold text-white truncate flex-1 mr-2">{title}</h1>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold ${timerUrgent ? 'bg-red-500 text-white animate-pulse' : timerWarning ? 'bg-amber-400 text-slate-950' : 'bg-white/15 text-white border border-white/20'}`}>
            <Clock className="w-3.5 h-3.5" />{formatTime(timeLeft)}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:min-w-0 md:flex-1 md:mr-3">
            <Badge className={cn('text-xs font-semibold bg-white/15 hover:bg-white/20 text-white border border-white/20', DESKTOP_TEST_LAYOUT && sections.length > 1 && 'md:hidden')}>{currentSection?.emoji} {currentSection?.name}</Badge>
            {DESKTOP_TEST_LAYOUT && sections.length > 1 && (
              <div className="hidden md:flex items-center gap-1.5 overflow-x-auto scrollbar-hide min-w-0" role="tablist" aria-label="Test sections">
                {sections.map((section, index) => {
                  const isActive = currentQ >= section.startIndex && currentQ <= section.endIndex;
                  const { attempted, total } = sectionStats(section);
                  return (
                    <button
                      key={`${section.name}-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => goTo(section.startIndex)}
                      className={cn(
                        'shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60',
                        isActive
                          ? 'bg-white/15 text-white border border-white/20'
                          : 'text-white/75 border border-transparent hover:bg-white/10 hover:text-white',
                      )}
                    >
                      {section.emoji && <span>{section.emoji}</span>}
                      <span>{section.name}</span>
                      <span className="text-[11px] opacity-80">{attempted}/{total}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <span className="text-xs text-white/85 font-semibold md:shrink-0">Q {currentQ + 1}/{totalQ}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sheet open={paletteOpen} onOpenChange={setPaletteOpen}>
              <SheetTrigger asChild><Button variant="ghost" size="icon" className={cn('h-8 w-8 text-white hover:bg-white/15 hover:text-white', DESKTOP_TEST_LAYOUT && 'lg:hidden')}><Menu className="w-4 h-4" /></Button></SheetTrigger>
              <SheetContent side="right" className="w-[85vw] sm:w-[400px] p-0 flex flex-col">
                <QuestionPalette sections={sections} meta={meta} currentQ={currentQ} totalQ={totalQ} stats={stats} sectionStats={sectionStats} onSelect={goTo} />
              </SheetContent>
            </Sheet>
            {!readOnly && (
              <Button variant="destructive" size="sm" className="h-8 text-xs font-bold px-3 shadow-sm" onClick={() => setShowSubmitDialog(true)} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Send className="w-3.5 h-3.5 mr-1" />}
                {isSubmitting ? 'Submitting...' : 'Submit'}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="contents lg:flex lg:flex-1 lg:min-h-0">
      <div className="contents lg:flex lg:flex-col lg:flex-1 lg:min-w-0 lg:min-h-0">
      <div className="flex-1 overflow-y-auto px-3 py-3.5 sm:px-4 md:px-6 md:py-5 lg:min-w-0">
        <AnimatePresence mode="wait">
          <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.15 }} className="bg-white dark:bg-card rounded-[16px] border border-[#E2E8F0] dark:border-border p-4 shadow-sm md:p-5 lg:p-6 md:max-w-3xl lg:max-w-4xl md:mx-auto md:w-full">
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Question {currentQ + 1}</span>
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-[11px] font-semibold text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(currentQuestionElapsed)}
                </span>
                <button onClick={toggleBookmark} className={`p-1.5 rounded-lg transition-colors ${curMeta?.bookmarked ? 'text-amber-500 bg-amber-500/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}>
                  <Star className="w-4 h-4" fill={curMeta?.bookmarked ? 'currentColor' : 'none'} />
                </button>
                <button onClick={() => setNoteOpen(!noteOpen)} className={`p-1.5 rounded-lg transition-colors ${curMeta?.note ? 'text-blue-500 bg-blue-500/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}>
                  <StickyNote className="w-4 h-4" />
                </button>
                {isMarked && <span className="p-1.5 rounded-lg text-violet-500 bg-violet-500/10"><Flag className="w-4 h-4" fill="currentColor" /></span>}
              </div>
            </div>

            <AnimatePresence>
              {noteOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-3">
                  <Textarea placeholder="Add a personal note for this question..." value={curMeta?.note || ''} onChange={(e) => updateNote(e.target.value)} className="text-sm min-h-[60px] bg-muted/50" readOnly={readOnly} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="text-sm leading-relaxed text-foreground mb-4 select-text md:overflow-x-auto">
              <p style={{ whiteSpace: 'pre-wrap' }}>
                {(q?.question || '').replace(/\\n/g, '\n').replace(/\/n/g, '\n')}
              </p>
            </div>

            {/* Section B Indicator & Lock Warning */}
            {isSectionB && (
              <div className="mb-3 space-y-2">
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                  sectionBAttemptedCount >= 10
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                    : 'bg-muted text-muted-foreground border-border'
                }`}>
                  Section B Attempted: {sectionBAttemptedCount} / 10
                </div>
                {isCurrentLocked && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-500" />
                    <span>Maximum 10 questions selected for Section B. Deselect an answered question to attempt this one.</span>
                  </div>
                )}
              </div>
            )}

            {/* Consolidate Diagram Display with Lightbox */}
            {(q?.imageUrl || (q?.questionId && fetchedImages[String(q.questionId)])) ? (
              <div className="mb-4">
                <DiagramLightboxViewer
                  imageUrl={q?.imageUrl || fetchedImages[String(q?.questionId)]}
                  title={`Question ${currentQ + 1} Diagram`}
                  thumbnailHeight={260}
                />
              </div>
            ) : null}

            {/* Only show DiagramGallery for diagrams that are NOT already covered by the main imageUrl fallback */}
            <DiagramGallery
              diagrams={uniqueDiagrams(
                q?.resolvedQuestionDiagrams,
                [q?.imageUrl || fetchedImages[String(q?.questionId)]],
              )}
              className="mb-4"
            />

            <QuestionRenderer
              question={q}
              answerPayload={curMeta?.answerPayload}
              onChange={handleAnswerPayloadChange}
              readOnly={readOnly || isCurrentLocked}
            />

            {readOnly && (q?.explanation || q?.resolvedExplanationDiagrams?.length) && (
              <div className="mt-4 p-3 rounded-xl bg-muted/50 border border-border">
                <p className="text-xs font-semibold text-primary mb-1 flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Explanation</p>
                {q?.explanation ? (
                  <p className="text-sm text-muted-foreground leading-relaxed" style={{ whiteSpace: 'pre-wrap' }}>
                    {q.explanation.replace(/\\n/g, '\n').replace(/\/n/g, '\n')}
                  </p>
                ) : null}
                {q?.explanationImageUrl ? (
                  <div className="mt-3">
                    <DiagramLightboxViewer
                      imageUrl={q.explanationImageUrl}
                      title={`Question ${currentQ + 1} Solution Diagram`}
                      thumbnailHeight={240}
                    />
                  </div>
                ) : null}
                <DiagramGallery diagrams={uniqueDiagrams(q?.resolvedExplanationDiagrams, [q?.explanationImageUrl])} className="mt-3" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex-shrink-0 border-t border-[#E2E8F0] dark:border-border bg-white dark:bg-card px-3 py-2.5 safe-area-bottom shadow-[0_-2px_10px_rgba(15,23,42,0.04)] md:px-6">
        {readOnly ? (
          <div className="flex items-center gap-2.5 md:max-w-3xl lg:max-w-4xl md:mx-auto md:justify-between">
            <Button
              variant="outline"
              size="sm"
              className="h-11 flex-1 rounded-xl text-xs font-semibold border-[#E2E8F0] dark:border-border md:flex-none md:px-5"
              onClick={() => goTo(currentQ - 1)}
              disabled={currentQ === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            <Button
              size="sm"
              className="h-11 flex-1 rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white md:flex-none md:px-6"
              onClick={() => goTo(currentQ + 1)}
              disabled={currentQ >= totalQ - 1}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 md:max-w-3xl lg:max-w-4xl md:mx-auto md:justify-between">
            <Button
              variant="outline"
              size="sm"
              className="h-11 flex-1 rounded-xl text-xs font-semibold border-[#E2E8F0] dark:border-border md:flex-none md:px-5"
              onClick={() => goTo(currentQ - 1)}
              disabled={currentQ === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            <div className="contents md:flex md:items-center md:gap-2.5">
              <Button
                variant="outline"
                size="sm"
                className="h-11 px-4 rounded-xl text-xs font-semibold border-[#E2E8F0] dark:border-border shrink-0"
                onClick={clearAnswer}
                disabled={!isAttempted(curMeta?.answerPayload)}
              >
                <Eraser className="w-3.5 h-3.5 mr-1.5" />
                Clear
              </Button>
              {DESKTOP_TEST_LAYOUT && (
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    'hidden md:inline-flex h-11 px-4 rounded-xl text-xs font-semibold shrink-0',
                    isMarked
                      ? 'border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                      : 'border-[#E2E8F0] dark:border-border',
                  )}
                  onClick={markAndNext}
                >
                  <Flag className="w-3.5 h-3.5 mr-1.5" fill={isMarked ? 'currentColor' : 'none'} />
                  {isMarked ? 'Unmark & Next' : 'Mark & Next'}
                </Button>
              )}
              <Button
                size="sm"
                className="h-11 flex-[1.35] rounded-xl text-xs font-bold bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm md:flex-none md:px-6"
                onClick={saveAndNext}
              >
                {currentQ < totalQ - 1 ? 'Save & Next' : 'Save'}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
        {DESKTOP_TEST_LAYOUT && (
          <div className="hidden lg:flex items-center justify-center flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] text-muted-foreground md:max-w-3xl lg:max-w-4xl md:mx-auto">
            {readOnly ? (
              <>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">N</kbd> / <kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">→</kbd> Next</span>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">P</kbd> / <kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">←</kbd> Previous</span>
              </>
            ) : (
              <>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">N</kbd> / <kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">→</kbd> Save &amp; Next</span>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">P</kbd> / <kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">←</kbd> Previous</span>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">M</kbd> Mark &amp; Next</span>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">C</kbd> Clear</span>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">1</kbd>-<kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">4</kbd> Option</span>
                <span><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">Shift+Enter</kbd> Submit</span>
              </>
            )}
          </div>
        )}
      </div>
      </div>
      {DESKTOP_TEST_LAYOUT && (
        <aside className="hidden lg:flex lg:flex-col lg:w-80 xl:w-[22rem] shrink-0 border-l border-border bg-card overflow-y-auto">
          <QuestionPalette sections={sections} meta={meta} currentQ={currentQ} totalQ={totalQ} stats={stats} sectionStats={sectionStats} onSelect={goTo} inline />
        </aside>
      )}
      </div>

      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent className="max-w-sm mx-auto">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-500" />Submit Test?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Are you sure you want to submit? You cannot change answers after submission.</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 bg-emerald-500/10 rounded-lg px-3 py-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /><span className="font-medium">Answered: {stats.answered + stats.answeredMarked}</span></div>
                  <div className="flex items-center gap-2 bg-destructive/10 rounded-lg px-3 py-2"><X className="w-4 h-4 text-destructive" /><span className="font-medium">Unanswered: {stats.notAnswered}</span></div>
                  <div className="flex items-center gap-2 bg-violet-500/10 rounded-lg px-3 py-2"><Flag className="w-4 h-4 text-violet-600" /><span className="font-medium">Review: {stats.markedReview + stats.answeredMarked}</span></div>
                  <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2"><Eye className="w-4 h-4 text-muted-foreground" /><span className="font-medium">Not Visited: {stats.notVisited}</span></div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Test</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground" disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Test'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="rounded-2xl border border-border bg-card px-6 py-5 shadow-xl">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Submitting your test</p>
                <p className="text-xs text-muted-foreground">Preparing report and analysis...</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface PaletteProps {
  sections: NTASection[]; meta: QuestionMeta[]; currentQ: number; totalQ: number;
  stats: { answered: number; notAnswered: number; markedReview: number; notVisited: number; answeredMarked: number };
  sectionStats: (section: NTASection) => { attempted: number; total: number };
  onSelect: (index: number) => void;
  inline?: boolean;
}

const QuestionPalette: React.FC<PaletteProps> = ({ sections, meta, currentQ, totalQ, stats, sectionStats, onSelect, inline = false }) => {
  const [activeSection, setActiveSection] = useState(0);
  return (
    <div className="h-full flex flex-col lg:min-h-0">
      {inline ? (
        <div className="flex flex-col space-y-2 text-center sm:text-left p-4 pb-2 border-b border-border lg:shrink-0">
          <h2 className="font-semibold text-foreground text-base">Question Palette</h2>
        </div>
      ) : (
        <SheetHeader className="p-4 pb-2 border-b border-border"><SheetTitle className="text-base">Question Palette</SheetTitle></SheetHeader>
      )}
      <div className="px-4 py-2 border-b border-border lg:shrink-0"><div className="grid grid-cols-3 gap-1.5 text-[10px] lg:grid-cols-1 lg:gap-1.5 lg:text-[11px] xl:grid-cols-2 xl:gap-x-3 xl:gap-y-1.5">{(Object.keys(STATE_COLORS) as QuestionState[]).map((state) => (<div key={state} className="flex items-center gap-1 lg:min-w-0"><span className={`w-3 h-3 rounded-sm border ${STATE_COLORS[state]} lg:shrink-0`} /><span className="text-muted-foreground truncate lg:overflow-visible lg:text-clip lg:whitespace-normal lg:break-words">{STATE_LABELS[state]}</span></div>))}</div></div>
      <div className="px-4 py-2 border-b border-border flex items-center gap-3 text-xs flex-wrap lg:shrink-0">
        <span className="font-medium text-emerald-600">✓ {stats.answered + stats.answeredMarked}</span>
        <span className="font-medium text-destructive">✕ {stats.notAnswered}</span>
        <span className="font-medium text-violet-600">⚑ {stats.markedReview + stats.answeredMarked}</span>
        <span className="font-medium text-muted-foreground">○ {stats.notVisited}</span>
      </div>
      <div className="px-4 py-2 flex gap-1.5 overflow-x-auto border-b border-border lg:shrink-0">{sections.map((section, index) => { const current = sectionStats(section); return <button key={index} onClick={() => setActiveSection(index)} className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${activeSection === index ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>{section.emoji} {section.name}<span className="ml-1 opacity-70">{current.attempted}/{current.total}</span></button>; })}</div>
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: Math.min(sections[activeSection].endIndex, totalQ - 1) - sections[activeSection].startIndex + 1 }, (_, i) => {
            const qIdx = sections[activeSection].startIndex + i;
            const entry = meta[qIdx];
            const isCurrent = qIdx === currentQ;
            return <button key={qIdx} onClick={() => onSelect(qIdx)} className={`relative w-full aspect-square rounded-lg border-2 flex items-center justify-center text-xs font-bold transition-all ${STATE_COLORS[entry.state]} ${isCurrent ? 'ring-2 ring-primary ring-offset-1 ring-offset-background scale-105' : ''}`}>{qIdx + 1}{entry.bookmarked && <Star className="absolute -top-1 -right-1 w-3 h-3 text-amber-500 fill-amber-500" />}</button>;
          })}
        </div>
      </div>
    </div>
  );
};

export default NTATestPlayer;
