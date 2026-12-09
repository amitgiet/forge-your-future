import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, TrendingUp, Target, Flame, BarChart3,
  BookOpen, FlaskConical, Zap, RefreshCw, ChevronRight, AlertCircle,
} from 'lucide-react';
import api from '@/lib/api';
import BottomNav from '@/components/BottomNav';
import { SubjectContextBar } from '@/components/study/SubjectContextBar';
import { useStudy } from '@/contexts/StudyContext';
import type { StudySubjectFilter } from '@/utils/subjectNormalizer';

interface SubjectAccuracy {
  subject: string;
  correct: number;
  total: number;
  accuracy: number | null;
}

interface WeekDataPoint {
  week: string;
  label: string;
  correct: number;
  attempted: number;
  accuracy: number | null;
}

interface ChapterHeatmapItem {
  chapterId: string;
  subject: string;
  correct: number;
  total: number;
  accuracy: number | null;
}

const SUBJECT_CONFIG: Record<string, { label: string; emoji: string; Icon: React.FC<{ className?: string }> }> = {
  biology: { label: 'Biology', emoji: '🧬', Icon: BookOpen },
  chemistry: { label: 'Chemistry', emoji: '⚗️', Icon: FlaskConical },
  physics: { label: 'Physics', emoji: '⚛️', Icon: Zap },
};

// One colour language for the whole page: red = weak, amber = average, blue = good, green = strong.
const BANDS = [
  { min: 80, label: 'Strong', bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', soft: 'bg-emerald-500/10 border-emerald-500/25', hex: '#10b981' },
  { min: 60, label: 'Good', bar: 'bg-blue-500', text: 'text-blue-600 dark:text-blue-400', soft: 'bg-blue-500/10 border-blue-500/25', hex: '#3b82f6' },
  { min: 40, label: 'Average', bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', soft: 'bg-amber-500/10 border-amber-500/25', hex: '#f59e0b' },
  { min: 0, label: 'Weak', bar: 'bg-red-500', text: 'text-red-600 dark:text-red-400', soft: 'bg-red-500/10 border-red-500/25', hex: '#ef4444' },
] as const;
const NEUTRAL_BAND = { label: 'No data', bar: 'bg-muted', text: 'text-muted-foreground', soft: 'bg-muted border-border', hex: '#94a3b8' };
const bandFor = (acc: number | null) => (acc === null ? NEUTRAL_BAND : BANDS.find((b) => acc >= b.min) ?? BANDS[3]);

const titleCase = (value: string) =>
  String(value || '')
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase());

// Chapters with only a handful of questions would swing wildly (1/2 = 50%); don't rank them as "weak".
const MIN_QUESTIONS_FOR_RANKING = 5;

const fadeUp = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

const AccuracyRing = ({ value }: { value: number }) => {
  const r = 38;
  const c = 2 * Math.PI * r;
  const band = bandFor(value);
  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-muted" />
        <motion.circle
          cx="50" cy="50" r={r} fill="none" strokeWidth="10" strokeLinecap="round"
          stroke={band.hex}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(100, value) / 100) }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold text-foreground leading-none">{value}%</span>
        <span className={`text-[10px] font-bold mt-0.5 ${band.text}`}>{band.label}</span>
      </div>
    </div>
  );
};

export default function Analytics() {
  const navigate = useNavigate();
  const { activeSubject, setActiveSubject } = useStudy();

  const [subjectData, setSubjectData] = useState<{ overall: { correct: number; total: number; accuracy: number | null }; subjects: SubjectAccuracy[] } | null>(null);
  const [trendData, setTrendData] = useState<WeekDataPoint[]>([]);
  const [heatmapData, setHeatmapData] = useState<ChapterHeatmapItem[]>([]);
  const [heatSubject, setHeatSubject] = useState<StudySubjectFilter>(() => activeSubject);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHeatSubject(activeSubject);
  }, [activeSubject]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const subjectParam = heatSubject !== 'all' ? heatSubject : '';
      const [sRes, tRes, hRes] = await Promise.all([
        api.get('/analytics/subject-accuracy'),
        api.get('/analytics/accuracy-trend?weeks=8'),
        api.get(`/analytics/weakness-heatmap${subjectParam ? `?subject=${subjectParam}` : ''}`),
      ]);
      setSubjectData(sRes.data.data);
      setTrendData(tRes.data.data.weeks || []);
      setHeatmapData(hRes.data.data.chapters || []);
    } catch {
      setError("Couldn't load your analytics. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [heatSubject]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const overall = subjectData?.overall;
  const hasData = Boolean(overall?.total);

  const ranked = useMemo(
    () => heatmapData.filter((c) => c.accuracy !== null && c.total >= MIN_QUESTIONS_FOR_RANKING),
    [heatmapData]
  );
  const weakest = ranked.filter((c) => (c.accuracy ?? 100) < 60).slice(0, 8);
  const strongest = [...ranked].sort((a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0)).filter((c) => (c.accuracy ?? 0) >= 80).slice(0, 3);
  const lowSample = heatmapData.length - ranked.length;

  const trendWeeks = trendData.filter((d) => d.accuracy !== null);
  const trendDelta =
    trendWeeks.length >= 2
      ? (trendWeeks[trendWeeks.length - 1].accuracy as number) - (trendWeeks[0].accuracy as number)
      : null;

  const insight = useMemo(() => {
    if (!hasData || !subjectData) return null;
    const subs = subjectData.subjects.filter((s) => s.total >= MIN_QUESTIONS_FOR_RANKING && s.accuracy !== null);
    if (subs.length >= 2) {
      const sorted = [...subs].sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0));
      const weak = sorted[0];
      const gap = (sorted[sorted.length - 1].accuracy ?? 0) - (weak.accuracy ?? 0);
      if (gap >= 8) {
        return `${SUBJECT_CONFIG[weak.subject]?.label ?? weak.subject} is your weakest subject (${weak.accuracy}%). Spend your next sessions there.`;
      }
    }
    if (trendDelta !== null && trendDelta >= 5) return `Your accuracy is up ${trendDelta} points over the last weeks. Keep the streak going.`;
    if (trendDelta !== null && trendDelta <= -5) return `Your accuracy dipped ${Math.abs(trendDelta)} points recently. Revise weak chapters before new ones.`;
    return 'Practise a little every day. Consistency moves accuracy more than long, rare sessions.';
  }, [hasData, subjectData, trendDelta]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3 md:max-w-[var(--content-wide)] md:px-6 lg:px-8">
          <button onClick={() => navigate(-1)} aria-label="Back" className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center hover:bg-muted transition-colors md:hidden">
            <ArrowLeft className="w-4 h-4 text-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              My Analytics
            </h1>
            <p className="text-xs text-muted-foreground">Mock tests + Q-Bank practice</p>
          </div>
          <button
            onClick={fetchAll}
            disabled={loading}
            aria-label="Refresh"
            className="w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-foreground ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4 space-y-4 md:max-w-[var(--content-wide)] md:px-6 lg:px-8 md:pt-6 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:grid-cols-12 lg:gap-5 lg:items-stretch">
        {error && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4 text-sm text-destructive flex items-start gap-2 md:col-span-2 lg:col-span-12">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p>{error}</p>
              <button onClick={fetchAll} className="mt-1.5 font-semibold underline">Retry</button>
            </div>
          </div>
        )}

        {/* ── Overall ── */}
        {loading && !subjectData ? (
          <div className="h-36 rounded-2xl bg-muted animate-pulse md:col-span-1 lg:col-span-5 md:h-full md:min-h-[200px]" />
        ) : hasData && overall ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-2xl p-4 shadow-sm md:col-span-1 lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
            <div className="flex items-center gap-4">
              <AccuracyRing value={overall.accuracy ?? 0} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-muted-foreground">Overall accuracy</p>
                <p className="text-sm text-foreground mt-1 md:text-balance">
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{overall.correct}</span> correct out of{' '}
                  <span className="font-bold">{overall.total}</span> questions
                </p>
                {trendDelta !== null && (
                  <p className={`mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${trendDelta >= 0 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                    <TrendingUp className={`w-3 h-3 ${trendDelta < 0 ? 'rotate-180' : ''}`} />
                    {trendDelta >= 0 ? '+' : ''}{trendDelta} pts vs first week
                  </p>
                )}
              </div>
            </div>
            {insight && (
              <p className="mt-3 pt-3 border-t border-border/60 text-xs text-muted-foreground leading-relaxed lg:text-left">💡 {insight}</p>
            )}
          </motion.div>
        ) : !error ? (
          <div className="bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-2xl p-6 text-center shadow-sm md:col-span-2 lg:col-span-6 lg:col-start-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm font-bold text-foreground">No data yet</p>
            <p className="text-xs text-muted-foreground mt-1">Solve a few Q-Bank sets or a mock test and your analytics will show up here.</p>
            <button onClick={() => navigate('/app/qbank')} className="mt-3 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold">
              Start practising
            </button>
          </div>
        ) : null}

        {/* ── Subjects ── */}
        {(loading || hasData) && (
          <motion.div initial="hidden" animate="show" variants={stagger} className="bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-2xl p-4 shadow-sm md:col-span-1 lg:col-span-7">
            <motion.div variants={fadeUp} className="flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-primary" />
              <h2 className="font-bold text-foreground text-sm">By subject</h2>
            </motion.div>
            {loading && !subjectData ? (
              <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-12 bg-muted rounded-xl animate-pulse" />)}</div>
            ) : (
              <div className="space-y-4">
                {(subjectData?.subjects || []).map((s) => {
                  const cfg = SUBJECT_CONFIG[s.subject];
                  const acc = s.accuracy;
                  const band = bandFor(acc);
                  return (
                    <motion.button
                      key={s.subject}
                      type="button"
                      variants={fadeUp}
                      onClick={() => navigate(`/app/qbank/${s.subject}`)}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between mb-1.5 lg:gap-1.5">
                        <div className="flex items-center gap-2 lg:min-w-0">
                          <span className="text-lg">{cfg?.emoji ?? '📚'}</span>
                          <span className="text-sm font-semibold text-foreground lg:truncate">{cfg?.label ?? s.subject}</span>
                        </div>
                        <div className="flex items-center gap-2 lg:shrink-0 lg:gap-1.5">
                          <span className={`text-sm font-extrabold ${band.text}`}>{acc === null ? '—' : `${acc}%`}</span>
                          <span className="text-[11px] text-muted-foreground">{s.correct}/{s.total}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${band.bar}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${acc ?? 0}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Weekly trend ── */}
        {(loading || hasData) && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-2xl p-4 shadow-sm md:col-span-2 lg:col-span-12 lg:flex lg:flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h2 className="font-bold text-foreground text-sm">Weekly accuracy</h2>
              </div>
              <span className="text-[10px] lg:text-xs text-muted-foreground">last 8 weeks</span>
            </div>
            {loading && !trendData.length ? (
              <div className="h-36 lg:h-52 bg-muted rounded-xl animate-pulse" />
            ) : trendWeeks.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">No practice in the last 8 weeks.</p>
            ) : (
              <div className="flex gap-2 lg:gap-3">
                <div className="flex flex-col justify-between h-32 lg:h-48 text-[9px] lg:text-[11px] text-muted-foreground pt-0.5 pb-0.5">
                  <span>100</span><span>50</span><span>0</span>
                </div>
                <div className="flex-1 relative">
                  <div className="absolute inset-x-0 top-0 h-32 lg:h-48 flex flex-col justify-between pointer-events-none">
                    <div className="border-t border-dashed border-border/70" />
                    <div className="border-t border-dashed border-border/70" />
                    <div className="border-t border-border" />
                  </div>
                  <div className="relative flex items-end gap-1.5 lg:gap-3 h-32 lg:h-48">
                    {trendData.map((d, i) => {
                      const band = bandFor(d.accuracy);
                      return (
                        <div
                          key={d.week + i}
                          title={d.accuracy !== null ? `${d.label}: ${d.accuracy}% (${d.correct}/${d.attempted})` : `${d.label}: No data`}
                          className="flex-1 h-full flex flex-col justify-end items-center group"
                        >
                          {d.accuracy !== null ? (
                            <>
                              <span className="text-[9px] lg:text-xs font-bold text-foreground mb-0.5">{d.accuracy}</span>
                              <motion.div
                                className={`w-full lg:max-w-14 rounded-t-md ${band.bar} lg:transition-opacity lg:group-hover:opacity-80`}
                                initial={{ height: 0 }}
                                animate={{ height: `${Math.max(3, d.accuracy)}%` }}
                                transition={{ duration: 0.6, delay: i * 0.04 }}
                                style={{ maxHeight: '88%' }}
                              />
                            </>
                          ) : (
                            <div className="w-full lg:max-w-14 h-0.5 rounded bg-muted" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-1.5 lg:gap-3 mt-1.5 lg:mt-2">
                    {trendData.map((d, i) => (
                      <span key={d.week + i} className="flex-1 text-center text-[9px] lg:text-xs text-muted-foreground leading-tight">{d.label}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── Chapters ── */}
        {(loading || hasData) && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-2xl p-4 shadow-sm md:col-span-2 lg:col-span-8">
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-red-500" />
              <h2 className="font-bold text-foreground text-sm">Focus chapters</h2>
            </div>
            <p className="text-[11px] text-muted-foreground mb-3">Chapters under 60% with at least {MIN_QUESTIONS_FOR_RANKING} questions solved. Tap one to practise it.</p>

            <SubjectContextBar
              showAll
              showBioSub={false}
              value={heatSubject}
              onChange={(next) => {
                setHeatSubject(next);
                if (next !== 'all') setActiveSubject(next);
              }}
              className="mb-4 [&_[role=group]]:md:flex-wrap [&_[role=group]]:md:overflow-visible"
            />

            {loading && !heatmapData.length ? (
              <div className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-14 bg-muted rounded-xl animate-pulse" />)}</div>
            ) : weakest.length === 0 ? (
              <div className="flex flex-col items-center gap-1.5 py-8 text-center">
                <span className="text-3xl">{ranked.length > 0 ? '🎉' : '📊'}</span>
                <p className="text-sm font-semibold text-foreground">
                  {ranked.length > 0 ? 'No weak chapters here' : 'Not enough data yet'}
                </p>
                <p className="text-xs text-muted-foreground max-w-[240px]">
                  {ranked.length > 0
                    ? 'Every chapter you have practised is at 60% or above.'
                    : `Solve at least ${MIN_QUESTIONS_FOR_RANKING} questions in a chapter to see it ranked.`}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {weakest.map((c, i) => {
                  const cfg = SUBJECT_CONFIG[c.subject];
                  const band = bandFor(c.accuracy);
                  return (
                    <motion.button
                      key={c.chapterId + i}
                      type="button"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => navigate(`/app/qbank/${c.subject}`)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border ${band.soft}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">{cfg?.emoji ?? '📚'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{titleCase(c.chapterId)}</p>
                          <p className="text-[10px] text-muted-foreground">{cfg?.label ?? c.subject} · {c.correct}/{c.total} correct</p>
                        </div>
                        <span className={`text-sm font-extrabold ${band.text}`}>{c.accuracy}%</span>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      </div>
                      <div className="h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden mt-2">
                        <div className={`h-full rounded-full ${band.bar}`} style={{ width: `${c.accuracy ?? 0}%` }} />
                      </div>
                    </motion.button>
                  );
                })}
                {lowSample > 0 && (
                  <p className="text-center text-[11px] text-muted-foreground pt-1">
                    {lowSample} more chapter{lowSample === 1 ? '' : 's'} need {MIN_QUESTIONS_FOR_RANKING}+ questions before they can be ranked.
                  </p>
                )}
              </div>
            )}

            {strongest.length > 0 && (
              <div className="mt-4 pt-3 border-t border-border/60">
                <p className="text-[11px] font-semibold text-muted-foreground mb-2">Your strongest</p>
                <div className="flex flex-wrap gap-1.5">
                  {strongest.map((c, i) => (
                    <span key={c.chapterId + i} className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                      {titleCase(c.chapterId)} · {c.accuracy}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── Legend ── */}
        {hasData && (
          <div className="flex items-center justify-center gap-3 text-[10px] text-muted-foreground pb-2 md:col-span-2 lg:col-span-4 lg:self-start lg:flex-col lg:items-stretch lg:justify-start lg:gap-2.5 lg:text-xs lg:bg-white lg:dark:bg-card lg:border lg:border-[#E2E8F0] lg:dark:border-border lg:rounded-2xl lg:p-4 lg:pb-4 lg:shadow-sm">
            <p className="hidden lg:block font-bold text-foreground text-sm">Accuracy bands</p>
            {[...BANDS].reverse().map((b) => (
              <span key={b.label} className="inline-flex items-center gap-1 lg:gap-2">
                <span className={`w-2 h-2 rounded-full ${b.bar} lg:w-2.5 lg:h-2.5 lg:shrink-0`} />{b.label} {b.min === 0 ? '<40' : b.min === 80 ? '80+' : `${b.min}-${b.min + 19}`}
              </span>
            ))}
            <p className="hidden lg:block text-[11px] text-muted-foreground leading-relaxed pt-2 border-t border-border/60">
              Chapters with {MIN_QUESTIONS_FOR_RANKING}+ questions attempted are ranked so small samples don&apos;t skew focus areas.
            </p>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
