import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import apiService from '@/lib/apiService';

const DailyChallengeCard = () => {
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState<any>(null);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [userScore, setUserScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodaysChallenge();
  }, []);

  const fetchTodaysChallenge = async () => {
    try {
      setLoading(true);
      const response = await apiService.dailyChallenge.getTodaysChallenge();
      if (response.data?.success) {
        const challengeData = response.data.data;
        setChallenge(challengeData);

        if (challengeData.completed) {
          setHasCompleted(true);
          setUserScore(challengeData.userScore);
        }
      }
    } catch (err: any) {
      console.error('Error fetching daily challenge:', err);
      setChallenge({
        id: 'fallback',
        topic: 'Cell Division - Mitosis',
        subject: 'Biology',
        difficulty: 'Medium',
        xpReward: 150,
        timeLimit: 10,
        icon: '🧬',
        completed: false
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-teal-700 to-teal-900 text-white rounded-2xl p-4 shadow-sm flex items-center justify-center py-8 lg:h-full"
      >
        <Loader2 className="w-6 h-6 text-white animate-spin" />
      </motion.div>
    );
  }

  if (!challenge) {
    return null;
  }

  const subjectLabel = String(challenge.subject || 'Biology').trim();
  const formattedSubject = subjectLabel.charAt(0).toUpperCase() + subjectLabel.slice(1).toLowerCase();
  const difficultyLabel = String(challenge.difficulty || 'Medium').trim();
  const formattedDifficulty = difficultyLabel.charAt(0).toUpperCase() + difficultyLabel.slice(1).toLowerCase();
  const subjectPillClass =
    formattedSubject === 'Physics'
      ? 'bg-blue-500/20 text-blue-200 border-blue-400/30'
      : formattedSubject === 'Chemistry'
        ? 'bg-amber-500/20 text-amber-200 border-amber-400/30'
        : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white rounded-[20px] p-4 shadow-md border border-slate-800 lg:h-full lg:flex lg:flex-col"
    >
      <div className="flex items-center justify-between gap-2 lg:flex-wrap">
        <div className="flex items-center gap-2">
          <span className="bg-white/15 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
            DAILY DPP
          </span>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${subjectPillClass}`}>
            {formattedSubject}
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/app/leaderboard')}
          className="text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
        >
          Leaderboard →
        </button>
      </div>

      <div className="text-base font-bold mt-2.5">
        {challenge.topic}
      </div>
      <p className="text-xs text-slate-300 mt-1 lg:mb-3">
        {formattedDifficulty} • {challenge.timeLimit || 10}m • +{challenge.xpReward || 150} XP
      </p>

      <button
        type="button"
        onClick={() => navigate('/app/daily-challenge')}
        className="mt-3 lg:mt-auto w-full py-2.5 px-3 rounded-xl bg-white text-[#0F172A] font-bold text-xs hover:bg-slate-100 transition"
      >
        {hasCompleted ? `Completed (${userScore}%) — View Details →` : 'Solve Daily DPP →'}
      </button>
    </motion.div>
  );
};

export default DailyChallengeCard;
