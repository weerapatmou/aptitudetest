type Props = {
  onClose: () => void;
};

export function HowToPlay({ onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
      onClick={onClose}
    >
      <div
        className="relative max-w-md w-full rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-dim hover:text-text transition font-mono text-sm"
          aria-label="Close"
        >
          ✕
        </button>

        <h2 className="font-display text-lg font-medium text-text mb-4">
          How to Play — Hidden Figures
        </h2>

        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              Five simple shapes are shown at the top, labeled <strong className="text-text">(A)</strong> to{' '}
              <strong className="text-text">(E)</strong>. Study them carefully.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              Each numbered figure hides <strong className="text-text">exactly one</strong> of them. Its whole outline
              is drawn, at the <strong className="text-text">same size and the same angle</strong> as in the legend —
              never turned, flipped or resized — but its edges run on into other lines.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              Pick <strong className="text-text">A–E</strong> for every figure, then{' '}
              <strong className="text-text">Submit</strong>. The review fills the hidden shape in orange; a wrong pick is
              drawn in red where it comes closest, with its missing edges dashed.
            </span>
          </li>
        </ol>

        <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/80">
          <table className="w-full font-mono">
            <tbody>
              <tr>
                <td className="pr-2 py-0.5 text-text align-top">Easy</td>
                <td className="py-0.5">3–4 sides, plain frame, 1–2 extra lines.</td>
              </tr>
              <tr>
                <td className="pr-2 py-0.5 text-text align-top">Normal</td>
                <td className="py-0.5">4–6 sides, rect or diamond frame, 3–4 extra lines; an edge may lie on the frame.</td>
              </tr>
              <tr>
                <td className="pr-2 py-0.5 text-text align-top">Hard</td>
                <td className="py-0.5">5–8 sides incl. concave, 5–7 extra lines and a decoy: another legend shape with one or two edges missing.</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2">
            <strong className="text-accent">Tip:</strong> pick a distinctive corner or angle of each legend shape, look
            for it in the figure, then check that every edge is really there.
          </p>
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs first-letter:uppercase transition"
        >
          Got it →
        </button>
      </div>
    </div>
  );
}
