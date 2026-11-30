import {
  FileText,
  BookMarked,
  BookOpen,
  Brain,
  Flame,
  Target,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import apiService from '@/lib/apiService';
import BottomNav from '@/components/BottomNav';
import ActiveChallenges from '@/components/ActiveChallenges';
import RevisionWidget from '@/components/RevisionWidget';
import ThemeToggle from '@/components/ThemeToggle';
import DailyChallengeCard from '@/components/DailyChallengeCard';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loadDueQuestions } from '@/store/slices/neuronzSlice';
import DashboardSkeleton from '@/components/DashboardSkeleton';
import { useAuth } from '@/contexts/AuthContext';
import { useStudy } from '@/contexts/StudyContext';
import { SUBJECT_META } from '@/utils/subjectNormalizer';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

interface TopicSummary {
  topicId: string;
  topic: string;
  subject: string;
  totalTracked: number;
  dueNow: number;
  byLevel: {
    L1: number;
    L2: number;
    L3: number;
    L4: number;
    L5: number;
    L6: number;
    L7: number;
  };
  masteryPercent: number;
  lastActivityAt: string | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { activeSubject } = useStudy();
  const { dueQuestions } = useAppSelector((state) => state.neuronz);
  const [topicSummary, setTopicSummary] = useState<TopicSummary[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [userStats, setUserStats] = useState<{ totalQuestionsAttempted: number; overallAccuracy: number }>({
    totalQuestionsAttempted: 0,
    overallAccuracy: 0,
  });
  // Questions reachable in the Q-Bank (backend qbankStats); null until loaded — never show a made-up total.
  const [totalBankQuestions, setTotalBankQuestions] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const dueCount =
    dueQuestions?.total !== undefined
      ? dueQuestions.total
      : topicSummary.reduce((sum, topic) => sum + topic.dueNow, 0);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      const [profileRes, rankRes, topicRes] = await Promise.allSettled([
        apiService.auth.getProfile(),
        apiService.leaderboard.getUserRank(),
        apiService.neuronz.getTopicSummary(),
      ]);

      if (!active) return;

      const profileData =
        profileRes.status === 'fulfilled' && profileRes.value.data?.success
          ? profileRes.value.data.data
          : null;
      const rankData =
        rankRes.status === 'fulfilled' && rankRes.value.data?.success
          ? rankRes.value.data.data
          : null;

      setStreak(Number(profileData?.gamification?.currentStreak || rankData?.streak || 0));
      setUserStats({
        totalQuestionsAttempted: Number(profileData?.analytics?.totalQuestionsAttempted || 0),
        overallAccuracy: Number(profileData?.analytics?.overallAccuracy || 0),
      });
      if (Number(profileData?.qbankStats?.totalQuestions) > 0) {
        setTotalBankQuestions(Number(profileData.qbankStats.totalQuestions));
      }

      if (topicRes.status === 'fulfilled' && topicRes.value.data?.success && topicRes.value.data?.data?.topics) {
        setTopicSummary(topicRes.value.data.data.topics);
      }

      setLoading(false);
    };

    loadDashboard();
    dispatch(loadDueQuestions());

    return () => {
      active = false;
    };
  }, [dispatch]);

  const activeSubjectMeta = SUBJECT_META[activeSubject];
  const userInitial = (user?.name?.trim()?.charAt(0) || 'A').toUpperCase();
  const practicedPercent =
    totalBankQuestions && userStats.totalQuestionsAttempted > 0
      ? Math.min(100, Math.round((userStats.totalQuestionsAttempted / totalBankQuestions) * 100))
      : 0;
  const bankLabel =
    totalBankQuestions === null
      ? null
      : totalBankQuestions >= 1000
        ? `${Math.round(totalBankQuestions / 1000)}K`
        : String(totalBankQuestions);
  const firstName = user?.name?.trim()?.split(/\s+/)[0] || '';
  const focusTopics = topicSummary
    .filter((t) => t.totalTracked >= 5)
    .sort((a, b) => a.masteryPercent - b.masteryPercent)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-28 relative overflow-hidden">
      {/* Overlapping Royal Blue Hero Header */}
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white pt-4 pb-16 px-4 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="nf-heading text-2xl text-white tracking-tighter">NEETFORGE</h1>
            <p className="text-xs text-blue-100 mt-0.5">
              {firstName ? `Hi ${firstName}` : 'Welcome back'}
              {streak > 0 ? ` · ${streak}-day streak 🔥` : ' · ready for a quick warm-up?'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-white/15 backdrop-blur-sm border border-white/25 p-0.5 [&_button]:w-8 [&_button]:h-8 [&_button]:text-white [&_button]:hover:bg-white/15">
              <ThemeToggle />
            </div>
            <motion.button
              type="button"
              onClick={() => navigate('/app/profile')}
              className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white hover:bg-white/25 transition-colors"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Open profile"
            >
              <span className="inline-flex items-center gap-1 text-xs font-bold">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                {streak}d
              </span>
              <span className="w-7 h-7 rounded-full bg-white text-[#1E3A8A] flex items-center justify-center font-extrabold text-xs shadow-sm">
                {userInitial}
              </span>
            </motion.button>
          </div>
        </div>
      </div>

      <div className="px-4 max-w-md mx-auto relative z-10 -mt-11">
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-4">
            {/* Block 1: Overall Progress Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-card rounded-[20px] border border-[#E2E8F0] dark:border-border p-4 shadow-md"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-foreground">Overall Progress</span>
              </div>
              <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-border text-center">
                <button
                  type="button"
                  onClick={() => navigate('/app/revision')}
                  className="px-1 flex flex-col items-center justify-center hover:opacity-80 transition-opacity"
                >
                  <div className="text-lg font-extrabold text-foreground inline-flex items-center justify-center gap-1">
                    <Brain className="w-4 h-4 text-[#2563EB]" />
                    <span>{dueCount}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">Due Today</div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/app/learn')}
                  className="px-1 flex flex-col items-center justify-center hover:opacity-80 transition-opacity"
                >
                  <div className="text-lg font-extrabold text-foreground inline-flex items-baseline justify-center gap-1">
                    <Target className="w-4 h-4 text-sky-400 self-center" />
                    <span>{userStats.totalQuestionsAttempted}</span>
                    {bankLabel && <span className="text-xs font-semibold text-muted-foreground">/ {bankLabel}</span>}
                  </div>
                  <div className="text-[11px] text-muted-foreground">Practiced</div>
                  <div className="w-4/5 mx-auto h-1 rounded-full bg-slate-100 dark:bg-muted overflow-hidden mt-1.5">
                    <div
                      className="h-full rounded-full bg-sky-400 transition-all duration-500"
                      style={{ width: `${practicedPercent}%` }}
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/app/analytics')}
                  className="px-1 flex flex-col items-center justify-center hover:opacity-80 transition-opacity"
                >
                  <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center gap-1">
                    <Zap className="w-4 h-4 text-emerald-500" />
                    <span>{userStats.overallAccuracy}%</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">Accuracy</div>
                </button>
              </div>
            </motion.div>

            {focusTopics.length > 0 && (
              <div className="bg-white dark:bg-card rounded-[16px] border border-[#E2E8F0] dark:border-border p-3.5 shadow-sm">
                <div className="text-xs font-bold text-foreground mb-2">Focus today</div>
                <div className="flex flex-wrap gap-2">
                  {focusTopics.map((t) => (
                    <button
                      key={t.topicId}
                      type="button"
                      onClick={() => navigate(t.dueNow > 0 ? '/app/revision' : `/app/qbank/${t.subject}`)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50"
                    >
                      {t.topic} · {Math.round(t.masteryPercent)}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Daily DPP */}
            <div>
              <DailyChallengeCard />
            </div>

            {/* Block 4: Focused Quick Actions */}
            <motion.div initial="hidden" animate="show" variants={stagger}>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground mb-2.5">
                Quick Actions
              </div>
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  variants={fadeUp}
                  onClick={() => navigate('/app/formula-cards')}
                  className="bg-white dark:bg-card p-3.5 rounded-[16px] border border-[#E2E8F0] dark:border-border shadow-sm text-left hover:border-[#2563EB]/60 transition-colors"
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
                      <BookMarked className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/50">
                      PCM
                    </span>
                  </div>
                  <div className="text-xs font-bold text-foreground mt-2.5">Formulas</div>
                  <div className="text-[11px] text-muted-foreground">Quick Revision Cards</div>
                </motion.button>

                <motion.button
                  type="button"
                  variants={fadeUp}
                  onClick={() => navigate('/app/qbank')}
                  className="bg-white dark:bg-card p-3.5 rounded-[16px] border border-[#E2E8F0] dark:border-border shadow-sm text-left hover:border-[#2563EB]/60 transition-colors"
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-[#4F46E5] dark:text-indigo-400 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/50">
                      {bankLabel ? `${bankLabel} Qs` : 'Q-Bank'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-foreground mt-2.5">Q-Bank</div>
                  <div className="text-[11px] text-muted-foreground">Chapterwise Practice</div>
                </motion.button>

                <motion.button
                  type="button"
                  variants={fadeUp}
                  onClick={() => navigate('/app/tests')}
                  className="bg-white dark:bg-card p-3.5 rounded-[16px] border border-[#E2E8F0] dark:border-border shadow-sm text-left hover:border-[#2563EB]/60 transition-colors"
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-[#D97706] dark:text-amber-400 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-muted text-slate-600 dark:text-muted-foreground">
                      Mocks
                    </span>
                  </div>
                  <div className="text-xs font-bold text-foreground mt-2.5">Mock Tests</div>
                  <div className="text-[11px] text-muted-foreground">Full-length practice</div>
                </motion.button>

                <motion.button
                  type="button"
                  variants={fadeUp}
                  onClick={() => navigate('/app/revision')}
                  className="bg-white dark:bg-card p-3.5 rounded-[16px] border border-[#E2E8F0] dark:border-border shadow-sm text-left hover:border-[#2563EB]/60 transition-colors"
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-[#059669] dark:text-emerald-400 flex items-center justify-center">
                      <Brain className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#059669] dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                      {dueCount} due
                    </span>
                  </div>
                  <div className="text-xs font-bold text-foreground mt-2.5">NeuronZ Revision</div>
                  <div className="text-[11px] text-muted-foreground">Spaced Repetition</div>
                </motion.button>
              </div>
            </motion.div>

            {/* Block 5: Explore All Chapters Banner */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              onClick={() => navigate('/app/learn')}
              className="w-full bg-white dark:bg-card rounded-[16px] border border-[#E2E8F0] dark:border-border p-4 shadow-sm flex items-center justify-between gap-3 text-left hover:border-[#2563EB]/50 transition-colors"
              whileTap={{ scale: 0.99 }}
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground">
                  Explore All Chapters ({activeSubjectMeta.label})
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
                  Notes &amp; Toppers, Formulas, Flashcards, PYQs &amp; Q-Bank
                </div>
              </div>
              <span className="shrink-0 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold">
                Open
              </span>
            </motion.button>

            <ActiveChallenges />
            <RevisionWidget />
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default Dashboard;

