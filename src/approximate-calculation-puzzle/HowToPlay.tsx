import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Props = { open: boolean; onClose: () => void };

export function HowToPlay({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="approx-howto-title"
        >
          <motion.div
            initial={{ scale: 0.95, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 8, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-md w-full rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 id="approx-howto-title" className="text-lg font-medium">
                How to play
              </h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="text-text-dim hover:text-text px-2 py-1 rounded-md hover:bg-bg-card-hover"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-sm text-text-dim leading-relaxed">
              <p>
                Each question is a short word problem with numbers chosen to sit{' '}
                <span className="text-accent">just off round values</span> (like 14.95, 7.9, or
                995). Don't compute exactly — <span className="text-text">round</span> the numbers
                and estimate in your head.
              </p>
              <p>
                Three of the five options are rungs of an evenly spaced ladder; the correct
                answer is the one <span className="text-text">closest to the true value</span>.
                The other two are traps — what you get from a typical slip, like forgetting the
                ×60 for minutes, the ×2 for a round trip, or a misplaced zero.
              </p>
              <p>
                Difficulty sets how close the options are: 20–25% apart on Easy, 10–15% on
                Medium, 6–10% on Hard and 4–6% on Expert — so harder levels need finer rounding.
              </p>
              <p>
                After you answer, the review shows the exact value, the rounding shortcut, and the
                mistake behind each wrong option.
              </p>
              <div className="rounded-lg border border-border bg-bg p-3 font-mono text-xs space-y-1">
                <div><kbd className="px-1.5 py-0.5 rounded bg-bg-card-hover">←/→</kbd> move focus</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-bg-card-hover">Enter</kbd> select / next</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-bg-card-hover">N</kbd> next question</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
