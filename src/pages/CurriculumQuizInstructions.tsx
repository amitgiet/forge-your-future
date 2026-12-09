import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ClipboardCheck, Clock3, FileText, PlayCircle } from 'lucide-react';

interface LocationState {
  questions?: any[];
  title?: string;
  duration?: number;
  subject?: string;
  topic?: string;
  curriculumRun?: { runId: string; quickMeta?: any };
  curriculumRestore?: any;
  quickPool?: any;
  quickRound?: number;
  curriculumContext?: {
    subject: string;
    chapterId: string;
    topic: string;
    subTopic: string;
    mode: 'practice' | 'test';
  };
}

export default function CurriculumQuizInstructions() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as LocationState) || {};

  const totalQuestions = state.questions?.length || 0;
  const duration = Number(state.duration || 0);
  const mode = 'test' as const;

  const marksInfo = useMemo(() => {
    const totalMarks = totalQuestions * 4;
    return { totalMarks };
  }, [totalQuestions]);

  const handleStart = () => {
    if (!totalQuestions) {
      navigate(-1);
      return;
    }
    const nextState: LocationState = state.curriculumContext
      ? {
          ...state,
          curriculumContext: { ...state.curriculumContext, mode: 'test' },
        }
      : state;
    navigate('/app/test/custom-session', { state: nextState });
  };

  if (!totalQuestions) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] dark:bg-background px-4 py-10 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="mx-auto w-full max-w-xl rounded-[20px] border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-6 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-warning" />
          <h1 className="text-xl font-bold text-foreground">Quiz data not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">Please start the quiz again from the curriculum roadmap.</p>
          <button
            onClick={() => navigate('/app/qbank')}
            className="mt-5 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Back to Curriculum
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-10 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white pt-4 pb-12 px-4 shadow-sm md:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl flex items-center gap-3 md:max-w-[var(--content-default)]">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Curriculum Quiz Instructions</h1>
            <p className="mt-0.5 text-xs text-white/80 truncate">
              {state.title || 'Quiz'} • {state.topic || 'Selected topic'}
            </p>
            {(state.quickRound ?? 1) >= 2 && (
              <span className="mt-1.5 inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Round {state.quickRound} · {state.curriculumContext?.subTopic || state.title}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 -mt-7 space-y-4 relative z-10 md:max-w-[var(--content-default)] md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0 lg:items-start">
        <div className="rounded-[20px] border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-4 md:p-5 shadow-md lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-xl border border-blue-100 dark:border-border bg-blue-50/60 dark:bg-background p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Questions</p>
              <p className="mt-1 text-lg font-extrabold text-[#1E3A8A] dark:text-foreground">{totalQuestions}</p>
            </div>
            <div className="rounded-xl border border-amber-100 dark:border-border bg-amber-50/60 dark:bg-background p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Duration</p>
              <p className="mt-1 text-lg font-extrabold text-amber-700 dark:text-foreground">{duration} min</p>
            </div>
            <div className="rounded-xl border border-indigo-100 dark:border-border bg-indigo-50/60 dark:bg-background p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Mode</p>
              <p className="mt-1 text-lg font-extrabold capitalize text-indigo-700 dark:text-foreground">{mode}</p>
            </div>
            <div className="rounded-xl border border-emerald-100 dark:border-border bg-emerald-50/60 dark:bg-background p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Total Marks</p>
              <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-foreground">{marksInfo.totalMarks}</p>
            </div>
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-5 shadow-sm lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <h2 className="text-base font-bold text-foreground">What you will get in report</h2>
          <ul className="mt-3.5 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              Your selected option and the correct option for each question.
            </li>
            <li className="flex items-start gap-2.5">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              Explanation support with a "View Explanation" toggle on result cards.
            </li>
            <li className="flex items-start gap-2.5">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              Accuracy and timing summary for your attempt.
            </li>
          </ul>
        </div>

        <div className="rounded-[16px] border border-[#E2E8F0] dark:border-border bg-white dark:bg-card p-5 shadow-sm lg:contents">
          <div className="contents lg:block lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:rounded-[16px] lg:border lg:border-[#E2E8F0] lg:dark:border-border lg:bg-white lg:dark:bg-card lg:p-5 lg:shadow-sm">
            <h2 className="text-base font-bold text-foreground">Important notes</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Submit once you finish. Report and analytics open immediately after submission.</li>
              <li>You can retake from report page or curriculum roadmap.</li>
              <li>Back from report returns to your curriculum chapter/topic roadmap.</li>
            </ul>
          </div>

          <div className="contents lg:block lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:sticky lg:top-6 lg:rounded-[16px] lg:border lg:border-[#E2E8F0] lg:dark:border-border lg:bg-white lg:dark:bg-card lg:p-5 lg:shadow-sm">
            <button
              onClick={handleStart}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-5 py-3 text-sm font-bold text-white transition-colors shadow-sm md:w-auto md:px-8 lg:mt-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              <PlayCircle className="h-4 w-4" />
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
