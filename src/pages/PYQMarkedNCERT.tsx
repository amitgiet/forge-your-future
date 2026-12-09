import { ChevronLeft, ChevronRight, Lock, Loader, BookOpen } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiService from '@/lib/apiService';
import BottomNav from '@/components/BottomNav';
import SubjectContextBar from '@/components/study/SubjectContextBar';
import { useStudy } from '@/contexts/StudyContext';
import { SUBJECT_META, type BioSubFilter, type CanonicalSubject } from '@/utils/subjectNormalizer';

interface Topic {
  _id?: string;
  topicName: string;
  url: string;
  isAvailable?: boolean;
  bioSub?: Exclude<BioSubFilter, 'all'>;
}

interface SubjectData {
  name: string;
  topics: Topic[];
}

const PYQMarkedNCERT = () => {
  const navigate = useNavigate();
  const { activeSubject, activeBioSub } = useStudy();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<Record<CanonicalSubject, SubjectData>>({
    physics: { name: 'Physics', topics: [] },
    chemistry: { name: 'Chemistry', topics: [] },
    biology: { name: 'Biology', topics: [] },
  });

  useEffect(() => {
    fetchPYQData();
  }, []);

  const fetchPYQData = async () => {
    try {
      setLoading(true);
      const response = await apiService.pyqMarkedNCERT.getAllPYQData();
      if (response.data?.success && response.data?.data) {
        const data = response.data.data;
        const botanyTopics: Topic[] = (data.biology?.botany || []).map((topic: Topic) => ({
          ...topic,
          bioSub: 'botany',
        }));
        const zoologyTopics: Topic[] = (data.biology?.zoology || []).map((topic: Topic) => ({
          ...topic,
          bioSub: 'zoology',
        }));
        setSubjects({
          physics: { name: 'Physics', topics: data.physics || [] },
          chemistry: { name: 'Chemistry', topics: data.chemistry || [] },
          biology: { name: 'Biology', topics: [...botanyTopics, ...zoologyTopics] },
        });
      }
    } catch (err) {
      console.error('Error fetching PYQ data:', err);
      setError('Failed to load PYQ data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const visibleTopics = useMemo(() => {
    const rawTopics = subjects[activeSubject]?.topics || [];
    if (activeSubject !== 'biology' || activeBioSub === 'all') {
      return rawTopics;
    }
    return rawTopics.filter((topic) => topic.bioSub === activeBioSub);
  }, [subjects, activeSubject, activeBioSub]);

  const subjectMeta = SUBJECT_META[activeSubject];
  const availableCount = visibleTopics.filter((t) => t.isAvailable).length;
  const totalCount = visibleTopics.length;

  const handleTopicClick = (topicId: string | undefined) => {
    if (topicId && topicId.trim()) {
      navigate(`/app/pyq-marked-ncert/${topicId}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center md:min-h-[calc(100dvh-var(--shell-topbar))]">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Loader className="w-8 h-8 animate-spin text-primary" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">Loading PYQ materials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white px-4 pt-4 pb-5 shadow-sm md:px-0">
        <div className="max-w-lg mx-auto flex items-center gap-3 md:max-w-[var(--content-default)] md:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white hover:bg-white/25 transition-colors shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white md:hidden"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-extrabold text-white leading-tight truncate">PYQ Marked NCERT</h1>
            <p className="text-[11px] text-white/80 truncate">Previous year questions highlighted</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/app/learn/${activeSubject}?tab=pyqs`)}
            className="shrink-0 rounded-full border border-white/25 bg-white/15 backdrop-blur-sm px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white md:hidden"
          >
            Learn Hub
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto md:max-w-[var(--content-default)] md:px-6 lg:px-8">
        <div className="p-4 md:px-0 md:py-6">
          <div className="mb-3">
            <SubjectContextBar showBioSub />
          </div>

          {totalCount > 0 && (
            <div className="flex items-center gap-2 mb-3.5">
              <span className="text-xs font-semibold text-slate-600 dark:text-muted-foreground bg-white dark:bg-card border border-[#E2E8F0] dark:border-border px-3 py-1 rounded-full shadow-sm">
                {availableCount} of {totalCount} available
              </span>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 mb-4 rounded-xl border border-destructive/30 bg-destructive/5"
            >
              <p className="text-sm text-destructive font-medium">{error}</p>
            </motion.div>
          )}

          {visibleTopics.length > 0 ? (
            <motion.div
              key={`${activeSubject}-${activeBioSub}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-2 md:grid md:grid-cols-2 md:gap-3 md:space-y-0 lg:grid-cols-3"
            >
              {visibleTopics.map((topic, index) => {
                const available = topic.isAvailable;
                return (
                  <motion.button
                    key={topic._id || index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => available && handleTopicClick(topic._id)}
                    disabled={!available}
                    className={`w-full py-3.5 px-4 rounded-[16px] flex items-center gap-3 transition-all md:h-full md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${
                      !available
                        ? 'bg-slate-200/60 dark:bg-muted/40 cursor-not-allowed opacity-60'
                        : 'bg-white dark:bg-card border border-[#E2E8F0] dark:border-border shadow-sm hover:border-[#2563EB]/40 active:scale-[0.98]'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-extrabold ${
                      !available ? 'bg-muted text-muted-foreground' : `${subjectMeta.bgClass} ${subjectMeta.textClass}`
                    }`}>
                      {!available ? (
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        String(index + 1).padStart(2, '0')
                      )}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <span className={`text-sm font-medium block truncate md:whitespace-normal md:line-clamp-2 ${
                        !available ? 'text-muted-foreground' : 'text-foreground'
                      }`}>
                        {topic.topicName}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        {activeSubject === 'biology' && topic.bioSub && (
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                            {topic.bioSub}
                          </span>
                        )}
                        {!available && (
                          <span className="text-[11px] text-muted-foreground">Coming soon</span>
                        )}
                      </div>
                    </div>
                    {available && (
                      <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-10 text-center"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-7 h-7 text-muted-foreground" />
              </div>
              <p className="text-foreground font-semibold mb-1">No topics available</p>
              <p className="text-sm text-muted-foreground">Please select another subject</p>
            </motion.div>
          )}

          {/* Tip Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-5 p-4 rounded-xl bg-primary/5 border border-primary/15"
          >
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">📖 Tip:</strong> Tap any topic to view PYQ marked NCERT material directly in the app.
            </p>
          </motion.div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default PYQMarkedNCERT;
