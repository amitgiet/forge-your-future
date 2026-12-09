import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { X, Bookmark, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight, Loader2, Menu } from 'lucide-react';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import apiService from '@/lib/apiService';

interface Card {
  _id: string;
  title: string;
  imgUrl: string;
}

interface CardProgress {
  status: 'unseen' | 'learning' | 'memorized' | 'need_revision';
  isBookmarked: boolean;
}

const SWIPE_THRESHOLD = 60;

const extractDriveFileId = (urlValue: string): string | null => {
  const url = String(urlValue || '').trim();
  if (!url) return null;

  const fromQuery = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (fromQuery?.[1]) return fromQuery[1];

  const fromPath = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (fromPath?.[1]) return fromPath[1];

  return null;
};

const toDirectFormulaImageUrl = (urlValue: string): string => {
  const raw = String(urlValue || '').trim();
  if (!raw) return raw;

  // If backend sent proxy URL, unwrap the original target URL first.
  if (raw.includes('/formulas/image-proxy?')) {
    try {
      const parsed = new URL(raw, window.location.origin);
      const wrapped = parsed.searchParams.get('url');
      if (wrapped) return toDirectFormulaImageUrl(decodeURIComponent(wrapped));
    } catch (_) {
      // ignore and fall through
    }
  }

  // Normalize Google Drive URLs to browser-friendly thumbnail endpoint.
  if (/drive\.google\.com|googleusercontent\.com/i.test(raw)) {
    const fileId = extractDriveFileId(raw);
    if (fileId) {
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w2000`;
    }
  }

  return raw;
};

const FormulaCardViewer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const breakpoint = useBreakpoint();
  const { subjectTitle, chapterTitle, topicTitle: stateTopicTitle, cards: stateCards, startIndex = 0 } = (location.state || {}) as {
    subjectTitle?: string;
    chapterTitle?: string;
    topicTitle?: string;
    cards?: Card[];
    startIndex?: number;
  };

  const [cards, setCards] = useState<Card[]>(
    (stateCards || []).map((card) => ({ ...card, imgUrl: toDirectFormulaImageUrl(card.imgUrl) }))
  );
  const [loading, setLoading] = useState(!(stateCards && stateCards.length));
  const [current, setCurrent] = useState(startIndex);
  const [direction, setDirection] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)').matches : false
  );

  // Progress state mapping: cardId -> { status, isBookmarked }
  const [progressMap, setProgressMap] = useState<Record<string, CardProgress>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(pointer: coarse)');
    const onChange = () => setIsCoarsePointer(mql.matches);
    setIsCoarsePointer(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (breakpoint === 'desktop' && paletteOpen) {
      setPaletteOpen(false);
    }
  }, [breakpoint, paletteOpen]);

  useEffect(() => {
    const fetchData = async () => {
      let activeCards = stateCards || [];

      // Fetch cards if mode === 'due'
      const searchParams = new URLSearchParams(location.search);
      const isDueMode = searchParams.get('mode') === 'due';

      if (!activeCards.length && isDueMode) {
        try {
          const res = await apiService.formulas.getDueDeck({ limit: 30 });
          if (res.data?.success && Array.isArray(res.data.data)) {
            activeCards = (res.data.data || []).map((card: any) => ({
              ...card,
              imgUrl: toDirectFormulaImageUrl(card.imgUrl || card.diagramUrl)
            }));
            setCards(activeCards);
          }
        } catch (error) {
          console.error('Failed to load due cards:', error);
        }
      }

      // Fallback fetch if missing
      if (!activeCards.length && stateTopicTitle) {
        try {
          const res = await apiService.formulas.getCards(stateTopicTitle);
          if (res.data?.success) {
            activeCards = (res.data.data || []).map((card: Card) => ({
              ...card,
              imgUrl: toDirectFormulaImageUrl(card.imgUrl)
            }));
            setCards(activeCards);
          }
        } catch (error) {
          console.error('Failed to load cards:', error);
        }
      }

      // Fetch progress
      if (stateTopicTitle) {
        try {
          const progRes = await apiService.formulas.getTopicProgress(stateTopicTitle);
          if (progRes.data?.success) {
            const tempMap: Record<string, CardProgress> = {};
            progRes.data.data.forEach((p: any) => {
              tempMap[p.cardId] = { status: p.status, isBookmarked: p.isBookmarked };
            });
            setProgressMap(tempMap);
          }
        } catch (error) {
          console.error('Failed to load progress:', error);
        }
      }

      setLoading(false);
    };
    fetchData();
  }, [stateTopicTitle, stateCards, location.search]);

  const updateProgress = useCallback(async (updates: Partial<CardProgress>) => {
    const activeCard = cards[current];
    if (!activeCard) return;

    // Optimistic UI update
    setProgressMap(prev => ({
      ...prev,
      [activeCard._id]: {
        ...(prev[activeCard._id] || { status: 'unseen', isBookmarked: false }),
        ...updates
      }
    }));

    // Network update
    try {
      await apiService.formulas.updateCardProgress(activeCard._id, {
        ...updates,
        chapterTitle,
        topicTitle: stateTopicTitle
      });
    } catch (error) {
      console.error('Failed to update progress', error);
      // We could revert optimistic update here on fail, but we'll ignore for simplicity
    }
  }, [cards, current, chapterTitle, stateTopicTitle]);

  const toggleBookmark = useCallback(() => {
    const activeCard = cards[current];
    if (!activeCard) return;
    const activeProgress = progressMap[activeCard._id] || { status: 'unseen', isBookmarked: false };
    return updateProgress({ isBookmarked: !activeProgress.isBookmarked });
  }, [cards, current, progressMap, updateProgress]);

  const setStatus = useCallback((status: CardProgress['status']) => {
    const quality = status === 'memorized' ? 5 : status === 'need_revision' ? 1 : undefined;
    return updateProgress({ status, ...(quality !== undefined ? { quality } : {}) });
  }, [updateProgress]);

  const goTo = useCallback((idx: number, dir: number) => {
    if (idx < 0 || idx >= cards.length) return;
    setDirection(dir);
    setCurrent(idx);

    // Mark as learning automatically when viewing
    const nextCard = cards[idx];
    const prevStatus = progressMap[nextCard._id]?.status;
    if (!prevStatus || prevStatus === 'unseen') {
      // Defer API call to not block UI thread
      setTimeout(() => {
        apiService.formulas.updateCardProgress(nextCard._id, {
          status: 'learning',
          chapterTitle,
          topicTitle: stateTopicTitle
        }).then(() => {
          setProgressMap(prev => ({
            ...prev,
            [nextCard._id]: { ...(prev[nextCard._id] || { isBookmarked: false }), status: 'learning' }
          }));
        }).catch(() => { });
      }, 500);
    }
  }, [cards, progressMap, chapterTitle, stateTopicTitle]);

  useEffect(() => {
    if (breakpoint === 'mobile' || loading || cards.length === 0 || paletteOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (e.key === 'ArrowLeft') {
        if (current > 0) {
          e.preventDefault();
          goTo(current - 1, -1);
        }
      } else if (e.key === 'ArrowRight') {
        if (current < cards.length - 1) {
          e.preventDefault();
          goTo(current + 1, 1);
        }
      } else if (key === 'm') {
        e.preventDefault();
        void setStatus('memorized');
      } else if (key === 'r') {
        e.preventDefault();
        void setStatus('need_revision');
      } else if (key === 'b') {
        e.preventDefault();
        void toggleBookmark();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [breakpoint, loading, cards.length, paletteOpen, current, goTo, setStatus, toggleBookmark]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center md:min-h-dvh">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
        <p className="text-sm text-muted-foreground">Loading cards...</p>
      </div>
    );
  }

  if (!cards.length) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center md:min-h-dvh">
        <p className="text-muted-foreground mb-4">No cards found for this topic.</p>
        <button onClick={() => navigate(-1)} className="text-sm font-medium text-primary">Go Back</button>
      </div>
    );
  }

  const card = cards[current];
  const progress = progressMap[card._id] || { status: 'unseen', isBookmarked: false };
  const allowDrag = breakpoint === 'mobile' || isCoarsePointer;

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD && current < cards.length - 1) {
      goTo(current + 1, 1);
    } else if (info.offset.x > SWIPE_THRESHOLD && current > 0) {
      goTo(current - 1, -1);
    }
  };

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:min-h-dvh lg:h-dvh lg:overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border">
        <div className="px-4 py-3 flex items-center justify-between md:max-w-4xl lg:max-w-[var(--content-wide)] md:mx-auto md:px-6 lg:px-8">
          <div className="flex-1 min-w-0 mr-3">
            <p className="text-[11px] text-muted-foreground truncate">
              {[chapterTitle || (card as any).chapterTitle, stateTopicTitle || (card as any).topicTitle]
                .filter(Boolean)
                .join(' • ') || 'Spaced Repetition Due'}
            </p>
            <h1 className="text-sm font-bold text-foreground truncate">{card.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
              {current + 1}/{cards.length}
            </span>
            <Sheet open={paletteOpen} onOpenChange={setPaletteOpen}>
              <SheetTrigger asChild>
                <button className="p-1.5 rounded-lg hover:bg-muted lg:hidden md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring" aria-label="Open cards palette">
                  <Menu className="w-5 h-5 text-foreground" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] sm:w-[400px] p-0 flex flex-col">
                <CardPalette
                  cards={cards}
                  progressMap={progressMap}
                  current={current}
                  onSelect={(idx) => { goTo(idx, idx > current ? 1 : -1); setPaletteOpen(false); }}
                />
              </SheetContent>
            </Sheet>
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-muted ml-0.5 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring" aria-label="Close viewer">
              <X className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:w-full md:max-w-4xl md:mx-auto md:px-6 md:py-4 lg:max-w-[var(--content-wide)] lg:px-8 lg:grid lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto_auto] lg:gap-x-6 lg:gap-y-3 lg:min-h-0">
        {/* Card area */}
        <div className="flex-1 flex items-center justify-center relative overflow-hidden px-2 py-4 md:px-4 md:py-2 lg:col-span-8 lg:col-start-1 lg:row-start-1 lg:h-full lg:min-h-0 lg:rounded-2xl lg:border lg:border-border lg:bg-card/40 lg:p-4">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={card._id}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              drag={allowDrag ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.7}
              onDragEnd={handleDragEnd}
              className="w-full max-w-md mx-auto cursor-grab active:cursor-grabbing md:max-w-3xl lg:max-w-none lg:h-full lg:flex lg:items-center lg:justify-center md:[@media(pointer:fine)]:cursor-default md:[@media(pointer:fine)]:active:cursor-default"
            >
              <div className={`rounded-2xl overflow-hidden bg-card border shadow-lg transition-colors md:w-fit md:max-w-full md:mx-auto lg:max-h-full ${progress.status === 'memorized' ? 'border-green-500/50 shadow-green-500/10' :
                progress.status === 'need_revision' ? 'border-red-500/50 shadow-red-500/10' :
                  'border-border'
                }`}>
                <img
                  src={card.imgUrl}
                  alt={card.title}
                  className="w-full object-contain max-h-[70vh] bg-white md:w-auto md:max-w-full md:max-h-[calc(100dvh-14rem)] lg:max-h-[calc(100dvh-12rem)]"
                  draggable={false}
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Nav arrows (desktop) */}
          {current > 0 && (
            <button
              onClick={() => goTo(current - 1, -1)}
              aria-label="Previous card"
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-muted/80 hover:bg-muted hidden sm:flex md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
          )}
          {current < cards.length - 1 && (
            <button
              onClick={() => goTo(current + 1, 1)}
              aria-label="Next card"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-muted/80 hover:bg-muted hidden sm:flex md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          )}
        </div>

        <aside className="hidden lg:flex lg:flex-col lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:min-h-0 lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:overflow-hidden lg:shadow-sm">
          <CardPalette
            cards={cards}
            progressMap={progressMap}
            current={current}
            onSelect={(idx) => goTo(idx, idx > current ? 1 : -1)}
            inline
          />
        </aside>

        {/* Bottom actions */}
        <div className="border-t border-border bg-background/95 backdrop-blur px-6 py-3 flex items-center justify-center gap-8 md:static md:border md:rounded-2xl md:max-w-lg md:mx-auto md:w-full md:mt-2 md:shadow-sm lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:max-w-none lg:mx-0 lg:mt-0 lg:px-4 lg:gap-2.5 lg:flex-wrap lg:justify-center">
          <button
            onClick={toggleBookmark}
            aria-label={progress.isBookmarked ? 'Remove bookmark' : 'Bookmark card'}
            className={`p-3 rounded-full transition-colors md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${progress.isBookmarked ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
          >
            <Bookmark className="w-5 h-5" fill={progress.isBookmarked ? 'currentColor' : 'none'} />
          </button>

          <button
            onClick={() => setStatus('memorized')}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${progress.status === 'memorized'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
              }`}
          >
            <ThumbsUp className="w-4 h-4 shrink-0" />
            <span>Memorized</span>
          </button>

          <button
            onClick={() => setStatus('need_revision')}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${progress.status === 'need_revision'
              ? 'bg-red-600 text-white shadow-sm'
              : 'bg-red-500/15 text-red-700 dark:text-red-300 hover:bg-red-500/25'
              }`}
          >
            <ThumbsDown className="w-4 h-4 shrink-0" />
            <span>Need Revision</span>
          </button>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-1.5 pb-4 md:pt-3 md:pb-1 lg:col-span-8 lg:col-start-1 lg:row-start-2 lg:pt-0 lg:pb-0 lg:self-center">
          {cards.length <= 15 ? cards.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i, i > current ? 1 : -1)}
              aria-label={`Go to card ${i + 1}`}
              className={`w-2 h-2 rounded-full transition-all md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring ${i === current ? 'bg-primary w-5' : 'bg-muted-foreground/30'
                }`}
            />
          )) : (
            <div className="text-[10px] text-muted-foreground font-medium">
              Swipe left/right to browse {cards.length} cards
            </div>
          )}
        </div>

        <div className="hidden lg:[@media(hover:hover)]:flex items-center justify-center gap-4 text-xs text-muted-foreground lg:col-span-12 lg:row-start-3">
          <span><kbd className="px-1.5 py-0.5 rounded bg-muted font-mono border border-border">←</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono border border-border">→</kbd> Prev / Next</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-muted font-mono border border-border">M</kbd> Memorized</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-muted font-mono border border-border">R</kbd> Need Revision</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-muted font-mono border border-border">B</kbd> Bookmark</span>
        </div>
      </div>
    </div>
  );
};

const STATE_COLORS: Record<string, string> = {
  'unseen': 'bg-muted text-muted-foreground border-border',
  'learning': 'bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30',
  'memorized': 'bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30',
  'need_revision': 'bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30',
};

const STATE_LABELS: Record<string, string> = {
  'unseen': 'Not Seen',
  'learning': 'Learning',
  'memorized': 'Memorized',
  'need_revision': 'Need Revision',
};

interface PaletteProps {
  cards: Card[];
  progressMap: Record<string, CardProgress>;
  current: number;
  onSelect: (index: number) => void;
  inline?: boolean;
}

const CardPalette: React.FC<PaletteProps> = ({ cards, progressMap, current, onSelect, inline = false }) => {
  // calculate stats
  const stats = { unseen: 0, learning: 0, memorized: 0, need_revision: 0, bookmarked: 0 };
  cards.forEach(c => {
    const p = progressMap[c._id] || { status: 'unseen', isBookmarked: false };
    stats[p.status]++;
    if (p.isBookmarked) stats.bookmarked++;
  });

  return (
    <div className="flex flex-col h-full bg-background">
      {inline ? (
        <div className="p-4 pb-2 border-b border-border text-left flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Cards Palette</h2>
          <span className="text-xs font-mono text-muted-foreground">{current + 1}/{cards.length}</span>
        </div>
      ) : (
        <SheetHeader className="p-4 pb-2 border-b border-border text-left">
          <SheetTitle className="text-base">Cards Palette</SheetTitle>
        </SheetHeader>
      )}

      {/* Legend */}
      <div className="px-4 py-3 border-b border-border">
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          {(Object.keys(STATE_COLORS)).map((state) => (
            <div key={state} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-sm border ${STATE_COLORS[state]}`} />
              <span className="text-muted-foreground truncate">{STATE_LABELS[state]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats summary */}
      <div className="px-4 py-2 border-b border-border flex items-center justify-between text-xs flex-wrap">
        <span className="font-medium text-green-600">✓ {stats.memorized}</span>
        <span className="font-medium text-red-500">✗ {stats.need_revision}</span>
        <span className="font-medium text-blue-600">○ {stats.learning}</span>
        <span className="font-medium text-muted-foreground">− {stats.unseen}</span>
        <span className="font-medium text-amber-500 ml-2">★ {stats.bookmarked}</span>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto px-4 py-4 scrollbar-hide">
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
          {cards.map((c, i) => {
            const p = progressMap[c._id] || { status: 'unseen', isBookmarked: false };
            const isCurrent = i === current;
            return (
              <button
                key={c._id}
                onClick={() => onSelect(i)}
                title={c.title}
                className={`
                  relative w-full aspect-square rounded-lg border-2 flex items-center justify-center
                  text-xs font-bold transition-all md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring
                  ${STATE_COLORS[p.status]}
                  ${isCurrent ? 'ring-2 ring-primary ring-offset-1 ring-offset-background scale-105' : 'hover:scale-95'}
                `}
              >
                {i + 1}
                {p.isBookmarked && (
                  <Bookmark className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 text-amber-500 fill-amber-500 stroke-background stroke-2" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FormulaCardViewer;
