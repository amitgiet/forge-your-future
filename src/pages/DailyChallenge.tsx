import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, BookOpen, Play, CheckCircle, XCircle, Trophy, Zap, Target, Loader2, Flame } from 'lucide-react';
import apiService from '@/lib/apiService';
import { MathMarkdown } from '@/components/MathMarkdown';

type Phase = 'intro' | 'reading' | 'quiz' | 'results' | 'already-completed';

interface LeaderboardPeekEntry {
  rank: number;
  name: string;
  score: number;
  totalXP: number;
}

interface UserRankSummary {
  streak: number;
  totalXP: number;
}

const DailyChallenge = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('intro');
  const [challenge, setChallenge] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [quizStarted, setQuizStarted] = useState(false);
  const [leaderboardPeek, setLeaderboardPeek] = useState<LeaderboardPeekEntry[]>([]);
  const [userRankStats, setUserRankStats] = useState<UserRankSummary | null>(null);

  // Fetch challenge on mount
  useEffect(() => {
    fetchChallenge();
  }, []);

  useEffect(() => {
    let active = true;
    const loadSidebarPeek = async () => {
      const [lbRes, rankRes] = await Promise.allSettled([
        apiService.leaderboard.getDailyLeaderboard(3),
        apiService.leaderboard.getUserRank(),
      ]);
      if (!active) return;

      if (lbRes.status === 'fulfilled' && lbRes.value.data?.success && Array.isArray(lbRes.value.data.data)) {
        const mapped: LeaderboardPeekEntry[] = lbRes.value.data.data
          .slice(0, 3)
          .map((item: { rank?: number; name?: string; score?: number; totalXP?: number }, idx: number) => ({
            rank: Number(item.rank ?? idx + 1),
            name: String(item.name || 'Student'),
            score: Number(item.score || 0),
            totalXP: Number(item.totalXP || 0),
          }));
        setLeaderboardPeek(mapped);
      } else {
        try {
          const cached = JSON.parse(localStorage.getItem('leaderboard') || '[]') as Array<{
            name?: string;
            score?: number;
            totalXP?: number;
          }>;
          if (Array.isArray(cached) && cached.length > 0) {
            setLeaderboardPeek(
              cached.slice(0, 3).map((item, idx) => ({
                rank: idx + 1,
                name: String(item.name || 'Student'),
                score: Number(item.score || 0),
                totalXP: Number(item.totalXP || 0),
              })),
            );
          }
        } catch {
          // ignore localStorage parse errors
        }
      }

      if (rankRes.status === 'fulfilled' && rankRes.value.data?.success && rankRes.value.data.data) {
        const rankData = rankRes.value.data.data as { streak?: number; totalXP?: number };
        setUserRankStats({
          streak: Number(rankData.streak || 0),
          totalXP: Number(rankData.totalXP || 0),
        });
      }
    };
    loadSidebarPeek();
    return () => {
      active = false;
    };
  }, []);

  const fetchChallenge = async () => {
    try {
      setLoading(true);
      const response = await apiService.dailyChallenge.getTodaysChallenge();
      if (response.data?.success) {
        const challengeData = response.data.data;
        setChallenge(challengeData);

        // Check if user already completed
        if (challengeData.completed) {
          setPhase('already-completed');
          setLoading(false);
          return;
        }

        setTimeLeft(challengeData.timeLimit * 60);
      }
    } catch (error) {
      console.error('Error fetching challenge:', error);
    } finally {
      setLoading(false);
    }
  };

  // Timer for quiz
  useEffect(() => {
    if (phase === 'quiz' && quizStarted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setPhase('results');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [phase, quizStarted, timeLeft]);

  const handleStartReading = () => {
    setPhase('reading');
  };

  const handleStartQuiz = () => {
    setPhase('quiz');
    setQuizStarted(true);
  };

  const handleSelectAnswer = (index: number) => {
    if (showFeedback) return;
    setSelectedAnswer(index);
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null) return;

    setShowFeedback(true);
    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);

    setTimeout(async () => {
      if (currentQuestion < challenge.questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
      } else {
        // Submit all answers to API
        try {
          const response = await apiService.dailyChallenge.submitChallenge({
            answers: newAnswers,
            challengeId: challenge.id
          });
          if (response.data?.success) {
            console.log('Challenge submitted successfully');
          }
        } catch (error) {
          console.error('Error submitting challenge:', error);
        }

        setPhase('results');
      }
    }, 1500);
  };

  const getCorrectAnswerIndex = (question: any) => {
    if (typeof question?.correctAnswer === 'number') return question.correctAnswer;
    if (typeof question?.correct === 'number') return question.correct;
    return -1;
  };

  const calculateScore = (userAnswers: number[]) => {
    if (!challenge?.questions || challenge.questions.length === 0) return 0;
    let correct = 0;
    challenge.questions.forEach((q, i) => {
      if (userAnswers[i] === getCorrectAnswerIndex(q)) correct++;
    });
    return Math.round((correct / challenge.questions.length) * 100);
  };

  const updateLeaderboard = (score: number) => {
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    const userName = 'Demo User'; // Would come from auth
    const existing = leaderboard.findIndex((e: any) => e.name === userName);

    const entry = {
      name: userName,
      score,
      totalXP: (leaderboard[existing]?.totalXP || 0) + (score >= 60 ? challenge.xpReward : Math.round(challenge.xpReward * 0.5)),
      streak: (leaderboard[existing]?.streak || 0) + 1,
      avatar: 'A',
      completedToday: true
    };

    if (existing >= 0) {
      leaderboard[existing] = entry;
    } else {
      leaderboard.push(entry);
    }

    localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const score = challenge ? calculateScore(answers) : 0;
  const correctCount = challenge
    ? answers.filter((a, i) => a === getCorrectAnswerIndex(challenge?.questions?.[i])).length
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="nf-card max-w-md text-center md:max-w-lg md:p-8">
          <Target className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-xl font-bold text-foreground mb-2">Today&apos;s DPP is unavailable</h2>
          <p className="text-sm text-muted-foreground mb-5">Please check back shortly or return to the dashboard.</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button onClick={fetchChallenge} className="nf-btn-primary md:w-auto md:px-6">
              Retry
            </button>
            <button onClick={() => navigate('/app/dashboard')} className="nf-btn-outline md:w-auto md:px-6">
              Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'already-completed') {
    return (
      <div className="min-h-screen bg-background md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="nf-safe-area p-4 max-w-md mx-auto md:max-w-[var(--content-default)] md:px-6 md:py-8 lg:px-8">
          <motion.button
            onClick={() => navigate(-1)}
            className="nf-btn-icon mb-6 md:hidden"
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mt-12 md:mt-0 lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-4 lg:items-start lg:text-left"
          >
            <div className="contents lg:block lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:text-center">
            <div className="w-20 h-20 rounded-full bg-success/20 border-2 border-success flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>

            <h2 className="text-2xl font-bold text-foreground mb-2">Already Completed!</h2>
            <p className="text-muted-foreground mb-6">
              You've already completed today's DPP. Here are your details:
            </p>

            <div className="nf-card bg-success/10 border-success/30 mb-6 lg:mb-0">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Your Score</p>
                <p className="text-4xl font-black text-success">{challenge?.userScore || 0}/100</p>
                <p className="text-sm text-muted-foreground mt-2">
                  +{challenge?.userXpEarned || 0} XP
                </p>
              </div>
            </div>
            </div>

            <div className="contents lg:block lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 lg:space-y-4">
            {/* Topic Content */}
            <div className="nf-card mb-6 text-left lg:mb-0">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{challenge.icon}</span>
                <h2 className="text-xl font-bold text-foreground">{challenge.topic}</h2>
              </div>
              <div className="prose prose-sm max-w-none text-foreground md:overflow-x-auto md:min-w-0">
                {(challenge.content || '').split('\n').map((line, i) => {
                  // Decode HTML entities
                  let decodedLine = line
                    .replace(/&quot;/g, '"')
                    .replace(/&amp;/g, '&')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&#39;/g, "'")
                    .replace(/&apos;/g, "'");

                  // Convert LaTeX to readable format
                  let formattedLine = decodedLine
                    .replace(/\$([^$]+)\$/g, (_, math) => {
                      return math
                        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)')
                        .replace(/\\pi/g, 'π')
                        .replace(/\\theta/g, 'θ')
                        .replace(/\\sin/g, 'sin')
                        .replace(/\\cos/g, 'cos')
                        .replace(/\\tan/g, 'tan')
                        .replace(/\\cot/g, 'cot')
                        .replace(/\\sec/g, 'sec')
                        .replace(/\\csc/g, 'csc')
                        .replace(/\^\{-1\}/g, '⁻¹')
                        .replace(/\\le/g, '≤')
                        .replace(/\\ge/g, '≥')
                        .replace(/\\ne/g, '≠')
                        .replace(/\\{/g, '')
                        .replace(/\\}/g, '')
                        .replace(/[{}]/g, '');
                    })
                    .replace(/\\\{/g, '{')
                    .replace(/\\\}/g, '}')
                    .replace(/\\0\\/g, '{0}')
                    .replace(/\\\(/g, '(')
                    .replace(/\\\)/g, ')');

                  if (formattedLine.startsWith('## ')) {
                    return <h2 key={i} className="text-lg font-bold mt-4 mb-2 text-foreground">{formattedLine.replace('## ', '')}</h2>;
                  }
                  if (formattedLine.startsWith('### ')) {
                    return <h3 key={i} className="text-base font-bold mt-3 mb-2 text-foreground">{formattedLine.replace('### ', '')}</h3>;
                  }
                  if (formattedLine.startsWith('**') && formattedLine.endsWith('**')) {
                    return <p key={i} className="font-bold text-primary mt-3">{formattedLine.replace(/\*\*/g, '')}</p>;
                  }
                  if (formattedLine.startsWith('- ')) {
                    return <li key={i} className="ml-4 text-muted-foreground">{formattedLine.replace('- ', '')}</li>;
                  }
                  if (formattedLine.trim()) {
                    // Handle inline bold **text**
                    const parts = formattedLine.split(/\*\*([^*]+)\*\*/g);
                    return (
                      <p key={i} className="text-muted-foreground my-1">
                        {parts.map((part, idx) =>
                          idx % 2 === 1 ? <strong key={idx} className="font-bold text-foreground">{part}</strong> : part
                        )}
                      </p>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            {/* Answer Review */}
            <div className="nf-card mb-6 text-left lg:mb-0">
              <h3 className="text-lg font-bold mb-4 text-foreground">Your Answers & Correct Answers</h3>
              {challenge.questions && challenge.userAnswers && challenge.questions.map((q, i) => (
                <div key={i} className="mb-3 p-3 rounded-lg border border-border bg-muted/20">
                  <div className="font-bold text-foreground mb-2 md:break-words">Q{i + 1}: {q.question}</div>
                  <div className="flex flex-col gap-1">
                    {q.options && q.options.map((opt: string, idx: number) => {
                      const isCorrect = idx === q.correctAnswer;
                      const isUserSelected = idx === challenge.userAnswers[i];

                      return (
                        <div
                          key={idx}
                          className={`px-3 py-2 rounded text-sm transition-all ${isCorrect
                            ? 'bg-success/20 text-success font-bold border border-success/50'
                            : isUserSelected
                              ? 'bg-primary/10 text-primary border border-primary/50'
                              : 'text-muted-foreground'
                            }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="md:min-w-0 md:break-words">{String.fromCharCode(65 + idx)}. {opt}</span>
                            <div className="flex gap-1 text-xs shrink-0">
                              {isCorrect && <span className="font-bold">✓ Correct</span>}
                              {isUserSelected && !isCorrect && <span className="text-primary">← Your Answer</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && (
                    <div className="mt-2 p-2 rounded bg-muted/30 border-l-2 border-primary">
                      <p className="text-xs text-muted-foreground md:break-words"><span className="font-bold">Explanation:</span> {q.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            </div>

            <motion.button
              onClick={() => navigate('/app/dashboard')}
              className="nf-btn-primary w-full md:w-auto md:px-8 md:mx-auto lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:justify-self-center md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Back to Dashboard
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-10 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white pt-4 pb-12 px-4 md:px-0 shadow-sm">
        <div className="max-w-md mx-auto flex items-center gap-3 md:max-w-[var(--content-default)] md:px-6 lg:px-8">
          <motion.button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:hidden"
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-extrabold text-white tracking-tight">Daily DPP</h1>
            <p className="text-xs text-white/80">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          </div>
          {phase === 'quiz' && (
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full font-bold text-xs ${timeLeft < 60 ? 'bg-red-500 text-white animate-pulse' : 'bg-white/15 border border-white/25 text-white'}`}>
              <Clock className="w-3.5 h-3.5" />
              {formatTime(timeLeft)}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 max-w-md mx-auto -mt-7 relative z-10 md:max-w-[var(--content-default)] md:px-6 lg:px-8">

        <AnimatePresence mode="wait">
          {/* INTRO PHASE */}
          {phase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start"
            >
              <div className="nf-card text-center md:p-6 lg:col-span-7">
                <span className="text-6xl mb-4 block">{challenge.icon}</span>
                <h2 className="text-2xl font-black text-foreground mb-2">{challenge.topic}</h2>
                <p className="text-muted-foreground mb-4 md:capitalize">{challenge.subject}</p>

                <div className="flex justify-center gap-4 mb-6 md:grid md:grid-cols-3 md:gap-3 md:divide-x md:divide-border">
                  <div className="text-center">
                    <div className="text-2xl font-black text-primary">{challenge.timeLimit}</div>
                    <div className="text-xs text-muted-foreground">Minutes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-black text-secondary">{challenge.questions.length}</div>
                    <div className="text-xs text-muted-foreground">Questions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-black text-warning-foreground">{challenge.xpReward}</div>
                    <div className="text-xs text-muted-foreground">XP Reward</div>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-xl p-4 mb-4 border border-border text-left lg:hidden">
                  <h4 className="font-bold text-foreground mb-2 flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    How it works
                  </h4>
                  <ol className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
                      Read today's topic carefully
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
                      Take the timed quiz
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
                      Compete on the leaderboard!
                    </li>
                  </ol>
                </div>

                <motion.button
                  onClick={handleStartReading}
                  className="nf-btn-primary w-full md:w-auto md:min-w-[220px] md:px-8 md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <BookOpen className="w-5 h-5" />
                  Start Reading
                </motion.button>
              </div>

              <div className="hidden lg:block lg:col-span-5 lg:space-y-4">
                <div className="bg-card rounded-[20px] border border-border p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    Challenge Stats
                  </h3>
                  <div className="grid grid-cols-3 gap-2 text-center lg:grid-cols-2">
                    <div className="rounded-xl bg-muted/50 p-3">
                      <div className="flex items-center justify-center gap-1 text-lg font-black text-foreground">
                        <Flame className="w-4 h-4 text-amber-500" />
                        <span>{userRankStats?.streak ?? 0}d</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">Streak</div>
                    </div>
                    <div className="rounded-xl bg-muted/50 p-3 lg:hidden">
                      <div className="text-lg font-black text-primary">+{challenge.xpReward}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">XP Reward</div>
                    </div>
                    <div className="rounded-xl bg-muted/50 p-3">
                      <div className="text-lg font-black text-foreground">
                        {userRankStats ? userRankStats.totalXP : `${challenge.timeLimit}m`}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        {userRankStats ? 'Total XP' : 'Time Limit'}
                      </div>
                    </div>
                  </div>
                </div>

                {leaderboardPeek.length > 0 ? (
                  <div className="bg-card rounded-[20px] border border-border p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        Today&apos;s Leaders
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigate('/app/leaderboard')}
                        className="text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                      >
                        Full Leaderboard →
                      </button>
                    </div>
                    <div className="space-y-2">
                      {leaderboardPeek.map((entry) => (
                        <div
                          key={`${entry.rank}-${entry.name}`}
                          className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold text-primary shrink-0">#{entry.rank}</span>
                            <span className="font-semibold text-foreground truncate">{entry.name}</span>
                          </div>
                          <span className="font-bold text-muted-foreground shrink-0">
                            {entry.score > 0 ? `${entry.score}%` : `${entry.totalXP} XP`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-card rounded-[20px] border border-border p-5 shadow-sm">
                    <h3 className="font-bold text-foreground mb-3 flex items-center gap-2 text-sm">
                      <Target className="w-4 h-4 text-primary" />
                      How it works
                    </h3>
                    <ol className="text-sm text-muted-foreground space-y-2.5">
                      <li className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
                        <span>Read today&apos;s topic carefully</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
                        <span>Take the timed quiz</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
                        <span>Compete on the leaderboard!</span>
                      </li>
                    </ol>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* READING PHASE */}
          {phase === 'reading' && (
            <motion.div
              key="reading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4 md:max-w-3xl md:mx-auto"
            >
              <div className="bg-white dark:bg-card rounded-[20px] border border-[#E2E8F0] dark:border-border p-4 sm:p-5 shadow-md md:p-6 md:min-w-0">
                <div className="flex items-center gap-2.5 mb-4">
                  <span className="text-2xl">{challenge.icon}</span>
                  <h2 className="text-lg font-extrabold text-foreground leading-snug">{challenge.topic}</h2>
                </div>

                <MathMarkdown
                  content={String(challenge.content || '')
                    .replace(/&quot;/g, '"')
                    .replace(/&amp;/g, '&')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&#39;|&apos;/g, "'")
                    .replace(/\\rightarrow/g, '→')}
                  className="overflow-x-auto [&_h1]:text-base [&_h1]:font-extrabold [&_h1]:mt-3 [&_h1]:mb-2 [&_h2]:text-base [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_table]:w-full [&_table]:my-3 [&_table]:border-collapse [&_th]:bg-slate-100 dark:[&_th]:bg-muted [&_th]:p-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-bold [&_th]:border [&_th]:border-[#E2E8F0] dark:[&_th]:border-border [&_td]:p-2 [&_td]:text-xs [&_td]:border [&_td]:border-[#E2E8F0] dark:[&_td]:border-border"
                />
              </div>

              <motion.button
                onClick={handleStartQuiz}
                className="w-full py-3.5 px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors md:w-auto md:min-w-[220px] md:px-8 md:mx-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                <Play className="w-4 h-4" />
                I'm Ready - Start Quiz
              </motion.button>
            </motion.div>
          )}

          {/* QUIZ PHASE */}
          {phase === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4 md:max-w-3xl md:mx-auto"
            >
              {/* Progress */}
              <div className="flex items-center gap-2">
                {challenge.questions.map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 flex-1 rounded-full transition-colors ${i < currentQuestion
                      ? 'bg-primary'
                      : i === currentQuestion
                        ? 'bg-primary/50'
                        : 'bg-muted'
                      }`}
                  />
                ))}
              </div>

              <div className="nf-card md:p-6">
                <div className="text-xs text-muted-foreground mb-2">
                  Question {currentQuestion + 1} of {challenge.questions.length}
                </div>
                <h3 className="text-lg font-bold text-foreground mb-4 md:overflow-x-auto md:max-w-full md:break-words">
                  {challenge.questions[currentQuestion].question}
                </h3>

                <div className="space-y-3">
                  {challenge.questions[currentQuestion].options.map((option, index) => {
                    const isCorrect = index === getCorrectAnswerIndex(challenge.questions[currentQuestion]);
                    const isSelected = selectedAnswer === index;

                    let optionClass = 'nf-option';
                    if (showFeedback) {
                      if (isCorrect) optionClass = 'nf-option nf-option-correct';
                      else if (isSelected && !isCorrect) optionClass = 'nf-option nf-option-incorrect';
                    } else if (isSelected) {
                      optionClass = 'nf-option nf-option-selected';
                    }

                    return (
                      <motion.button
                        key={index}
                        onClick={() => handleSelectAnswer(index)}
                        className={`${optionClass} w-full text-left md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring`}
                        whileTap={!showFeedback ? { scale: 0.98 } : {}}
                        disabled={showFeedback}
                      >
                        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-sm shrink-0">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1 text-foreground md:min-w-0 md:break-words">{option}</span>
                        {showFeedback && isCorrect && (
                          <CheckCircle className="w-5 h-5 text-success shrink-0" />
                        )}
                        {showFeedback && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-destructive shrink-0" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <motion.button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null || showFeedback}
                className="nf-btn-primary w-full disabled:opacity-50 md:w-auto md:min-w-[200px] md:px-8 md:ml-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {currentQuestion < challenge.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </motion.button>
            </motion.div>
          )}

          {/* RESULTS PHASE */}
          {phase === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 md:max-w-xl md:mx-auto"
            >
              <div className="nf-card text-center md:p-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="text-6xl mb-4"
                >
                  {score >= 80 ? '🏆' : score >= 60 ? '⭐' : '💪'}
                </motion.div>

                <h2 className="text-2xl font-black text-foreground mb-2">
                  {score >= 80 ? 'Excellent!' : score >= 60 ? 'Great Job!' : 'Keep Practicing!'}
                </h2>

                <div className="text-5xl font-black nf-gradient-text mb-2">{score}%</div>
                <p className="text-muted-foreground mb-4">
                  {correctCount} of {challenge.questions.length} correct
                </p>

                <div className="flex justify-center gap-4 mb-6">
                  <div className="nf-card-stat">
                    <div className="nf-stat-icon nf-stat-icon-warning">
                      <Zap className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-black text-foreground">+{score >= 60 ? challenge.xpReward : Math.round(challenge.xpReward * 0.5)}</p>
                      <p className="text-xs text-muted-foreground">XP Earned</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 md:space-y-0 md:flex md:justify-center md:gap-3">
                  <motion.button
                    onClick={() => navigate('/leaderboard')}
                    className="nf-btn-primary w-full md:w-auto md:px-6 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Trophy className="w-5 h-5" />
                    View Leaderboard
                  </motion.button>

                  <motion.button
                    onClick={() => navigate('/app/dashboard')}
                    className="nf-btn-outline w-full md:w-auto md:px-6 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Back to Dashboard
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DailyChallenge;

