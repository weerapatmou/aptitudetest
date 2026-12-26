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
          aria-labelledby="jigsaw-howto-title"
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
              <h2 id="jigsaw-howto-title" className="text-lg font-medium">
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
                Each question shows a few loose <span className="text-accent">pieces</span>, each
                turned to a random angle. Below are four outlines (A–D), each cut into regions.
                Pick the one outline whose regions are <span className="text-text">exactly</span>{' '}
                those pieces.
              </p>
              <p>
                Pieces may be <span className="text-text">turned but not flipped</span>. Pieces and
                outlines are drawn at the same scale, so sizes compare directly.
              </p>
              <p>
                <span className="text-text">Easy</span>: 3 pieces, the wrong outlines are cut
                completely differently. <span className="text-text">Normal</span>: 4 pieces, one or
                two cut lines are shifted by a fifth of the width.{' '}
                <span className="text-text">Hard</span>: 5 pieces, the shifts are smaller and the
                outlines include concave shapes.
              </p>
              <p className="text-text-dim/85">
                Answer the whole sheet, then submit. In the review, the correct cut lines are drawn{' '}
                <span className="text-correct">dashed in green</span> on each wrong outline, and the
                regions that match none of the pieces are{' '}
                <span className="text-wrong">tinted red</span>.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
