import { useEffect, useMemo, useRef, useState } from 'react';
import type { Polygon, Puzzle } from './types';
import { PlateDrawing, pathOf } from './Figures';
import { boundsOf, rotatePts, turnBack } from './generate';
import { centroidOf, polygonOf } from './generate/lattice';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const CYCLE_MS = 6400;

/** 0 → 1 → 0 over one cycle, with holds at both ends. */
function phase(ms: number): number {
  const t = (ms % CYCLE_MS) / CYCLE_MS;
  const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  if (t < 0.1) return 0;
  if (t < 0.5) return ease((t - 0.1) / 0.4);
  if (t < 0.68) return 1;
  if (t < 0.95) return 1 - ease((t - 0.68) / 0.27);
  return 0;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

type Track = { home: Polygon; c: { x: number; y: number }; signed: number; offset: { x: number; y: number } };

/**
 * The review's key teaching view: each piece of the answer starts outside the
 * gap at the angle shown on its card, turns back by the shortest way, then
 * slides into place. Two pieces go one after the other.
 */
export function FitReplay({ puzzle, reduced }: { puzzle: Puzzle; reduced: boolean }) {
  const answer = puzzle.options[puzzle.correctIndex]!;
  const [t, setT] = useState(reduced ? 1 : 0);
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

  const tracks = useMemo<Track[]>(() => {
    const targets = puzzle.parts.length ? puzzle.parts : [puzzle.gap];
    const out = puzzle.mouthOut;
    const perp = { x: -out.y, y: out.x };
    const { frame } = puzzle;
    const corners = [
      { x: frame.x, y: frame.y },
      { x: frame.x + frame.w, y: frame.y },
      { x: frame.x, y: frame.y + frame.h },
      { x: frame.x + frame.w, y: frame.y + frame.h },
    ];
    const frameOut = Math.max(...corners.map((p) => p.x * out.x + p.y * out.y));
    const gc = centroidOf(puzzle.gapPoly);
    return targets.map((tq, i) => {
      const home = polygonOf(tq);
      const c = centroidOf(home);
      const angle = answer.pieces[i]!.angle;
      const signed = angle <= 180 ? angle : angle - 360;
      const turned = rotatePts(home, signed, c);
      const inner = Math.min(...turned.map((p) => p.x * out.x + p.y * out.y));
      const d = frameOut - inner + 0.7;
      // Two pieces: spread them sideways so they don't start on top of each other.
      const side = targets.length > 1 ? Math.sign((c.x - gc.x) * perp.x + (c.y - gc.y) * perp.y || (i ? 1 : -1)) * 1.6 : 0;
      return { home, c, signed, offset: { x: out.x * d + perp.x * side, y: out.y * d + perp.y * side } };
    });
  }, [puzzle, answer]);

  const at = (tr: Track, e: number): Polygon => {
    const rot = clamp01(e / 0.55);
    const slide = clamp01((e - 0.45) / 0.55);
    const turned = rotatePts(tr.home, tr.signed * (1 - rot), tr.c);
    return turned.map((p) => ({ x: p.x + tr.offset.x * (1 - slide), y: p.y + tr.offset.y * (1 - slide) }));
  };

  const box = useMemo(() => {
    const polys: Polygon[] = [];
    const { frame } = puzzle;
    polys.push([
      { x: frame.x, y: frame.y },
      { x: frame.x + frame.w, y: frame.y + frame.h },
    ]);
    for (const tr of tracks) for (const e of [0, 0.2, 0.4, 0.5, 0.6, 0.8]) polys.push(at(tr, e));
    const b = boundsOf(polys);
    const side = Math.max(b.w, b.h) + 0.8;
    return { x: (b.minX + b.maxX) / 2 - side / 2, y: (b.minY + b.maxY) / 2 - side / 2, side };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks, puzzle]);

  const n = tracks.length;
  const shapes = tracks.map((tr, i) => at(tr, clamp01(t * n - i)));
  const active = Math.min(n - 1, Math.floor(t * n));
  const tb = turnBack(answer.pieces[active]!.angle);
  const doneDeg = Math.round(tb.deg * clamp01((clamp01(t * n - active)) / 0.55));

  return (
    <div className="rounded-xl border border-accent/30 bg-bg p-3">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="text-xs font-medium text-text">คำตอบ {LETTERS[puzzle.correctIndex]} ลงช่อง</div>
        <div className="font-mono text-[11px] text-accent tabular-nums">
          {n > 1 ? `ชิ้นที่ ${active + 1} · ` : ''}
          {tb.dir} {doneDeg}°
        </div>
      </div>
      <svg viewBox={`${box.x} ${box.y} ${box.side} ${box.side}`} className="w-full aspect-square block" role="img" aria-label="The answer turning into the gap">
        <PlateDrawing puzzle={puzzle} />
        {shapes.map((s, i) => (
          <path
            key={i}
            d={pathOf(s)}
            fill="var(--correct)"
            fillOpacity={0.55}
            stroke="var(--correct)"
            strokeWidth={1.5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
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
          aria-label="Fit progress"
        />
      </div>
      <p className="mt-1.5 text-[11px] text-text-dim leading-snug">
        {answer.pieces
          .map((p, i) => {
            const b = turnBack(p.angle);
            return `${n > 1 ? `ชิ้นที่ ${i + 1} ` : ''}หมุน${b.dir} ${b.deg}°`;
          })
          .join(' · ')}{' '}
        แล้วเลื่อนเข้าช่อง — หมุนอย่างเดียว ไม่พลิก
      </p>
    </div>
  );
}
