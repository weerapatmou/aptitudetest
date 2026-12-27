import type { AssemblyPuzzle } from './types';
import { polyPath, stageViewBox } from './draw';

/** The target silhouette, drawn at the same px-per-unit as the option cards. */
export function TargetCard({ puzzle }: { puzzle: AssemblyPuzzle }) {
  return (
    <div className="relative rounded-2xl border-2 border-accent/50 bg-accent/5 p-1.5">
      <span className="absolute top-1.5 left-2.5 z-10 font-mono text-[11px] text-accent">เป้าหมาย · Target</span>
      <svg
        data-pa-card="target"
        viewBox={stageViewBox(puzzle.stageHalf)}
        className="w-full aspect-square block mt-4"
        role="img"
        aria-label="Target shape"
      >
        <path
          d={polyPath(puzzle.target.outline)}
          fill="var(--accent)"
          fillOpacity={0.2}
          stroke="var(--accent)"
          strokeWidth={1.8}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
