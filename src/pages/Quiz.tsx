import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowLeft, Lightbulb, ChevronRight, Flame, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiService } from '@/lib/apiService';
import BottomNav from '@/components/BottomNav';
import { useBreakpoint } from '@/hooks/use-breakpoint';

const mockQuestions = [
  {
    id: 1,
    question: 'During which phase of the cell cycle does DNA replication occur?',
    options: ['G1 phase', 'S phase', 'G2 phase', 'M phase'],
    correct: 1,
    explanation: 'DNA replication occurs during the S (Synthesis) phase of interphase, where the cell duplicates its chromosomal DNA.',
  },
  {
    id: 2,
    question: 'Which structure is responsible for separating sister chromatids during anaphase?',
    options: ['Centrioles', 'Spindle fibers', 'Nuclear envelope', 'Cell membrane'],
    correct: 1,
    explanation: 'Spindle fibers (microtubules) attach to kinetochores and pull sister chromatids apart during anaphase.',
  },
  {
    id: 3,
    question: 'What is the ploidy of cells produced by meiosis I?',
    options: ['Diploid', 'Haploid', 'Triploid', 'Tetraploid'],
    correct: 1,
    explanation: 'Meiosis I is the reduction division where homologous chromosomes separate, resulting in haploid cells.',
  },
];

const Quiz = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const breakpoint = useBreakpoint();
  
  const [questions, setQuestions] = useState(mockQuestions);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [streak, setStreak] = useState(0);
  const [showStreakPopup, setShowStreakPopup] = useState(false);

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const subject = searchParams.get('subject');
        const chapter = searchParams.get('chapter');
        
        if (subject || chapter) {
          const filters: any = {};
          if (subject) filters.subject = subject;
          if (chapter) filters.chapter = chapter;
          
          const response = await apiService.questions.getQuestions(filters);
          if (response.data.data && response.data.data.length > 0) {
            setQuestions(response.data.data);
          }
        }
      } catch (error) {
        console.error('Failed to load questions:', error);
        // Fall back to mock questions
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [searchParams]);

  const question = questions[currentQuestion];
  const progress = questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0;

  const handleSelect = (index: number) => {
    if (selectedAnswer !== null || !question) return;
    setSelectedAnswer(index);
    
    if (index === question.correct) {
      setStreak((prev) => prev + 1);
      setShowStreakPopup(true);
      setTimeout(() => setShowStreakPopup(false), 1500);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      navigate('/app/dashboard');
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const keyboardActionsRef = useRef({
    handleSelect,
    handleNext,
    handlePrevious,
  });
  keyboardActionsRef.current = {
    handleSelect,
    handleNext,
    handlePrevious,
  };

  useEffect(() => {
    if (breakpoint === 'mobile' || loading || !question) return;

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

      const key = event.key.toLowerCase();
      if (event.key === 'ArrowRight' || key === 'n') {
        if (currentQuestion < questions.length - 1) {
          event.preventDefault();
          keyboardActionsRef.current.handleNext();
        }
      } else if (event.key === 'ArrowLeft' || key === 'p') {
        if (currentQuestion > 0) {
          event.preventDefault();
          keyboardActionsRef.current.handlePrevious();
        }
      } else if (['1', '2', '3', '4'].includes(event.key)) {
        const optionIndex = Number(event.key) - 1;
        const opt = question.options?.[optionIndex];
        if (selectedAnswer === null && optionIndex >= 0 && optionIndex < (question.options?.length || 0) && String(opt || '').trim()) {
          event.preventDefault();
          keyboardActionsRef.current.handleSelect(optionIndex);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [breakpoint, loading, currentQuestion, questions.length, question, selectedAnswer]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center px-4 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="nf-card text-center max-w-md">
          <p className="text-muted-foreground mb-4">No questions available right now.</p>
          <button onClick={() => navigate('/app/dashboard')} className="nf-btn-primary md:w-auto md:px-6 md:mx-auto">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="nf-safe-area p-4 max-w-md mx-auto md:max-w-3xl lg:max-w-6xl md:px-6 md:py-8 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6 lg:items-start">
        <div className="contents lg:block lg:col-start-2 lg:row-start-1 lg:w-72 lg:bg-card lg:border lg:border-border lg:rounded-2xl lg:p-5 lg:shadow-sm lg:sticky lg:top-[calc(var(--shell-topbar)+1.5rem)] lg:space-y-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6 lg:mb-0"
        >
          <button onClick={() => navigate('/app/dashboard')} className="nf-btn-icon !w-10 !h-10 md:hidden">
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3 lg:w-full lg:justify-between">
            <div className="nf-streak">
              <Flame className="w-4 h-4" />
              {streak}
            </div>
            <div className="nf-xp-counter">
              <Sparkles className="w-3.5 h-3.5" />
              +{streak * 25} XP
            </div>
          </div>
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 lg:mb-0"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground font-medium">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="nf-badge nf-badge-outline text-xs">
              {(question as { chapter?: string }).chapter || 'Biology'}
            </span>
          </div>
          <div className="nf-progress-bar">
            <motion.div
              className="nf-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </motion.div>

        <div className="hidden lg:block lg:pt-3 lg:border-t lg:border-border lg:text-[11px] lg:text-muted-foreground lg:space-y-1">
          <p className="font-semibold text-foreground/80">Keyboard shortcuts</p>
          <p><kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">1</kbd>-<kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">4</kbd> Select · <kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">N</kbd>/<kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">→</kbd> Next · <kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">P</kbd>/<kbd className="px-1 py-0.5 rounded bg-muted font-mono border border-border text-[10px]">←</kbd> Prev</p>
        </div>
        </div>

        <div className="contents lg:block lg:col-start-1 lg:row-start-1 lg:min-w-0">
        <div className="contents md:block md:max-w-3xl lg:max-w-4xl md:mx-auto lg:w-full">
        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="nf-card mb-4"
          >
            <h2 className="nf-heading text-lg text-foreground md:overflow-x-auto md:max-w-full md:break-words">
              {question.question}
            </h2>
          </motion.div>
        </AnimatePresence>

        {/* Options */}
        <div className="space-y-3 mb-4 w-full">
          {question.options.map((option, index) => {
            let optionClass = 'nf-option w-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring';
            if (selectedAnswer !== null) {
              if (index === question.correct) {
                optionClass = 'nf-option nf-option-correct w-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring';
              } else if (index === selectedAnswer && index !== question.correct) {
                optionClass = 'nf-option nf-option-incorrect animate-shake w-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring';
              }
            }

            return (
              <motion.button
                key={index}
                onClick={() => handleSelect(index)}
                disabled={selectedAnswer !== null}
                className={optionClass}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
              >
                <div className={`nf-level-badge flex-shrink-0 ${
                  selectedAnswer !== null && index === question.correct
                    ? 'bg-success/10 border-success text-success'
                    : selectedAnswer === index && index !== question.correct
                    ? 'bg-destructive/10 border-destructive text-destructive'
                    : 'bg-muted border-border text-muted-foreground'
                }`}>
                  {String.fromCharCode(65 + index)}
                </div>
                <span className="font-semibold text-foreground flex-1 text-left md:min-w-0 md:break-words">{option}</span>
                {selectedAnswer !== null && index === question.correct && (
                  <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                )}
                {selectedAnswer === index && index !== question.correct && (
                  <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Explanation */}
        <AnimatePresence>
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="nf-card bg-muted/30 mb-4"
            >
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                <p className="text-sm text-foreground leading-relaxed md:min-w-0 md:break-words">
                  {question.explanation}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        {selectedAnswer === null && (
          <div className="hidden md:flex md:items-center md:justify-between md:gap-3">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="nf-btn-outline md:w-auto md:px-5 disabled:opacity-40 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="nf-btn-outline md:w-auto md:px-5 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              {currentQuestion < questions.length - 1 ? 'Skip' : 'Finish'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {selectedAnswer !== null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 md:justify-end"
          >
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="hidden md:inline-flex nf-btn-outline md:w-auto md:px-5 md:mr-auto disabled:opacity-40 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              Previous
            </button>
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="nf-btn-outline flex-1 md:flex-none md:w-auto md:px-5 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              <Lightbulb className="w-5 h-5" />
              {t('quiz.explain')}
            </button>
            <button
              onClick={handleNext}
              className="nf-btn-primary flex-1 md:flex-none md:w-auto md:px-6 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              {currentQuestion < questions.length - 1 ? t('quiz.next') : 'Finish'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
        </div>
        </div>

        {/* Streak popup */}
        <AnimatePresence>
          {showStreakPopup && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: -50 }}
              className="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
            >
              <div className="bg-gradient-to-r from-primary to-warning text-white px-8 py-4 rounded-2xl font-bold text-xl flex items-center gap-3 shadow-glow-primary">
                <Flame className="w-7 h-7" />
                {t('quiz.streakUp')} 🔥
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  );
};

export default Quiz;

