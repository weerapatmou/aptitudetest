import { useEffect, useMemo, useRef, useState } from 'react';
import { axisAngle, mulMM, mulMV, sub, transpose, type M3, type V3 } from '@/net-folding/geom/vec';
import { axisAngleOf } from '../geom/rot';
import { foldFaces, foldToReference } from '../geom/net';
import { vertexMean, type P2 } from '../geom/poly';
import { depth, facing, painterOrder, project } from '../geom/view';
import { mapGeo } from '../geom/designs';
import type { DFace, SolidItem } from '../types';
import { BACK, DesignInk, EDGE, HILITE, faceTone, pts } from './ink';

const DURATION_MS = 4200;
/** Share of the replay spent folding; the rest turns the solid into the answer's pose. */
const FOLD_SHARE = 0.6;

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** Frames of the replay: the net folds shut, then the solid turns into the answer's pose. */
export function makeFoldFrames(item: SolidItem) {
  const T = foldToReference(item.net, item.truth);
  const pose = item.options[item.correctIndex]!.pose;
  const total: M3 = mulMM(pose, T.R);
  // The folded solid's centre: where T sends the reference solid's centre (the origin).
  const c0 = mulMV(transpose(T.R), T.t).map((x) => -x) as V3;
  const { axis, angle } = axisAngleOf(total);
  const frameAt = (t: number): { faces: DFace[]; final: boolean } => {
    const f = ease(Math.min(1, t / FOLD_SHARE));
    const s = ease(Math.max(0, (t - FOLD_SHARE) / (1 - FOLD_SHARE)));
    const R = axisAngle(axis, s * angle);
    const move = (v: V3): V3 => {
      const r = mulMV(R, sub(v, c0));
      return [r[0] + (1 - s) * c0[0], r[1] + (1 - s) * c0[1], r[2] + (1 - s) * c0[2]];
    };
    const faces = foldFaces(item.net, f).map((x) => ({ ...x, verts: x.verts.map(move), geo: mapGeo(x.geo, move) }));
    return { faces, final: t >= 1 };
  };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i <= 30; i++)
    for (const fc of frameAt(i / 30).faces)
      for (const v of fc.verts) {
        const [x, y] = project(v);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
  return { frameAt, bounds: { minX, minY, maxX, maxY } };
}

/**
 * The net folding into the solid, then the solid turning into the answer's
 * pose (it ends exactly on the answer drawing). Faces marked on the net stay
 * outlined while they fold.
 */
export function FoldReplay({
  item,
  highlight,
  autoPlay,
  className,
}: {
  item: SolidItem;
  /** Solid face ids to outline. */
  highlight?: number[] | null;
  autoPlay?: boolean;
  className?: string;
}) {
  const { frameAt, bounds } = useMemo(() => makeFoldFrames(item), [item]);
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

  const K = 52;
  const pad = 10;
  const W = (bounds.maxX - bounds.minX) * K + 2 * pad;
  const H = (bounds.maxY - bounds.minY) * K + 2 * pad;
  const px = (v: V3): P2 => {
    const [x, y] = project(v);
    return [(x - bounds.minX) * K + pad, (y - bounds.minY) * K + pad];
  };
  const { faces, final } = frameAt(t);
  // Zoom to this frame, so the closed solid is as large as the flat net.
  const all = faces.flatMap((f) => f.verts.map(px));
  const fx0 = Math.min(...all.map((p) => p[0]));
  const fx1 = Math.max(...all.map((p) => p[0]));
  const fy0 = Math.min(...all.map((p) => p[1]));
  const fy1 = Math.max(...all.map((p) => p[1]));
  const z = Math.min(2.2, W / (fx1 - fx0 + 2 * pad), H / (fy1 - fy0 + 2 * pad));
  const vw = W / z;
  const vh = H / z;
  const vx = (fx0 + fx1) / 2 - vw / 2;
  const vy = (fy0 + fy1) / 2 - vh / 2;
  const hl = new Set(highlight ?? []);
  // The last frame is the answer drawing: exact painter's order of the faces
  // turned to the camera. In between, back-to-front by centre depth.
  const order = final
    ? painterOrder(faces.map((f) => f.verts))
    : faces
        .map((f, i) => ({ i, d: depth(vertexMean(f.verts)) }))
        .sort((a, b) => a.d - b.d)
        .map((x) => x.i);
  const stage = t < FOLD_SHARE ? 'พับรูปคลี่' : t < 1 ? 'หมุนให้ตรงกับคำตอบ' : 'ได้รูปเดียวกับคำตอบที่ถูก';

  return (
    <div className={className}>
      <svg
        viewBox={`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`}
        className="w-full h-auto max-h-[230px] md:max-h-[280px]"
        role="img"
        aria-label="การพับรูปคลี่เป็นทรงตัน"
      >
        {order.map((i) => {
          const f = faces[i]!;
          const P = f.verts.map(px);
          const fc = facing(f.verts);
          const front = fc > 0.01;
          return (
            <g key={i}>
              <polygon points={pts(P)} fill={front ? faceTone(fc) : BACK} stroke={EDGE} strokeWidth={1.6 / z} strokeLinejoin="round" />
              {front && <DesignInk kind={f.kind} geo={f.geo} to={px} stroke={4 / z} />}
              {front && hl.has(f.id) && (
                <polygon points={pts(P)} fill="none" stroke={HILITE} strokeWidth={3 / z} strokeDasharray={`${6 / z} ${3 / z}`} />
              )}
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
