import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import type { Puzzle } from './types';
import { ArmFigure } from './ArmFigure';
import { boundingRadius } from './generate/render';
import { DEG, QUAT_ID, matApply, quatAxisAngle, quatMul, quatNormalize, quatToMat, type Quat } from './generate/vec';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

/**
 * Drag-to-inspect: the reference and one option side by side, both starting
 * in the reference's pose and turning together. The answer lines up with the
 * reference from every angle; a mirror-family option is drawn as the
 * reference's reflection (plane shown), a structural one shows its changed arm.
 */
export function Inspector({ puzzle, onClose }: { puzzle: Puzzle | null; onClose: () => void }) {
  const [drag, setDrag] = useState<Quat>(QUAT_ID);
  const [idx, setIdx] = useState(0);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!puzzle) return;
    setDrag(QUAT_ID);
    setIdx(puzzle.correctIndex);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [puzzle, onClose]);

  const extent = useMemo(
    () => (puzzle ? Math.max(...[puzzle.reference, ...puzzle.options].map((f) => boundingRadius(f.cells))) : 1),
    [puzzle],
  );

  const turn = useCallback((dx: number, dy: number) => {
    setDrag((q) =>
      quatNormalize(quatMul(quatAxisAngle([1, 0, 0], dy * 0.6 * DEG), quatMul(quatAxisAngle([0, 1, 0], dx * 0.6 * DEG), q))),
    );
  }, []);

  if (!puzzle) return null;
  const opt = puzzle.options[idx]!;
  const pose = quatMul(drag, puzzle.reference.pose);
  const mirrored = opt.family === 'M';
  // Mirror-family cells are the reference's reflected in x = 0: in this pose the plane's normal is pose · e_x.
  const mirrorNormal = mirrored ? matApply(quatToMat(pose), [1, 0, 0]) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-text/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rb-inspect-title"
    >
      <div
        className="max-w-2xl w-full max-h-full overflow-auto rounded-2xl border border-border-strong bg-bg-card p-4 md:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-1">
          <h2 id="rb-inspect-title" className="text-base font-medium">
            ตรวจดูแบบ 3 มิติ <span className="text-text-dim font-normal text-sm">(Inspect in 3D)</span>
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-text-dim hover:text-text px-2 py-1 rounded-md hover:bg-bg-card-hover"
          >
            ✕
          </button>
        </div>
        <p className="text-xs text-text-dim mb-3 leading-relaxed">
          ลากเพื่อหมุนทั้งสองรูปพร้อมกัน ตัวเลือกถูกวางในท่าเดียวกับต้นแบบ — คำตอบที่ถูกจะทับกับต้นแบบทุกมุม
          ภาพกระจกจะสะท้อนผ่านระนาบเส้นประ ส่วนที่ต่างจะเป็นสีส้ม
        </p>
        <div
          className="grid grid-cols-2 gap-3 touch-none select-none cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            last.current = { x: e.clientX, y: e.clientY };
            (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!last.current) return;
            turn(e.clientX - last.current.x, e.clientY - last.current.y);
            last.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
        >
          <Pane label="ต้นแบบ (Reference)" tone="accent">
            <ArmFigure
              cells={puzzle.reference.cells}
              pose={pose}
              extent={extent}
              centre="centroid"
              tones="continuous"
              className="w-full h-full"
              ariaLabel="Reference"
            />
          </Pane>
          <Pane label={opt.isCorrect ? `${LETTERS[idx]} ✓ คำตอบ` : `${LETTERS[idx]} ✗`} tone={opt.isCorrect ? 'correct' : 'wrong'}>
            <ArmFigure
              cells={opt.cells}
              pose={pose}
              extent={extent}
              centre="centroid"
              tones="continuous"
              highlight={opt.changed}
              mirrorNormal={mirrorNormal}
              className="w-full h-full"
              ariaLabel={`Option ${LETTERS[idx]}`}
            />
          </Pane>
        </div>
        <p className="mt-2 text-xs text-text-dim min-h-[2.5em]">{opt.explanation}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          {puzzle.options.map((o, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              aria-label={`Compare option ${LETTERS[i]}`}
              className={clsx(
                'w-9 h-9 rounded-lg border font-mono text-xs transition',
                i === idx ? 'border-accent text-accent bg-accent/10' : 'border-border text-text-dim hover:bg-bg-card-hover',
                o.isCorrect && i !== idx && 'border-correct/50 text-correct',
              )}
            >
              {LETTERS[i]}
            </button>
          ))}
          <span className="w-3" />
          <Nudge label="◀" title="Turn left" onClick={() => turn(-75, 0)} />
          <Nudge label="▶" title="Turn right" onClick={() => turn(75, 0)} />
          <Nudge label="▲" title="Tilt up" onClick={() => turn(0, -75)} />
          <Nudge label="▼" title="Tilt down" onClick={() => turn(0, 75)} />
          <button
            onClick={() => setDrag(QUAT_ID)}
            className="px-3 h-9 rounded-lg border border-border text-xs text-text-dim hover:text-text hover:bg-bg-card-hover"
          >
            รีเซ็ต
          </button>
        </div>
      </div>
    </div>
  );
}

function Pane({ label, tone, children }: { label: string; tone: 'accent' | 'correct' | 'wrong'; children: React.ReactNode }) {
  return (
    <div
      className={clsx(
        'rounded-xl border bg-bg p-2',
        tone === 'accent' && 'border-accent/40',
        tone === 'correct' && 'border-correct/50',
        tone === 'wrong' && 'border-wrong/50',
      )}
    >
      <div
        className={clsx(
          'font-mono text-[11px] mb-1 text-center',
          tone === 'accent' && 'text-accent',
          tone === 'correct' && 'text-correct',
          tone === 'wrong' && 'text-wrong',
        )}
      >
        {label}
      </div>
      <div className="w-full aspect-square">{children}</div>
    </div>
  );
}

function Nudge({ label, title, onClick }: { label: string; title: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className="w-9 h-9 rounded-lg border border-border text-text-dim hover:text-text hover:bg-bg-card-hover transition"
    >
      {label}
    </button>
  );
}
