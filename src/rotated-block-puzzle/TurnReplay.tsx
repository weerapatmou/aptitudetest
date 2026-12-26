import { useEffect, useMemo, useRef, useState } from 'react';
import type { Puzzle } from './types';
import { ArmFigure } from './ArmFigure';
import { boundingRadius } from './generate/render';
import { AXIS_NAME } from './generate';
import { DEG, quatAxisAngle, quatMul } from './generate/vec';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const CYCLE_MS = 5200;

/** Ease in/out with holds: 0 → 1 → 0 over one cycle. */
function phase(ms: number): number {
  const t = (ms % CYCLE_MS) / CYCLE_MS;
  const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  if (t < 0.12) return 0;
  if (t < 0.45) return ease((t - 0.12) / 0.33);
  if (t < 0.62) return 1;
  if (t < 0.95) return 1 - ease((t - 0.62) / 0.33);
  return 0;
}

/**
 * The review's key teaching view: the reference turning into the answer along
 * the actual rotation, with the rotation axis drawn as a dashed line.
 */
export function TurnReplay({ puzzle, reduced }: { puzzle: Puzzle; reduced: boolean }) {
  const answer = puzzle.options[puzzle.correctIndex]!;
  const { axis, angleDeg, axisKind } = answer.turn;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(!reduced);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const base = performance.now() - (startRef.current ?? 0);
    const tick = (now: number) => {
      startRef.current = now - base;
      setT(phase(now - base));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const pose = useMemo(
    () => quatMul(quatAxisAngle(axis, angleDeg * DEG * t), puzzle.reference.pose),
    [axis, angleDeg, t, puzzle.reference.pose],
  );
  const extent = useMemo(() => boundingRadius(puzzle.reference.cells), [puzzle.reference.cells]);

  return (
    <div className="rounded-xl border border-accent/30 bg-bg p-3">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="text-xs font-medium text-text">ต้นแบบ → คำตอบ {LETTERS[puzzle.correctIndex]}</div>
        <div className="font-mono text-[11px] text-accent tabular-nums">{Math.round(angleDeg * t)}°</div>
      </div>
      <ArmFigure
        cells={puzzle.reference.cells}
        pose={pose}
        extent={extent}
        centre="centroid"
        tones="continuous"
        axis={axis}
        className="w-full aspect-square block"
        ariaLabel="Reference turning into the answer"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="shrink-0 px-2.5 py-1 rounded-md border border-border text-[11px] font-mono text-text-dim hover:text-text hover:bg-bg-card-hover"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? 'หยุด' : 'เล่น'}
        </button>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(t * 1000)}
          onChange={(e) => {
            setPlaying(false);
            setT(Number(e.target.value) / 1000);
          }}
          className="w-full accent-[var(--color-accent)]"
          aria-label="Rotation progress"
        />
      </div>
      <p className="mt-1.5 text-[11px] text-text-dim leading-snug">
        หมุน {Math.round(angleDeg)}° รอบ{AXIS_NAME[axisKind]} (เส้นประ)
      </p>
    </div>
  );
}
