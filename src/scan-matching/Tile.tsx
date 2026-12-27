import { memo, type ReactNode } from 'react';
import clsx from 'clsx';
import { VIEW, pointsAttr, shapePolygon } from './shapes/geom';
import type { ShapeSpec } from './types';

export const INK = '#111827';
export const RING = '#ea580c';

export type Ring = { cx: number; cy: number; r: number };

/** One outline shape (black stroke on white), optionally with an orange ring. */
export const ShapeSvg = memo(function ShapeSvg({ spec, ring, title }: { spec: ShapeSpec; ring?: Ring | null; title?: string }) {
  const pts = pointsAttr(shapePolygon(spec));
  // Widen the view so the whole ring shows.
  const v = ring ? Math.max(VIEW, Math.abs(ring.cx) + ring.r + 0.08, Math.abs(ring.cy) + ring.r + 0.08) : VIEW;
  return (
    <svg viewBox={`${-v} ${-v} ${2 * v} ${2 * v}`} width="100%" height="100%" role="img" aria-label={title} data-shape>
      <polygon points={pts} fill="#fff" stroke={INK} strokeWidth={1.7} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {ring && <circle cx={ring.cx} cy={ring.cy} r={ring.r} fill="none" stroke={RING} strokeWidth={2.2} vectorEffect="non-scaling-stroke" data-ring />}
    </svg>
  );
});

/** Static SVG markup for the PDF. */
export function shapeSvgString(spec: ShapeSpec, size: number): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-VIEW} ${-VIEW} ${2 * VIEW} ${2 * VIEW}" width="${size}" height="${size}">` +
    `<polygon points="${pointsAttr(shapePolygon(spec))}" fill="#fff" stroke="${INK}" stroke-width="${(1.5 * 2 * VIEW) / size}" stroke-linejoin="round"/></svg>`
  );
}

export type TileLook = 'plain' | 'selected' | 'used' | 'wrong';

/**
 * A grid tile: the shape over a caption strip. Phone: 46 px wide (40 px
 * glyph); ≥ 640 px: 64 px wide (56 px glyph).
 */
export function Tile({
  spec,
  label,
  look = 'plain',
  onClick,
  border,
  badge,
  ring,
  dashed,
}: {
  spec: ShapeSpec;
  label: string;
  look?: TileLook;
  onClick?: () => void;
  /** Review: the pair colour. */
  border?: string;
  /** Review: a small corner note (partner caption, "หลอก"). */
  badge?: ReactNode;
  ring?: Ring | null;
  dashed?: boolean;
}) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      data-tile={label}
      data-look={look}
      aria-label={`รูป ${label}`}
      aria-pressed={onClick ? look === 'selected' : undefined}
      className={clsx(
        'relative flex w-[46px] flex-col overflow-hidden rounded-[5px] border bg-white text-left sm:w-[64px]',
        dashed && 'border-dashed',
        look === 'selected' && 'border-accent ring-2 ring-accent',
        look === 'used' && 'opacity-35',
        look === 'wrong' && 'border-wrong ring-2 ring-wrong',
        look === 'plain' && !border && 'border-text/25',
        onClick && 'cursor-pointer hover:border-accent',
      )}
      style={border ? { borderColor: border, borderWidth: 2 } : undefined}
    >
      <div className="aspect-square w-full p-[3px] sm:p-[4px]">
        <ShapeSvg spec={spec} ring={ring} />
      </div>
      <div
        className={clsx(
          'border-t border-text/15 bg-slate-100 text-center font-mono text-[11px] font-semibold leading-[13px] text-text sm:text-[13px] sm:leading-[16px]',
        )}
        style={border ? { background: border, color: '#fff' } : undefined}
      >
        {label}
      </div>
      {badge && <span className="absolute right-0 top-0 rounded-bl bg-white/90 px-[3px] text-[9px] font-semibold leading-[12px] sm:text-[10px]">{badge}</span>}
    </Comp>
  );
}

/** A 5×5 group panel. */
export function GroupGrid({ title, sub, children, testId }: { title: string; sub: string; children: ReactNode; testId: string }) {
  return (
    <section data-group={testId} aria-label={title} className="shrink-0">
      <h2 className="mb-0.5 flex items-baseline gap-2 text-sm font-semibold sm:mb-1">
        {title}
        <span className="text-xs font-normal text-text-dim">{sub}</span>
      </h2>
      <div className="grid w-max grid-cols-5 gap-[2px] sm:gap-[5px]">{children}</div>
    </section>
  );
}
