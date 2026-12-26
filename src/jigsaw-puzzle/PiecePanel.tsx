import { useEffect, useMemo, useState } from 'react';
import type { JigsawPiece, Polygon } from './types';
import { polygonBounds, rotatePolygon } from '../rotation-puzzle/generate/geometry';
import { pathFromPolygon } from '../polygon-assembly-puzzle/svgHelpers';
import { PIECE_GAP } from './generate/layout';

type Props = {
  pieces: JigsawPiece[];
  pieceCount: number;
  /** px per target unit used by the option cards — the pieces are drawn at exactly this scale. */
  pxPerUnit: number;
};

/** Width of an element, kept current with a ResizeObserver. */
export function useElementWidth<T extends HTMLElement>(): [(el: T | null) => void, number] {
  const [el, setEl] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w !== undefined) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, width];
}

type Placed = { piece: JigsawPiece; x: number; y: number };

/**
 * Flow the turned pieces into rows that fit `availUnits`, keeping their
 * turn. Returns positions (piece centre, in units) and the overall box.
 */
function flow(pieces: JigsawPiece[], availUnits: number) {
  const boxes = pieces.map((p) => polygonBounds(rotatePolygon(p.polygon as Polygon, p.displayRotation)));
  const rows: Array<{ items: number[]; w: number; h: number }> = [];
  let cur = { items: [] as number[], w: 0, h: 0 };
  boxes.forEach((b, i) => {
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    const add = (cur.items.length ? PIECE_GAP : 0) + w;
    if (cur.items.length && cur.w + add > availUnits) {
      rows.push(cur);
      cur = { items: [], w: 0, h: 0 };
    }
    cur.w += (cur.items.length ? PIECE_GAP : 0) + w;
    cur.h = Math.max(cur.h, h);
    cur.items.push(i);
  });
  if (cur.items.length) rows.push(cur);

  const totalW = Math.max(...rows.map((r) => r.w));
  const placed: Placed[] = [];
  let y = 0;
  for (const r of rows) {
    let x = (totalW - r.w) / 2;
    for (const i of r.items) {
      const b = boxes[i]!;
      placed.push({ piece: pieces[i]!, x: x - b.minX, y: y + r.h / 2 - (b.minY + b.maxY) / 2 });
      x += b.maxX - b.minX + PIECE_GAP;
    }
    y += r.h + PIECE_GAP;
  }
  return { placed, w: totalW, h: y - PIECE_GAP };
}

export function PiecePanel({ pieces, pieceCount, pxPerUnit }: Props) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const scale = pxPerUnit > 0 ? pxPerUnit : 1.6;
  const avail = width > 0 ? width / scale : 400;
  const layout = useMemo(() => flow(pieces, avail), [pieces, avail]);
  const pad = 4;
  const vbW = layout.w + pad * 2;
  const vbH = layout.h + pad * 2;
  // Same px-per-unit as the option cards; only shrink if one piece alone is wider than the panel.
  const fit = width > 0 ? Math.min(1, width / (vbW * scale)) : 1;

  return (
    <div className="relative rounded-xl border-2 border-accent/40 bg-bg-card p-2 pt-6">
      <div className="absolute top-2 left-2 z-10 font-mono first-letter:uppercase text-accent text-[11px]">
        Pieces
      </div>
      <div className="absolute top-2 right-2 z-10 font-mono first-letter:uppercase text-text-dim text-[11px]">
        {pieceCount} pieces · turn, don't flip
      </div>
      <div ref={ref} className="w-full flex justify-center text-text">
        <svg
          viewBox={`${-pad} ${-pad} ${vbW.toFixed(2)} ${vbH.toFixed(2)}`}
          width={vbW * scale * fit}
          height={vbH * scale * fit}
          aria-label={`${pieceCount} pieces to assemble`}
        >
          {layout.placed.map(({ piece, x, y }, i) => (
            <g key={i} transform={`translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${piece.displayRotation.toFixed(2)})`}>
              <path
                d={pathFromPolygon(piece.polygon as Polygon)}
                fill="var(--accent)"
                fillOpacity={0.18}
                stroke="var(--accent)"
                strokeWidth={1.4}
                strokeLinejoin="round"
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
