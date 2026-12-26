import { useMemo } from 'react';
import clsx from 'clsx';
import type { HiddenQuestion, SimpleShape } from './types';
import { FIGURE_SIZE, FIGURE_VIEWBOX } from './generate/buildComplexFigure';
import { bestPartialPlacement } from './generate/verify';
import { LABELS } from './generate';
import { STROKE, shapeToPath } from './ShapeLegend';

type Props = {
  question: HiddenQuestion;
  qIdx: number;
  shapes: SimpleShape[];
  answer: number;
  submitted: boolean;
  onPick: (labelIdx: number) => void;
};

export function ComplexFigureCard({ question, qIdx, shapes, answer, submitted, onPick }: Props) {
  const { complexFigure: fig, correctIndex } = question;
  const isAnswered = answer !== -1;
  const isWrong = submitted && isAnswered && answer !== correctIndex;
  const nCorrect = fig.answerPoints.length;

  // Review: where the wrongly picked shape comes closest to fitting.
  const nearMiss = useMemo(
    () => (isWrong ? bestPartialPlacement(shapes[answer]!.def.points, fig.segments) : null),
    [isWrong, shapes, answer, fig.segments],
  );
  const showDecoy = submitted && fig.decoy && fig.decoy.shapeIndex !== answer;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-bg-card p-2 md:p-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-text-dim/60">
        <span>{qIdx + 1}.</span>
      </div>

      <div className="flex items-center justify-center bg-bg rounded-lg border border-border/50 p-1 md:p-2">
        <svg
          viewBox={FIGURE_VIEWBOX}
          className="block"
          style={{ width: `calc(var(--hf-u) * ${FIGURE_SIZE})`, height: `calc(var(--hf-u) * ${FIGURE_SIZE})` }}
          aria-label={`Complex figure ${qIdx + 1}`}
        >
          {submitted && (
            <path
              data-review
              d={shapeToPath(fig.answerPoints)}
              fill="var(--color-accent-warm)"
              fillOpacity={0.18}
              stroke="none"
            />
          )}
          <g className="text-text" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round">
            {fig.segments.map((s, i) => (
              <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />
            ))}
          </g>
          {submitted && (
            <path
              data-review
              d={shapeToPath(fig.answerPoints)}
              fill="none"
              stroke="var(--color-accent-warm)"
              strokeWidth={STROKE * 1.7}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {nearMiss && (
            <g data-review stroke="var(--color-wrong)" strokeWidth={STROKE * 1.3} strokeLinecap="round" fill="none">
              {nearMiss.points.map((p, i) => {
                const q = nearMiss.points[(i + 1) % nearMiss.points.length]!;
                const present = nearMiss.present[i];
                return (
                  <line
                    key={i}
                    x1={p[0]}
                    y1={p[1]}
                    x2={q[0]}
                    y2={q[1]}
                    strokeDasharray={present ? undefined : '4 3'}
                    opacity={present ? 0.75 : 1}
                  />
                );
              })}
            </g>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-center gap-0.5 sm:gap-1 md:gap-1.5 flex-wrap">
        {LABELS.map((label, i) => {
          const isSelected = answer === i;
          const isCorrect = submitted && i === correctIndex;
          const wrongPick = submitted && isSelected && i !== correctIndex;
          return (
            <button
              key={label}
              onClick={() => !submitted && onPick(i)}
              disabled={submitted}
              aria-label={`Answer ${label}`}
              aria-pressed={isSelected}
              className={clsx(
                'w-7 h-7 md:w-8 md:h-8 rounded-lg font-mono text-xs font-semibold transition border',
                isCorrect
                  ? 'bg-correct/20 border-correct text-correct'
                  : wrongPick
                    ? 'bg-wrong/20 border-wrong text-wrong'
                    : isSelected
                      ? 'bg-accent text-bg border-accent'
                      : submitted
                        ? 'border-border text-text-dim/40 bg-bg cursor-not-allowed'
                        : 'border-border text-text-dim hover:bg-bg-card-hover hover:text-text hover:border-accent/50',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {submitted && (
        <div className="text-[11px] leading-snug text-text-dim space-y-0.5" role="note">
          {!isAnswered && (
            <p>
              Answer <span className="font-semibold text-correct">{LABELS[correctIndex]}</span>: all {nCorrect} edges
              are drawn here (orange), same size and angle.
            </p>
          )}
          {isAnswered && !isWrong && (
            <p>
              <span className="font-semibold text-correct">{LABELS[correctIndex]}</span> — all {nCorrect} edges are
              drawn here (orange).
            </p>
          )}
          {isWrong && nearMiss && (
            <p>
              <span className="font-semibold text-wrong">{LABELS[answer]}</span>:{' '}
              {nearMiss.presentCount === 0
                ? 'none of its edges line up anywhere.'
                : `at best ${nearMiss.presentCount} of ${nearMiss.points.length} edges line up (red); dashed = missing.`}{' '}
              Answer <span className="font-semibold text-correct">{LABELS[correctIndex]}</span> (orange).
            </p>
          )}
          {showDecoy && (
            <p className="text-text-dim/70">
              Decoy: {LABELS[fig.decoy!.shapeIndex]} has {fig.decoy!.drawnEdges} of {fig.decoy!.points.length} edges.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
