import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import clsx from 'clsx';
import type { AssemblyPuzzle } from './types';
import { lerpPose, polyPath, poseAttr, stageViewBox } from './draw';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const FLY_SEC = 1.1;
const STAGGER_SEC = 0.18;

/**
 * Review animation: the chosen set's pieces fly from where they lie in the
 * option card into their places on the target. The answer closes up with no
 * gap; a wrong set ends with its near-miss piece outlined in red, the
 * triangles it leaves empty hatched red and the ones that stick out orange.
 */
export function AssemblyReplay({
  puzzle,
  initial,
  reduced,
}: {
  puzzle: AssemblyPuzzle;
  initial: number;
  reduced: boolean;
}) {
  const [shown, setShown] = useState(initial);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(reduced);
  const refs = useRef<Array<SVGPathElement | null>>([]);
  const option = puzzle.options[shown]!;
  const n = option.pieces.length;

  useEffect(() => setShown(initial), [initial]);

  useLayoutEffect(() => {
    const pieces = option.pieces;
    const write = (t: number) =>
      pieces.forEach((p, i) => {
        const local = Math.max(0, Math.min(1, (t * (FLY_SEC + STAGGER_SEC * (n - 1)) - i * STAGGER_SEC) / FLY_SEC));
        const e = local < 0.5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;
        refs.current[i]?.setAttribute('transform', poseAttr(lerpPose(p.scatter, p.fit, e)));
      });
    if (reduced) {
      write(1);
      setDone(true);
      return;
    }
    setDone(false);
    write(0);
    const c = animate(0, 1, {
      duration: FLY_SEC + STAGGER_SEC * (n - 1),
      delay: 0.25,
      ease: 'linear',
      onUpdate: write,
      onComplete: () => setDone(true),
    });
    return () => c.stop();
  }, [option, n, reduced, run]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1 flex-wrap">
        {puzzle.options.map((o, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setShown(i);
              setRun((r) => r + 1);
            }}
            aria-pressed={shown === i}
            className={clsx(
              'w-8 h-8 rounded-lg font-mono text-xs font-semibold border transition',
              shown === i
                ? o.isCorrect
                  ? 'bg-correct text-bg border-correct'
                  : 'bg-wrong text-bg border-wrong'
                : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
            )}
          >
            {LETTERS[i]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="ml-auto rounded-md border border-accent/40 bg-accent/5 px-2.5 py-1 text-[11px] font-mono text-accent hover:bg-accent/15 transition"
        >
          เล่นอีกครั้ง
        </button>
      </div>
      <svg
        viewBox={stageViewBox(puzzle.stageHalf)}
        className="w-full aspect-square block rounded-xl border border-border bg-bg"
        role="img"
        aria-label={`Assembly of option ${LETTERS[shown]}`}
      >
        <path
          d={polyPath(puzzle.target.outline)}
          fill="var(--accent)"
          fillOpacity={0.06}
          stroke="var(--accent)"
          strokeWidth={1.6}
          strokeDasharray="5 4"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {done &&
          option.gaps.map((g, i) => (
            <path key={`g${i}`} data-gap="" d={polyPath(g)} fill="var(--wrong)" fillOpacity={0.35} />
          ))}
        {option.pieces.map((p, i) => {
          const bad = p.fault !== null;
          return (
            <path
              key={`${shown}-${i}`}
              data-piece={i}
              data-fault={bad ? p.fault! : undefined}
              ref={(el) => {
                refs.current[i] = el;
              }}
              d={polyPath(p.local)}
              transform={poseAttr(reduced ? p.fit : p.scatter)}
              fill={bad ? 'var(--accent-warm)' : option.isCorrect ? 'var(--correct)' : 'var(--accent)'}
              fillOpacity={bad ? 0.35 : 0.22}
              stroke={bad ? 'var(--wrong)' : option.isCorrect ? 'var(--correct)' : 'var(--accent)'}
              strokeWidth={bad ? 2.4 : 1.4}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          );
        })}
        {done &&
          option.overflow.map((g, i) => (
            <path
              key={`o${i}`}
              data-overflow=""
              d={polyPath(g)}
              fill="var(--accent-warm)"
              fillOpacity={0.55}
              stroke="var(--wrong)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
      </svg>
      <p className={clsx('text-xs leading-snug', option.isCorrect ? 'text-correct' : 'text-wrong')}>
        <span className="font-mono font-semibold mr-1">{LETTERS[shown]}</span>
        {option.explanation}
      </p>
    </div>
  );
}
