import { useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { useBreakpoint } from '@/hooks/use-breakpoint';

type ResourceViewerModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  onBack: () => void;
  children: ReactNode;
  headerMode?: 'default' | 'back-only' | 'hidden';
};

export default function ResourceViewerModal({
  open,
  title,
  onClose,
  onBack,
  children,
  headerMode = 'default',
}: ResourceViewerModalProps) {
  const breakpoint = useBreakpoint();

  useEffect(() => {
    if (!open || breakpoint === 'mobile') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, breakpoint, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (breakpoint !== 'mobile' && event.target === event.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-[100] flex flex-col bg-background md:bg-black/60 md:backdrop-blur-sm md:items-center md:justify-center md:p-6"
        >
          <div className="contents md:flex md:flex-col md:max-w-5xl md:w-[90vw] md:h-[85vh] md:rounded-2xl md:border md:border-border md:bg-background md:shadow-2xl md:overflow-hidden">
            {headerMode !== 'hidden' ? (
              <div className="border-b border-border bg-background/95 p-4 backdrop-blur md:shrink-0">
                <div className="mx-auto flex w-full max-w-5xl items-center gap-3">
                  <button
                    onClick={onBack}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground transition-colors hover:bg-accent/10 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  {headerMode === 'default' ? (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">{title}</p>
                      </div>
                      <button
                        onClick={onClose}
                        className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground transition-colors hover:bg-accent/10 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex-1" />
                  )}
                </div>
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-y-auto md:flex md:flex-col">{children}</div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
