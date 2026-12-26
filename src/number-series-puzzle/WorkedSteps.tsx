import clsx from 'clsx';
import { Fragment, useEffect, useRef } from 'react';
import type { SeriesQuestion } from './types';
import { fmtNum } from './types';

/**
 * The review's worked example: the item's own numbers with the step between
 * each pair (+7, ×2, …), an optional note under each step (3², 5 + 8), and a
 * second row showing how the steps themselves change. Interleaved patterns
 * get one row per lane. The blank is filled in and highlighted.
 */
export function WorkedSteps({ question }: { question: SeriesQuestion }) {
  const { pattern, missingIndex } = question;
  if (pattern.lanes) {
    return (
      <div className="space-y-2">
        {pattern.lanes.map((lane) => (
          <div key={lane.label}>
            <div className="font-mono text-[11px] text-text-dim mb-1">{lane.label}</div>
            <StepRow
              values={lane.indices.map((i) => pattern.terms[i]!)}
              blankAt={lane.indices.indexOf(missingIndex)}
              steps={lane.steps}
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <StepRow
      values={pattern.terms}
      blankAt={missingIndex}
      steps={pattern.steps}
      notes={pattern.stepNotes}
      layer2={pattern.layer2}
    />
  );
}

function StepRow({
  values,
  blankAt,
  steps,
  notes,
  layer2,
}: {
  values: number[];
  blankAt: number;
  steps: string[];
  notes?: string[];
  layer2?: { label: string; steps: string[] };
}) {
  const cols = values.length * 2 - 1;
  const hasNotes = !!notes?.some((x) => x);
  const scroller = useRef<HTMLDivElement>(null);
  // On narrow screens the row scrolls sideways; bring the answer into view.
  useEffect(() => {
    const box = scroller.current;
    const cell = box?.querySelector<HTMLElement>('[data-blank]');
    if (!box || !cell || box.scrollWidth <= box.clientWidth) return;
    box.scrollLeft = Math.max(0, cell.offsetLeft + cell.offsetWidth - box.clientWidth + 8);
  }, [blankAt, values]);
  return (
    <div ref={scroller} className="relative overflow-x-auto pb-1">
      <div
        className="inline-grid items-center gap-x-1 gap-y-1"
        style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}
      >
        {values.map((v, i) => (
          <Fragment key={`t${i}`}>
            <div
              data-blank={i === blankAt ? '' : undefined}
              className={clsx(
                'min-w-[2.25rem] sm:min-w-[2.5rem] h-9 px-1.5 sm:px-2 rounded-md border flex items-center justify-center font-mono tabular-nums text-sm',
                i === blankAt
                  ? 'border-correct bg-correct/10 text-correct font-semibold'
                  : 'border-border bg-bg text-text',
              )}
              style={{ gridColumn: i * 2 + 1, gridRow: 1 }}
            >
              {fmtNum(v)}
            </div>
            {i < values.length - 1 && (
              <div
                className={clsx(
                  'px-0.5 sm:px-1 text-center font-mono text-xs whitespace-nowrap',
                  i === blankAt || i + 1 === blankAt ? 'text-correct' : 'text-accent',
                )}
                style={{ gridColumn: i * 2 + 2, gridRow: 1 }}
              >
                {steps[i] || '→'}
              </div>
            )}
            {hasNotes && i < values.length - 1 && (
              <div
                className="px-1 text-center font-mono text-[10px] text-text-dim whitespace-nowrap"
                style={{ gridColumn: i * 2 + 2, gridRow: 2 }}
              >
                {notes![i]}
              </div>
            )}
          </Fragment>
        ))}
        {layer2 && (
          <>
            {layer2.steps.map((s, j) => (
              <div
                key={`l2${j}`}
                className="text-center font-mono text-[11px] text-text-dim whitespace-nowrap"
                style={{ gridColumn: j * 2 + 3, gridRow: hasNotes ? 3 : 2 }}
              >
                {s}
              </div>
            ))}
          </>
        )}
      </div>
      {layer2 && (
        <div className="mt-1 font-mono text-[10px] text-text-dim/80">
          Bottom row ({layer2.label}): how each step differs from the one before it.
        </div>
      )}
    </div>
  );
}
