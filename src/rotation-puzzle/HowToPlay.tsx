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
          aria-labelledby="howto-title"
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
              <h2 id="howto-title" className="text-lg font-medium">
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
                <span className="text-text font-medium">Find the option</span> that is the
                original figure <span className="text-accent">turned</span> — nothing else changed.
                Every option is drawn at its own angle, so turn each one in your head and compare.
              </p>
              <p>
                <span className="text-accent">Reject</span> an option that is a{' '}
                <span className="text-text">mirror image</span> (it would need flipping over), or
                where two elements have <span className="text-text">swapped places</span>, one
                element has <span className="text-text">moved</span>, one element is{' '}
                <span className="text-text">turned on its own</span>, or one element has become a{' '}
                <span className="text-text">different shape</span>.
              </p>
              <p>
                Higher levels use bigger angles, more elements and more mirror traps. After you
                answer, the changed element is ringed and mirrors flip across a dashed axis.
              </p>
              <div className="rounded-lg border border-border bg-bg p-3 font-mono text-xs space-y-1">
                <div><kbd className="px-1.5 py-0.5 rounded bg-bg-card-hover">←/→/↑/↓</kbd> move focus</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-bg-card-hover">Enter</kbd> select</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-bg-card-hover">N</kbd> next question</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
