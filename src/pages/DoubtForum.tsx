import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, MessageCircleQuestion, Plus, CheckCircle2,
  ThumbsUp, ChevronRight, Search, Send, X, Loader2,
} from 'lucide-react';
import api from '@/lib/api';
import BottomNav from '@/components/BottomNav';
import { SubjectContextBar } from '@/components/study/SubjectContextBar';
import { useStudy } from '@/contexts/StudyContext';
import { normalizeCanonicalSubject, type StudySubjectFilter } from '@/utils/subjectNormalizer';
import { useBreakpoint } from '@/hooks/use-breakpoint';

interface DoubtItem {
  _id: string;
  title: string;
  body: string;
  subject: string;
  chapterId?: string;
  tags?: string[];
  upvotes: number;
  answerCount: number;
  isResolved: boolean;
  views: number;
  createdAt: string;
  userId: { _id: string; name: string };
}

type SubjectFilter = StudySubjectFilter | 'general';

const subjectEmoji: Record<string, string> = {
  biology: '🧬',
  chemistry: '⚗️',
  physics: '⚛️',
  general: '📌',
};

// ── Create Doubt Modal ───────────────────────────────────────────────────────
function CreateDoubtModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { activeSubject } = useStudy();
  const breakpoint = useBreakpoint();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [subject, setSubject] = useState<'biology' | 'chemistry' | 'physics' | 'general'>(() =>
    normalizeCanonicalSubject(activeSubject)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (breakpoint === 'mobile') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [breakpoint, onClose]);

  const handleSubmit = async () => {
    if (!title.trim() || !body.trim()) { setError('Title and description are required'); return; }
    setLoading(true);
    try {
      await api.post('/doubts', { title: title.trim(), body: body.trim(), subject });
      onCreated();
      onClose();
    } catch {
      setError('Failed to post doubt. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center md:justify-center md:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="w-full max-w-md mx-auto bg-card border-t border-border rounded-t-3xl p-5 pb-8 md:max-w-lg md:rounded-3xl md:border md:pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="w-10 h-1 rounded-full bg-muted mx-auto mb-4 md:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-foreground text-lg">Ask a Doubt</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {error && <p className="text-xs text-destructive mb-3 bg-destructive/10 rounded-lg p-2">{error}</p>}

        {/* Subject selector */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {(['biology', 'chemistry', 'physics', 'general'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                subject === s
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/30'
              }`}
            >
              <span>{subjectEmoji[s]}</span> {s}
            </button>
          ))}
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short title for your doubt..."
          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary mb-3"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Describe your doubt in detail..."
          rows={4}
          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none mb-4"
        />

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3.5 bg-primary rounded-2xl text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 md:w-auto md:px-8 md:ml-auto md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {loading ? 'Posting...' : 'Post Doubt'}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ── Doubt Card ───────────────────────────────────────────────────────────────
function DoubtCard({ doubt, onClick }: { doubt: DoubtItem; onClick: () => void }) {
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 60) return `${m}m ago`;
    if (m < 1440) return `${Math.floor(m / 60)}h ago`;
    return `${Math.floor(m / 1440)}d ago`;
  };

  return (
    <motion.div
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="bg-white dark:bg-card border border-[#E2E8F0] dark:border-border rounded-[16px] p-4 shadow-sm cursor-pointer hover:border-[#2563EB]/40 transition-all"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-lg shrink-0">
          {subjectEmoji[doubt.subject] ?? '📌'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {doubt.isResolved && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary flex items-center gap-1">
                <CheckCircle2 className="w-2.5 h-2.5" /> Resolved
              </span>
            )}
            <span className="text-[10px] text-muted-foreground ml-auto">{timeAgo(doubt.createdAt)}</span>
          </div>
          <p className="font-semibold text-foreground text-sm leading-snug line-clamp-2">{doubt.title}</p>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{doubt.body}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground mt-3 flex-shrink-0" />
      </div>

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <ThumbsUp className="w-3 h-3" /> {doubt.upvotes}
        </span>
        <span className="flex items-center gap-1">
          <MessageCircleQuestion className="w-3 h-3" /> {doubt.answerCount}
        </span>
        <span className="ml-auto font-medium">{doubt.userId?.name ?? 'Unknown'}</span>
      </div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function DoubtForum() {
  const navigate = useNavigate();
  const { activeSubject, setActiveSubject } = useStudy();
  const [doubts, setDoubts] = useState<DoubtItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState<SubjectFilter>(() => normalizeCanonicalSubject(activeSubject));
  const [search, setSearch] = useState('');
  const [showResolved, setShowResolved] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setSubject(normalizeCanonicalSubject(activeSubject));
  }, [activeSubject]);

  const fetchDoubts = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (subject !== 'all') params.set('subject', subject);
      if (q?.trim()) params.set('search', q.trim());
      if (showResolved) params.set('isResolved', 'true');
      const res = await api.get(`/doubts?${params.toString()}`);
      setDoubts(res.data.data || []);
    } catch {
      setError('Failed to load doubts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [subject, showResolved]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchDoubts(search), 350);
    return () => clearTimeout(debounceRef.current);
  }, [fetchDoubts, search]);

  return (
    <>
      <div className="min-h-screen bg-[#F1F5F9] dark:bg-background pb-24 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
        {/* Royal Blue Hero Header */}
        <div className="sticky top-0 z-30 bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white shadow-sm">
          <div className="max-w-md mx-auto px-4 pt-3 pb-3.5 space-y-3 md:max-w-[var(--content-default)] md:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 md:hidden md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold text-white flex items-center gap-2 truncate">
                  <MessageCircleQuestion className="w-5 h-5 text-blue-100 shrink-0" />
                  Doubt Forum
                </h1>
                <p className="text-xs text-blue-100">Ask &amp; answer with the community</p>
              </div>
              <button
                onClick={() => setShowCreate(true)}
                className={`h-9 px-3.5 rounded-full bg-white text-[#1E3A8A] text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-blue-50 transition-colors shrink-0 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white${!loading && doubts.length === 0 ? ' md:hidden' : ''}`}
              >
                <Plus className="w-4 h-4" /> Ask
              </button>
            </div>

            {/* Search */}
            <div className="relative md:max-w-md">
              <Search className="w-4 h-4 text-blue-100 absolute left-3.5 top-1/2 -translate-y-1/2 md:z-10 md:text-white md:pointer-events-none" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doubts..."
                className="w-full h-10 pl-10 pr-4 bg-white/15 backdrop-blur-sm border border-white/25 rounded-full text-sm text-white placeholder:text-blue-100/80 focus:outline-none focus:bg-white/20 focus:border-white/40 transition-all md:bg-white/20 md:border-white/35 md:text-white md:placeholder:text-white/85 md:focus:bg-white/25 md:focus:border-white/60"
              />
            </div>

            {/* Subject filters */}
            <div className="space-y-2 md:flex md:flex-wrap md:items-center md:justify-between md:gap-2 md:space-y-0">
              <SubjectContextBar
                showAll
                showBioSub={false}
                value={subject === 'general' ? 'all' : subject}
                onChange={(next) => {
                  setSubject(next);
                  if (next !== 'all') {
                    setActiveSubject(next);
                  }
                }}
                className="[&_button[aria-pressed=false]]:md:bg-white/20 [&_button[aria-pressed=false]]:md:text-white [&_button[aria-pressed=false]]:md:border-white/35 [&_button[aria-pressed=false]]:md:hover:bg-white/30 [&_button[aria-pressed=false]_svg]:md:text-white [&_button[aria-pressed=true]]:md:bg-white [&_button[aria-pressed=true]]:md:text-[#1E3A8A] [&_button[aria-pressed=true]]:md:border-white [&_button[aria-pressed=true]]:md:hover:bg-blue-50 [&_button[aria-pressed=true]_svg]:md:text-[#1E3A8A]"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSubject(subject === 'general' ? 'all' : 'general')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-all md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white ${
                    subject === 'general'
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm md:bg-white md:text-[#1E3A8A] md:border-white md:hover:bg-blue-50'
                      : 'bg-white/15 border-white/25 text-blue-100 hover:bg-white/25 md:bg-white/20 md:border-white/35 md:text-white md:hover:bg-white/30'
                  }`}
                >
                  General
                </button>
                <button
                  onClick={() => setShowResolved(!showResolved)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 whitespace-nowrap border transition-all md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-white ${
                    showResolved
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm md:bg-white md:text-[#1E3A8A] md:border-white md:hover:bg-blue-50'
                      : 'bg-white/15 border-white/25 text-blue-100 hover:bg-white/25 md:bg-white/20 md:border-white/35 md:text-white md:hover:bg-white/30'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" /> Resolved
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="max-w-md mx-auto px-4 pt-4 space-y-3 md:max-w-[var(--content-default)] md:px-6 lg:px-8 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
          {error && <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4 text-sm text-destructive lg:col-span-full">{error}</div>}

          {loading && (
            <div className="space-y-3 lg:col-span-full lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 bg-card border border-border rounded-2xl animate-pulse" />
              ))}
            </div>
          )}

          {!loading && doubts.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground lg:col-span-full md:w-full md:bg-card md:border md:border-border md:rounded-[20px] md:shadow-sm md:max-w-2xl md:mx-auto lg:max-w-none lg:mx-0 md:py-12 md:px-6">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                <MessageCircleQuestion className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No doubts found</p>
              <p className="text-xs text-center">Be the first to ask a doubt!</p>
              <button
                onClick={() => setShowCreate(true)}
                className="mt-2 px-5 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-xl shadow-sm md:hover:bg-primary/90 md:transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
              >
                Ask a Doubt
              </button>
            </div>
          )}

          {!loading && doubts.map((d, idx) => (
            <motion.div
              key={d._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
            >
              <DoubtCard doubt={d} onClick={() => navigate(`/app/doubts/${d._id}`)} />
            </motion.div>
          ))}
        </div>
      </div>

      <BottomNav />

      <AnimatePresence>
        {showCreate && (
          <CreateDoubtModal onClose={() => setShowCreate(false)} onCreated={() => fetchDoubts(search)} />
        )}
      </AnimatePresence>
    </>
  );
}
