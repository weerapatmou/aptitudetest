import type { ReactNode } from 'react';
import type { Layout, Panel as PanelValues } from './types';
import {
  CENTER_SIZES,
  FILLS,
  GRID_SIZES,
  gridN,
  maskLayout,
  numberLayout,
  type ShapeName,
} from './generate/attributes';
import { shapeOf } from './describe';

const INK = '#0b1b3f';

/** Optical size correction so a triangle doesn't look smaller than a circle of the same radius. */
const OPTICAL: Record<ShapeName, number> = { triangle: 1.15, square: 0.95, pentagon: 1, hexagon: 1, circle: 0.92 };
const SIDES: Record<Exclude<ShapeName, 'circle'>, { n: number; base: number }> = {
  triangle: { n: 3, base: -90 },
  square: { n: 4, base: -45 },
  pentagon: { n: 5, base: -90 },
  hexagon: { n: 6, base: -90 },
};

export function shapeSvg(
  shape: ShapeName,
  cx: number,
  cy: number,
  r: number,
  rotDeg: number,
  fill: string,
  stroke: string,
  strokeWidth: number,
  key?: string,
) {
  const R = r * OPTICAL[shape];
  if (shape === 'circle') return <circle key={key} cx={cx} cy={cy} r={R} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
  const { n, base } = SIDES[shape];
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((base + rotDeg + (i * 360) / n) * Math.PI) / 180;
    pts.push(`${(cx + R * Math.cos(a)).toFixed(2)},${(cy + R * Math.sin(a)).toFixed(2)}`);
  }
  return <polygon key={key} points={pts.join(' ')} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
}

export type Mark = { x: number; y: number; r: number };

/** Cell centres (viewBox units) of the shapes in a grid / inner panel. */
export function entityCentres(layout: Layout, p: PanelValues): { pts: Array<[number, number]>; cell: number; x0: number; span: number } {
  const n = gridN(layout);
  const x0 = layout.kind === 'outIn' ? 27 : 6;
  const span = layout.kind === 'outIn' ? 46 : 88;
  const unit = layout.kind !== 'center' && layout.numPos === 'number' ? numberLayout(p.number ?? 0, n) : maskLayout(p.position ?? 0, n);
  return { pts: unit.map(([u, v]) => [x0 + u * span, x0 + v * span]), cell: span / n, x0, span };
}

/** Red dashed rings on the cells where `p` differs from `ref` (position layouts). */
export function positionMarks(layout: Layout, p: PanelValues, ref: PanelValues): Mark[] {
  if (layout.kind === 'center' || layout.numPos !== 'position') return [];
  const diff = (p.position ?? 0) ^ (ref.position ?? 0);
  const { pts, cell } = entityCentres(layout, { position: diff });
  return pts.map(([x, y]) => ({ x, y, r: cell * 0.48 }));
}

export function MatrixPanel({
  layout,
  panel,
  className,
  marks,
  title,
}: {
  layout: Layout;
  panel: PanelValues;
  className?: string;
  marks?: Mark[];
  title?: string;
}) {
  const fill = FILLS[panel.fill ?? 0]!;
  const dark = (panel.fill ?? 0) >= 3;
  const body: ReactNode[] = [];

  if (layout.kind === 'center') {
    const R = 42 * CENTER_SIZES[panel.size ?? 2]!;
    const rot = (panel.rotation ?? 0) * 45;
    const shape = shapeOf(layout, 'type', panel.type ?? 0);
    body.push(shapeSvg(shape, 50, 50, R, panel.rotation !== undefined ? rot : 0, fill, INK, 1.8, 's'));
    if (panel.rotation !== undefined) {
      const a = ((rot - 90) * Math.PI) / 180;
      const L = R * 0.82;
      const hand = dark ? '#ffffff' : INK;
      body.push(
        <g key="hand" stroke={hand} strokeWidth={2.6} strokeLinecap="round">
          <line x1={50} y1={50} x2={50 + L * Math.cos(a)} y2={50 + L * Math.sin(a)} />
          <circle cx={50 + L * Math.cos(a)} cy={50 + L * Math.sin(a)} r={2.2} fill={hand} />
        </g>,
      );
    }
  } else {
    if (layout.kind === 'outIn') {
      const outer = shapeOf(layout, 'outer', panel.outer ?? 0);
      body.push(shapeSvg(outer, 50, 50, 46, 0, 'none', INK, 2.4, 'outer'));
    }
    const { pts, cell } = entityCentres(layout, panel);
    const sizeF = layout.kind === 'outIn' ? 0.85 : GRID_SIZES[panel.size ?? 1]!;
    const r = cell * 0.45 * sizeF;
    const shape = shapeOf(layout, 'type', panel.type ?? 0);
    pts.forEach(([x, y], i) => body.push(shapeSvg(shape, x, y, r, 0, fill, INK, 1.6, `e${i}`)));
  }

  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={title}>
      {body}
      {marks?.map((m, i) => (
        <circle key={`m${i}`} cx={m.x} cy={m.y} r={m.r} fill="none" stroke="#dc2626" strokeWidth={2} strokeDasharray="4 3" />
      ))}
    </svg>
  );
}
