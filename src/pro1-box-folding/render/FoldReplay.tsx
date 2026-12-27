import { useEffect, useMemo, useRef, useState } from 'react';
import { axisAngle, cross, mulMV, sub, type M3, type V3 } from '@/net-folding/geom/vec';
import { foldedCorners, makeFolding } from '../generate/net';
import type { BoxItem } from '../types';
import { depth, facing, project, type Pt } from './camera';
import { netAnchor, type NetHighlight } from './NetDrawing';
import { EDGE, FACE_FILL, HILITE, Ink } from './Ink';

const DURATION_MS = 3800;
/** Share of the replay spent folding; the rest turns the cube into the answer's pose. */
const FOLD_SHARE = 0.62;

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** Axis and angle of a rotation matrix (for turning the folded cube smoothly into a pose). */
export function axisAngleOf(m: M3): { axis: V3; angle: number } {
  const tr = m[0][0] + m[1][1] + m[2][2];
  const c = Math.max(-1, Math.min(1, (tr - 1) / 2));
  const angle = Math.acos(c);
  if (angle < 1e-6) return { axis: [0, 0, 1], angle: 0 };
  if (Math.PI - angle < 1e-6) {
    // 180°: axis from the symmetric part.
    const d = [0, 1, 2].map((i) => Math.sqrt(Math.max(0, (m[i]![i]! + 1) / 2)));
    const k = d.indexOf(Math.max(...d));
    const axis = [0, 0, 0] as V3;
    axis[k] = d[k]!;
    for (let j = 0; j < 3; j++) if (j !== k) axis[j] = m[k]![j]! / (2 * d[k]!);
    return { axis, angle };
  }
  const s = 2 * Math.sin(angle);
  return { axis: [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s], angle };
}

export type Frame = { cell: number; pts: Pt[]; front: boolean; light: number; z: number }[];

/** Fold-replay frames for an item: frameAt(t), t in [0, 1], plus bounds over the whole replay. */
export function makeFoldFrames(item: BoxItem) {
  const folding = makeFolding(item.layout.cells);
  const pose = item.options[item.correctIndex]!.pose;
  const { axis, angle } = axisAngleOf(pose);
  const frameAt = (t: number): Frame => {
    const f = ease(Math.min(1, t / FOLD_SHARE));
    const s = ease(Math.max(0, (t - FOLD_SHARE) / (1 - FOLD_SHARE)));
    const R = axisAngle(axis, s * angle);
    const cells = foldedCorners(item.layout, folding, f).map((cs) => cs.map((p) => mulMV(R, p)));
    return cells
      .map((cs, cell) => {
        // Corners are TL, TR, BR, BL of the flat square: outward = (BL−TL)×(TR−TL).
        const n = cross(sub(cs[3]!, cs[0]!), sub(cs[1]!, cs[0]!));
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        const fc = facing([n[0] / l, n[1] / l, n[2] / l]);
        const c: V3 = [0, 1, 2].map((k) => cs.reduce((a, p) => a + p[k]!, 0) / 4) as V3;
        return { cell, pts: cs.map(project), front: fc > 0.02, light: fc, z: depth(c) };
      })
      .sort((a, b) => a.z - b.z);
  };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i <= 40; i++)
    for (const c of frameAt(i / 40))
      for (const [x, y] of c.pts) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
  return { frameAt, bounds: { minX, minY, maxX, maxY } };
}

export const useFoldFrames = (item: BoxItem) => useMemo(() => makeFoldFrames(item), [item]);

/**
 * The net folding into the cube, then the cube turning into the answer's
 * pose (ends exactly on the answer drawing). Highlighted net edges travel
 * with their squares, so the two halves of the deciding edge visibly meet.
 */
export function FoldReplay({
  item,
  highlight,
  autoPlay,
  className,
}: {
  item: BoxItem;
  highlight?: NetHighlight | null;
  autoPlay?: boolean;
  className?: string;
}) {
  const { frameAt, bounds } = useFoldFrames(item);
  const [t, setT] = useState(autoPlay ? 0 : 1);
  const [playing, setPlaying] = useState(!!autoPlay);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      setT(1);
      setPlaying(false);
      return;
    }
    let start: number | null = null;
    const from = t >= 1 ? 0 : t;
    const step = (now: number) => {
      if (start === null) start = now;
      const nt = Math.min(1, from + (now - start) / DURATION_MS);
      setT(nt);
      if (nt < 1) raf.current = window.requestAnimationFrame(step);
      else setPlaying(false);
    };
    raf.current = window.requestAnimationFrame(step);
    return () => {
      if (raf.current !== null) window.cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const K = 46;
  const pad = 8;
  const W = (bounds.maxX - bounds.minX) * K + 2 * pad;
  const H = (bounds.maxY - bounds.minY) * K + 2 * pad;
  const px = ([x, y]: Pt): Pt => [(x - bounds.minX) * K + pad, (y - bounds.minY) * K + pad];
  const frame = frameAt(t);
  // Zoom to this frame: the flat net fills the box, and so does the closed cube.
  const all = frame.flatMap((c) => c.pts.map(px));
  const fx0 = Math.min(...all.map((p) => p[0]));
  const fx1 = Math.max(...all.map((p) => p[0]));
  const fy0 = Math.min(...all.map((p) => p[1]));
  const fy1 = Math.max(...all.map((p) => p[1]));
  const z = Math.min(2.4, W / (fx1 - fx0 + 2 * pad), H / (fy1 - fy0 + 2 * pad));
  const vw = W / z;
  const vh = H / z;
  const vx = (fx0 + fx1) / 2 - vw / 2;
  const vy = (fy0 + fy1) / 2 - vh / 2;
  const segsByCell = new Map<number, number[]>();
  for (const [c, j] of highlight?.segs ?? []) segsByCell.set(c, [...(segsByCell.get(c) ?? []), j]);
  const hlCells = new Set(highlight?.cells ?? []);
  const stage = t < FOLD_SHARE ? 'พับรูปคลี่' : t < 1 ? 'หมุนให้ตรงกับคำตอบ' : 'ได้รูปเดียวกับคำตอบที่ถูก';

  return (
    <div className={className}>
      <svg viewBox={`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`}
        width={W.toFixed(0)}
        height={H.toFixed(0)} className="w-full h-auto max-h-[220px] md:max-h-[260px]" role="img" aria-label="การพับรูปคลี่เป็นกล่อง">
        {frame.map(({ cell, pts, front, light }) => {
          const c = item.layout.cells[cell]!;
          const P = pts.map(px);
          const d = P.map((p) => p.map((x) => x.toFixed(2)).join(',')).join(' ');
          return (
            <g key={cell}>
              <polygon
                points={d}
                fill={front ? `hsl(214 70% ${(88 + 11 * light).toFixed(1)}%)` : FACE_FILL.back}
                stroke={EDGE}
                strokeWidth={1.4 / z}
                strokeLinejoin="round"
              />
              {front && <Ink corners={P} anchor={netAnchor(c.pattern, c.anchor)} pattern={c.pattern} stroke={2.6 / z} />}
              {front && hlCells.has(cell) && (
                <polygon points={d} fill="none" stroke={HILITE} strokeWidth={2 / z} strokeDasharray={`${5 / z} ${3 / z}`} />
              )}
              {front &&
                (segsByCell.get(cell) ?? []).map((j) => (
                  <line
                    key={j}
                    x1={P[j]![0]}
                    y1={P[j]![1]}
                    x2={P[(j + 1) % 4]![0]}
                    y2={P[(j + 1) % 4]![1]}
                    stroke={HILITE}
                    strokeWidth={5 / z}
                    strokeLinecap="round"
                  />
                ))}
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (t >= 1) setT(0);
            setPlaying((p) => !p);
          }}
          className="shrink-0 whitespace-nowrap rounded-md border border-border px-2.5 py-1 text-xs text-text hover:bg-bg-card-hover"
        >
          {playing ? '❚❚ หยุด' : t >= 1 ? '↺ พับอีกครั้ง' : '▶ เล่น'}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(t * 100)}
          aria-label="ขั้นการพับ"
          onChange={(e) => {
            setPlaying(false);
            setT(Number(e.target.value) / 100);
          }}
          className="min-w-0 flex-1 accent-[var(--accent)]"
        />
        <span className="hidden sm:inline w-36 text-right text-[11px] text-text-dim">{stage}</span>
      </div>
    </div>
  );
}
