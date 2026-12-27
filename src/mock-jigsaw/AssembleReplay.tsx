import { useEffect, useRef, useState } from 'react';
import { VIEW_SIDE } from './difficulty';
import { INK, PIECE_FILL, pieceTransform } from './draw';
import { pathD } from './geom/vec';
import type { JigsawItem } from './types';

const GAP = 24;
const FLY_MS = 900;
const STAGGER_MS = 450;

/** Ease in-out. */
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Turn from `deg` to 0 the short way. */
function shortTurn(deg: number): number {
  const d = ((deg % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
}

/**
 * The review's assembly: each loose piece flies from the panel onto its
 * region of the right figure, one after another, turning back and (if it was
 * shown turned over) flipping as it goes. Pieces shown turned over carry a
 * "พลิก" tag. Static (all pieces home) when `play` is false.
 */
export function AssembleReplay({ item, play, scale, onDone }: { item: JigsawItem; play: boolean; scale: number; onDone?: () => void }) {
  const { w, h } = item.panel;
  const H = Math.max(h, VIEW_SIDE);
  const fx = w + GAP + VIEW_SIDE / 2;
  const fy = H / 2;
  const n = item.pieces.length;
  const total = FLY_MS + STAGGER_MS * (n - 1);
  const [t, setT] = useState(play ? 0 : total);
  const raf = useRef(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (!play) {
      setT(total);
      return;
    }
    const t0 = performance.now();
    const tick = () => {
      const e = performance.now() - t0;
      setT(Math.min(total, e));
      if (e < total) raf.current = requestAnimationFrame(tick);
      else doneRef.current?.();
    };
    setT(0);
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [play, total]);

  return (
    <svg
      width={(w + GAP + VIEW_SIDE) * scale}
      height={H * scale}
      viewBox={`0 0 ${w + GAP + VIEW_SIDE} ${H}`}
      className="block max-w-full"
      role="img"
      aria-label="ชิ้นส่วนประกอบเป็นรูปที่ถูก"
      data-testid="assemble-replay"
    >
      <path
        d={pathD(item.outlinePoly.map((q) => ({ x: q.x + fx, y: q.y + fy })))}
        fill="none"
        stroke={INK}
        strokeOpacity={0.35}
        strokeWidth={2}
        strokeDasharray="4 4"
        vectorEffect="non-scaling-stroke"
      />
      {item.pieces.map((p, i) => (
        <g key={`ghost${i}`} transform={`translate(0 ${((H - h) / 2).toFixed(2)}) ${pieceTransform(p)}`}>
          <path d={pathD(p.shape)} fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      {item.pieces.map((p, i) => {
        const k = ease(Math.max(0, Math.min(1, (t - i * STAGGER_MS) / FLY_MS)));
        const x0 = p.at.x, y0 = p.at.y + (H - h) / 2;
        const x1 = p.home.x + fx, y1 = p.home.y + fy;
        const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
        const deg = shortTurn(p.deg) * (1 - k);
        const sx = p.flip ? -1 + 2 * k : 1;
        const home = k >= 1;
        return (
          <g key={i}>
            <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${sx.toFixed(3)} 1)`}>
              <path
                d={pathD(p.shape)}
                fill={PIECE_FILL}
                fillOpacity={home ? 0.22 : 0.14}
                stroke={INK}
                strokeWidth={1.6}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
            {p.flip && !home && (
              <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={11 / Math.max(scale, 0.6)} fontWeight={700} fill="var(--accent-warm)">
                พลิก
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
