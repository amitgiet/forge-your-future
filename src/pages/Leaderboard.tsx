import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, Medal, Flame, Zap, Crown, Target, TrendingUp, Loader2 } from 'lucide-react';
import apiService from '@/lib/apiService';
import BottomNav from '@/components/BottomNav';

interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  score: number;
  totalXP: number;
  streak: number;
  completedToday: boolean;
}

const Leaderboard = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [tab, setTab] = useState<'daily' | 'weekly' | 'allTime'>('daily');
  const [loading, setLoading] = useState(true);
  const [userCompletedToday, setUserCompletedToday] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
  }, [tab]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      let response;

      if (tab === 'daily') {
        response = await apiService.leaderboard.getDailyLeaderboard(10);
      } else if (tab === 'weekly') {
        response = await apiService.leaderboard.getWeeklyLeaderboard(10);
      } else {
        response = await apiService.leaderboard.getLeaderboard(10);
      }

      if (response.data?.success) {
        const data = response.data.data || [];
        // Map API data to UI format
        const mapped = data.map((entry: any) => ({
          rank: entry.rank,
          name: entry.name,
          avatar: entry.avatar || entry.name.charAt(0).toUpperCase(),
          score: entry.score || 0,
          totalXP: entry.totalXP || 0,
          streak: entry.streak || 0,
          completedToday: entry.completedToday || false
        }));
        setLeaderboard(mapped);

        // Get user's completion status from API response
        // Assumes API returns user data or current user flag
        const userEntry = response.data.currentUserEntry || response.data.userRank;
        if (userEntry?.completedToday) {
          setUserCompletedToday(true);
        }
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setLeaderboard([]);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Medal className="w-5 h-5 text-amber-600" />;
      default: return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 border-yellow-300 dark:border-yellow-700';
      case 2: return 'bg-gradient-to-r from-gray-100 to-slate-100 dark:from-gray-800/50 dark:to-slate-800/50 border-gray-300 dark:border-gray-600';
      case 3: return 'bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 border-amber-300 dark:border-amber-700';
      default: return 'bg-card border-border';
    }
  };

  // User completion status from API response
  const currentUserRank = userCompletedToday ? 1 : 0;
  const hasRankList = currentUserRank > 0 || leaderboard.length > 3;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white pt-4 pb-12 px-4 md:px-6 lg:px-8 shadow-sm">
        <div className="max-w-md md:max-w-[var(--content-wide)] mx-auto flex items-center gap-3">
          <motion.button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:hidden"
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2 tracking-tight">
              <Trophy className="w-5 h-5 text-amber-300" />
              Leaderboard
            </h1>
            <p className="text-xs text-white/80">Daily DPP Rankings</p>
          </div>
        </div>
      </div>

      <div className="px-4 max-w-md mx-auto -mt-7 relative z-10 space-y-4 md:max-w-[var(--content-wide)] md:px-6 lg:px-8 lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0 lg:items-start">
        <div
          className={`bg-white dark:bg-card rounded-[20px] border border-[#E2E8F0] dark:border-border p-4 shadow-md ${
            hasRankList
              ? 'lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:sticky lg:top-4 lg:self-start'
              : 'md:max-w-2xl md:w-full md:mx-auto lg:max-w-none lg:col-span-8 lg:col-start-3 lg:row-start-1'
          }`}
        >
          {/* Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#E2E8F0] dark:bg-muted p-1 mb-6">
            {(['daily', 'weekly', 'allTime'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`py-2 px-3 lg:px-2 lg:whitespace-nowrap rounded-lg text-xs font-bold transition-all ${
                  tab === t
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-slate-600 dark:text-muted-foreground hover:text-foreground'
                }`}
              >
                {t === 'daily' ? 'Today' : t === 'weekly' ? 'This Week' : 'All Time'}
              </button>
            ))}
          </div>

          {/* Top 3 Podium */}
          {leaderboard.length === 0 ? (
            <div className="py-8 text-center md:bg-card md:border md:border-border md:rounded-[20px] md:shadow-sm md:max-w-2xl md:mx-auto md:py-12 md:px-6">
              <Trophy className="w-10 h-10 mx-auto text-amber-500 mb-2" />
              <p className="text-sm font-bold text-foreground">No one on the board yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                {tab === 'daily' ? "Take today's DPP and be the first name here." : 'Solve a DPP to get ranked.'}
              </p>
            </div>
          ) : (
          <div className="flex items-end justify-center gap-2">
            {/* 2nd Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1 text-center"
            >
              <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center text-white font-bold text-xl mb-2 border-4 border-white dark:border-gray-800 shadow-md">
                {leaderboard[1]?.avatar || '2'}
              </div>
              <p className="font-bold text-foreground text-xs truncate">{leaderboard[1]?.name || '—'}</p>
              <p className="text-[11px] text-muted-foreground">{(leaderboard[1]?.totalXP ?? 0).toLocaleString()} XP</p>
              <div className="h-16 bg-gradient-to-t from-slate-200 to-slate-100 dark:from-gray-700 dark:to-gray-600 rounded-t-xl mt-2 flex items-center justify-center">
                <span className="text-2xl font-black text-slate-500 dark:text-gray-300">2</span>
              </div>
            </motion.div>

            {/* 1st Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 text-center"
            >
              <div className="relative">
                <Crown className="w-6 h-6 text-amber-500 absolute -top-3 left-1/2 -translate-x-1/2" />
                <div className="w-[4.5rem] h-[4.5rem] mx-auto rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-2xl mb-2 border-4 border-white dark:border-gray-800 shadow-lg">
                  {leaderboard[0]?.avatar || '1'}
                </div>
              </div>
              <p className="font-bold text-foreground text-sm truncate">{leaderboard[0]?.name || '—'}</p>
              <p className="text-[11px] text-muted-foreground">{(leaderboard[0]?.totalXP ?? 0).toLocaleString()} XP</p>
              <div className="h-24 bg-gradient-to-t from-amber-300 to-amber-200 dark:from-yellow-700 dark:to-yellow-600 rounded-t-xl mt-2 flex items-center justify-center">
                <span className="text-3xl font-black text-amber-700 dark:text-yellow-300">1</span>
              </div>
            </motion.div>

            {/* 3rd Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1 text-center"
            >
              <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-xl mb-2 border-4 border-white dark:border-gray-800 shadow-md">
                {leaderboard[2]?.avatar || '3'}
              </div>
              <p className="font-bold text-foreground text-xs truncate">{leaderboard[2]?.name || '—'}</p>
              <p className="text-[11px] text-muted-foreground">{(leaderboard[2]?.totalXP ?? 0).toLocaleString()} XP</p>
              <div className="h-12 bg-gradient-to-t from-orange-200 to-amber-100 dark:from-amber-700 dark:to-amber-600 rounded-t-xl mt-2 flex items-center justify-center">
                <span className="text-xl font-black text-amber-700 dark:text-amber-300">3</span>
              </div>
            </motion.div>
          </div>
          )}
        </div>

        <div
          className={`space-y-4 ${
            hasRankList
              ? 'lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2'
              : 'lg:hidden'
          }`}
        >
        {/* Your Position Card */}
        {currentUserRank > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="nf-card-achievement mb-4 lg:mb-0"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-white font-bold">
                Y
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">Your Position</p>
                <p className="text-xs text-muted-foreground">Keep going! You're doing great</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black nf-gradient-text">#{currentUserRank || '—'}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Full List */}
        <div className="space-y-2">
          {leaderboard.slice(3).map((entry, index) => (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 ${getRankStyle(entry.rank)}`}
            >
              <div className="w-8 flex items-center justify-center">
                {getRankIcon(entry.rank)}
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center font-bold text-foreground border-2 border-border">
                {entry.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground truncate">
                  {entry.name}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-warning-foreground" />
                    {entry.totalXP.toLocaleString()} XP
                  </span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3 h-3 text-primary" />
                    {entry.streak} days
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-black text-foreground">{entry.score}%</p>
                {entry.completedToday && (
                  <span className="text-xs text-success font-medium">✓ Done</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
        </div>

        {/* CTA */}
        {!userCompletedToday && (
          <motion.button
            onClick={() => navigate('/app/daily-challenge')}
            className={`w-full py-3.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors md:max-w-md md:mx-auto ${
              hasRankList
                ? 'lg:max-w-none lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start'
                : 'lg:col-span-8 lg:col-start-3 lg:row-start-2 lg:self-start'
            }`}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
          >
            <Target className="w-4 h-4" />
            Take Today's DPP
          </motion.button>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default Leaderboard;
