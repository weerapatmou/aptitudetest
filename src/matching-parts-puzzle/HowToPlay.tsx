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
          aria-labelledby="howto-title-matching"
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
              <h2 id="howto-title-matching" className="text-lg font-medium">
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
                <span className="text-text font-medium">Find the option</span> whose two pieces, when
                rotated and joined together without overlap, reproduce the{' '}
                <span className="text-accent">reference shape</span> exactly.
              </p>
              <p>
                Pieces may be <span className="text-text">turned</span> but never{' '}
                <span className="text-text">flipped</span>. Everything is drawn at the same scale as
                the reference, so size counts.
              </p>
              <p>
                <span className="text-accent">Reject any option</span> where a piece comes from a
                different cut, has a dent or bump on its joining edge, is the wrong size, belongs to a
                shape with other proportions, or (Hard / Expert) is a mirror image.
              </p>
              <p className="text-text-dim/85">
                Each piece shows up in two options, so counting pieces won't help — check every
                joining edge against its partner.
              </p>
              <table className="w-full text-[11px] font-mono border-collapse">
                <thead>
                  <tr className="text-text-dim/80 text-left">
                    <th className="py-0.5 font-normal">Level</th>
                    <th className="py-0.5 font-normal">Cut</th>
                    <th className="py-0.5 font-normal">Turn</th>
                    <th className="py-0.5 font-normal">Faults</th>
                  </tr>
                </thead>
                <tbody className="text-text">
                  <tr><td>Easy</td><td>straight</td><td>30–90°</td><td>large</td></tr>
                  <tr><td>Medium</td><td>1 bend</td><td>30–150°</td><td>medium</td></tr>
                  <tr><td>Hard</td><td>1–2 bends</td><td>any</td><td>small + mirror</td></tr>
                  <tr><td>Expert</td><td>2 bends</td><td>any</td><td>smallest + mirror</td></tr>
                </tbody>
              </table>
              <p className="text-text-dim/85">
                After you answer, every option snaps into the reference outline: grey shows a gap,
                red hatching an overlap, and the faulty piece is outlined in red.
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
