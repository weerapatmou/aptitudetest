import type { AssemblyPuzzle } from './types';
import { polygonBounds } from '../rotation-puzzle/generate/geometry';
import { pathFromPolygon, stageViewBox } from './svgHelpers';

type Props = {
  puzzle: AssemblyPuzzle;
};

export function PromptCard({ puzzle }: Props) {
  // Same px-per-unit as the option cards (their viewBox is the whole stage), but the
  // card is cropped to the target so it doesn't waste space.
  const { stage } = puzzle;
  const b = polygonBounds(puzzle.target.polygon);
  const side = Math.max(b.maxX - b.minX, b.maxY - b.minY) * 1.1;
  const ratio = side / (stage.side * 1.06); // stageViewBox pads 3% per side
  const viewBox = stageViewBox({ cx: (b.minX + b.maxX) / 2, cy: (b.minY + b.maxY) / 2, side: side / 1.06 });
  const size = `calc(var(--pa-slot, var(--svg-slot)) * ${ratio.toFixed(4)})`;
  return (
    <div className="relative rounded-2xl border-2 border-accent/40 bg-bg-card px-6 pb-4 pt-10 flex flex-col items-center min-w-[16rem]">
      <div className="absolute top-3 left-3 z-10 font-mono text-[11px] first-letter:uppercase text-accent">
        Mission · Target
      </div>
      <div className="absolute top-3 right-3 z-10 font-mono text-[11px] first-letter:uppercase text-text-dim">
        {puzzle.difficulty} · {puzzle.mode === 'strict' ? 'Strict 2D' : 'Mirror OK'} · {puzzle.pieceCount} parts
      </div>
      <div className="flex items-center justify-center text-text" style={{ width: size, height: size }}>
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full overflow-visible"
          aria-label="Target silhouette"
        >
          <path
            d={pathFromPolygon(puzzle.target.polygon)}
            fill="var(--accent)"
            fillOpacity={0.12}
            stroke="var(--accent)"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="mt-3 text-center font-mono text-[11px] first-letter:uppercase text-text-dim/80">
        Which option's pieces assemble into this shape? (same scale)
      </div>
    </div>
  );
}
