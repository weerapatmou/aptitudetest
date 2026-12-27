import { memo } from 'react';
import { GRID, type Change, type Glyph, type View } from './types';
import { MIRROR_TRANSFORM, glyphPaths } from './glyph/shapes';

/** Glyph ink: near-black on white, like a printed booklet. */
export const INK = '#111827';

/** The ring that marks where a distractor differs, in glyph units around the change's box. */
export function changeRing(c: Change): { cx: number; cy: number; rx: number; ry: number } {
  const [x0, y0, x1, y1] = c.box;
  return {
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
    rx: Math.max(1.4, (x1 - x0) / 2 + 0.9),
    ry: Math.max(1.4, (y1 - y0) / 2 + 0.9),
  };
}

/**
 * One pictogram as an SVG. `ring` draws the red ellipse around a change
 * (review only); `pad` widens the view so the ring is not clipped.
 */
export const GlyphSvg = memo(function GlyphSvg({
  glyph,
  size,
  ring,
  pad = 0,
  title,
  view,
}: {
  glyph: Glyph;
  /** px, or a CSS length such as '100%'. */
  size: number | string;
  ring?: Change | null;
  pad?: number;
  title?: string;
  /** The item's shared view (all six pictograms keep one scale); the whole canvas by default. */
  view?: View;
}) {
  const r = ring ? changeRing(ring) : null;
  const [vx, vy, vs] = view ?? [0, 0, GRID];
  return (
    <svg
      viewBox={`${vx - pad} ${vy - pad} ${vs + 2 * pad} ${vs + 2 * pad}`}
      width={size}
      height={size}
      role="img"
      aria-label={title}
      data-glyph
      style={{ display: 'block' }}
    >
      <g transform={glyph.mirror ? MIRROR_TRANSFORM : undefined}>
        {glyphPaths(glyph).map((p, i) => (
          <path key={i} d={p.d} transform={p.transform} fill={p.fill === 'ink' ? INK : '#fff'} fillRule={p.evenodd ? 'evenodd' : undefined} />
        ))}
      </g>
      {r && (
        <ellipse
          data-ring
          cx={r.cx}
          cy={r.cy}
          rx={r.rx}
          ry={r.ry}
          fill="none"
          stroke="#dc2626"
          strokeWidth={0.45}
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 2.5 }}
        />
      )}
    </svg>
  );
});
