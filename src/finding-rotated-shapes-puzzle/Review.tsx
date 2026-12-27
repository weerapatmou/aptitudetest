import { useEffect, useId, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { ShapeFigure, pointsAttr } from './ShapeFigure';
import { drawnOutline } from './generate';
import { place } from './generate/fit';
import { outcomeOf } from './score';
import type { Candidate, Outcome, Puzzle } from './types';

const CYCLE_MS = 5200;

/** Ease in/out with holds: 0 → 1 → hold → back to 0 over one cycle. */
function phase(ms: number): number {
  const t = (ms % CYCLE_MS) / CYCLE_MS;
  const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  if (t < 0.1) return 0;
  if (t < 0.5) return ease((t - 0.1) / 0.4);
  if (t < 0.8) return 1;
  if (t < 0.95) return 1 - ease((t - 0.8) / 0.15);
  return 0;
}

const dirOf = (deg: number) => (deg >= 0 ? 'ตามเข็มนาฬิกา' : 'ทวนเข็มนาฬิกา');
const turnText = (deg: number) => `${dirOf(deg)} ${Math.round(Math.abs(deg))}°`;

/** One-line reason for a candidate, prefixed by how the mark scored. */
export function reasonFor(c: Candidate, outcome: Outcome): string {
  const what =
    c.kind === 'match'
      ? `รูปเดิม หมุน${turnText(c.turn)} แล้วทับต้นแบบพอดี`
      : c.kind === 'mirror'
        ? 'ภาพกลับด้าน — ต้องพลิกข้ามเส้นประก่อน หมุนอย่างเดียวไม่มีทางทับ'
        : c.kind === 'corner'
          ? 'มุมหนึ่งถูกเลื่อน (สีแดง) — หมุนให้ตรงแล้วมุมนั้นยังไม่ทับ'
          : 'ด้านหนึ่งถูกเลื่อน (สีแดง) — หมุนให้ตรงแล้วด้านนั้นยังไม่ทับ';
  const head: Record<Outcome, string> = {
    hit: 'กาถูก',
    miss: 'ตกหล่น ควรกา',
    'false-alarm': 'กาผิด',
    'correct-rejection': 'ไม่กา ถูกแล้ว',
  };
  return `${head[outcome]}: ${what}`;
}

/**
 * The review's teaching view for one candidate, on the row's scale:
 *  - match: the reference turns by the solved angle and lands exactly on it;
 *  - corner / edge: the reference turns by the solved angle, everything but
 *    the moved corner or edge lands; the mismatch is drawn in red with an
 *    arrow from where it should be;
 *  - mirror: the reference turns, then flips over the dashed axis — only the
 *    flip makes it land.
 */
export function TurnOverlay({ puzzle, candidate, number, reduced }: { puzzle: Puzzle; candidate: Candidate; number: number; reduced: boolean }) {
  const [t, setT] = useState(reduced ? 1 : 0);
  const [playing, setPlaying] = useState(!reduced);
  const clockRef = useRef(0);
  const arrowId = `frs-arrow-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  // Restart for each newly reviewed candidate.
  useEffect(() => {
    clockRef.current = 0;
    setT(reduced ? 1 : 0);
    setPlaying(!reduced);
  }, [candidate, reduced]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const base = performance.now() - clockRef.current;
    const tick = (now: number) => {
      clockRef.current = now - base;
      setT(phase(now - base));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, candidate]);

  const target = useMemo(() => drawnOutline(candidate), [candidate]);
  const half = puzzle.half;
  const isMirror = candidate.kind === 'mirror';
  const isEdit = candidate.kind === 'corner' || candidate.kind === 'edge';

  const ghost = useMemo(() => {
    if (!isMirror) return place(puzzle.reference, puzzle.centre, candidate.turn * t);
    // Turn by −θ in the first half, then flip x → −x about the vertical axis.
    const turnT = Math.min(1, t * 2);
    const flipT = Math.max(0, t * 2 - 1);
    const sx = Math.cos(Math.PI * flipT);
    return place(puzzle.reference, puzzle.centre, -candidate.turn * turnT).map((p) => ({ x: p.x * sx, y: p.y }));
  }, [isMirror, puzzle.reference, puzzle.centre, candidate.turn, t]);

  // Where the moved corners should be (the reference, fully turned).
  const solved = useMemo(() => place(puzzle.reference, puzzle.centre, candidate.turn), [puzzle.reference, puzzle.centre, candidate.turn]);
  const n = target.length;
  const redEdges = isEdit
    ? Array.from({ length: n }, (_, i) => i).filter((i) => candidate.changed.includes(i) || candidate.changed.includes((i + 1) % n))
    : [];
  const showMismatch = isEdit && t > 0.6;
  const dash = half / 18;

  const caption = isMirror
    ? `หมุนต้นแบบ${turnText(-candidate.turn)} แล้วพลิกข้ามเส้นประ จึงทับรูป ${number} — ต้องพลิก จึงไม่ใช่การหมุน`
    : isEdit
      ? `หมุนต้นแบบ${turnText(candidate.turn)} ให้ส่วนอื่นทับกัน — ${candidate.kind === 'corner' ? 'มุม' : 'ด้าน'}สีแดงไม่ทับ (ลูกศร: ควรอยู่ตรงไหน)`
      : `หมุนต้นแบบ${turnText(candidate.turn)} → ทับรูป ${number} พอดี`;

  return (
    <div className="rounded-xl border border-accent/30 bg-bg p-3" data-frs-review>
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="text-xs font-medium text-text">ต้นแบบ → รูป {number}</div>
        <div className="font-mono text-[11px] text-accent tabular-nums">
          {isMirror ? (t < 0.5 ? `หมุน ${Math.round(Math.abs(candidate.turn) * Math.min(1, t * 2))}°` : 'พลิก') : `${Math.round(Math.abs(candidate.turn) * t)}°`}
        </div>
      </div>
      <ShapeFigure points={target} half={half} faded className="block w-full aspect-square" ariaLabel={`Candidate ${number} with the reference laid over it`}>
        {isMirror && (
          <line
            x1={0}
            y1={-half}
            x2={0}
            y2={half}
            stroke="var(--color-wrong)"
            strokeWidth={2}
            strokeDasharray={`${dash} ${dash * 0.7}`}
            vectorEffect="non-scaling-stroke"
            opacity={t > 0.4 ? 1 : 0.35}
          />
        )}
        <polygon
          points={pointsAttr(ghost)}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={2.5}
          strokeDasharray={`${dash} ${dash * 0.6}`}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {showMismatch &&
          redEdges.map((i) => {
            const a = target[i]!;
            const b = target[(i + 1) % n]!;
            return (
              <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--color-wrong)" strokeWidth={3.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            );
          })}
        {showMismatch &&
          candidate.changed.map((i) => {
            const from = solved[i]!;
            const to = target[i]!;
            return (
              <g key={`m${i}`}>
                <circle cx={to.x} cy={to.y} r={half / 22} fill="var(--color-wrong)" />
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--color-wrong)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" markerEnd={`url(#${arrowId})`} />
                <circle cx={from.x} cy={from.y} r={half / 30} fill="none" stroke="var(--color-wrong)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        <defs>
          <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-wrong)" />
          </marker>
        </defs>
      </ShapeFigure>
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
          aria-label="Animation progress"
        />
      </div>
      <p className="mt-1.5 text-[11px] text-text-dim leading-snug">{caption}</p>
    </div>
  );
}

/** Review of a checked row: the teaching overlay for the focused candidate and one reason per candidate. */
export function RowReview({
  puzzle,
  marks,
  focus,
  onFocus,
  reduced,
}: {
  puzzle: Puzzle;
  marks: ReadonlyArray<boolean>;
  focus: number;
  onFocus: (i: number) => void;
  reduced: boolean;
}) {
  const c = puzzle.candidates[focus]!;
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[220px_1fr]">
      <div className="max-w-[240px] w-full mx-auto md:mx-0">
        <TurnOverlay puzzle={puzzle} candidate={c} number={focus + 1} reduced={reduced} />
      </div>
      <div className="min-w-0">
        <p className="mb-2 text-[11px] text-text-dim">แตะรูปในแถวหรือในรายการเพื่อดูการซ้อนทับ · เส้นประสีน้ำเงิน = ต้นแบบ</p>
        <ul className="grid gap-1 text-xs lg:grid-cols-2">
          {puzzle.candidates.map((cand, i) => {
            const o = outcomeOf(cand.isMatch, !!marks[i]);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => onFocus(i)}
                  className={clsx(
                    'w-full text-left rounded-md border px-2 py-1 leading-snug transition',
                    i === focus && 'ring-1 ring-accent/60',
                    o === 'hit' && 'border-correct/30 bg-correct/5 text-text',
                    o === 'miss' && 'border-correct/40 border-dashed text-text',
                    o === 'false-alarm' && 'border-wrong/30 bg-wrong/5 text-text',
                    o === 'correct-rejection' && 'border-border text-text-dim',
                  )}
                >
                  <span className={clsx('font-mono font-semibold mr-1.5', cand.isMatch ? 'text-correct' : o === 'false-alarm' ? 'text-wrong' : '')}>
                    {i + 1}
                  </span>
                  {reasonFor(cand, o)}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
