import { useId } from 'react';
import type { AttrKey, Frame, Scene } from './types';
import { HATCH, LAYOUT, figPlace, frameGuides, framePrims, gridPlace, markCentre, orbitPlace, pipCentre, rotPt, DICE, type Prim } from './generate/geometry';

export const INK = '#0b1b3f';
export const GUIDE = '#c3d3ea';

export type Highlight = { key: AttrKey; color: string };

function fillOf(p: Prim, hatchId: string): string {
  return p.fill === 'ink' ? INK : p.fill === 'hatch' ? `url(#${hatchId})` : '#ffffff';
}

function PrimEl({ p, hatchId, stroke }: { p: Prim; hatchId: string; stroke?: string }) {
  const common = {
    fill: stroke ? 'none' : fillOf(p, hatchId),
    stroke: stroke ?? (p.sw > 0 ? INK : 'none'),
    strokeWidth: stroke ? 2.2 : p.sw,
    strokeLinejoin: 'round' as const,
  };
  if (p.t === 'circle') return <circle cx={p.cx} cy={p.cy} r={p.r} {...common} />;
  return <polygon points={p.pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')} {...common} />;
}

/** Accent overlay that points at one attribute of the frame (review only). */
function Overlay({ scene, frame, h, prims, hatchId }: { scene: Scene; frame: Frame; h: Highlight; prims: Prim[]; hatchId: string }) {
  const c = h.color;
  switch (h.key) {
    case 'rot': {
      const heads = scene.template === 'pips' ? (DICE[frame.count ?? 1] ?? []).map((cell) => ({ c: pipCentre(cell), r: LAYOUT.pips.r })) : [{ c: [figPlace(scene, frame).cx, figPlace(scene, frame).cy] as [number, number], r: figPlace(scene, frame).r }];
      const [dx, dy] = rotPt([0, -1], frame.rot ?? 0);
      return (
        <g strokeLinecap="round">
          {heads.map(({ c: [x, y], r }, i) => {
            const k = Math.min(1.12, (47 - Math.max(Math.abs(x - 50), Math.abs(y - 50))) / r);
            const [x1, y1, x2, y2] = [x + dx * r * 0.35, y + dy * r * 0.35, x + dx * r * k, y + dy * r * k];
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={5} />
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={2.2} />
                <circle cx={x2} cy={y2} r={2.6} fill={c} stroke="#fff" strokeWidth={1} />
              </g>
            );
          })}
        </g>
      );
    }
    case 'pos': {
      if (scene.template === 'grid') {
        const [x, y] = gridPlace(frame.pos ?? 0);
        const s = LAYOUT.grid.cell;
        return <rect x={x - s / 2 + 1.5} y={y - s / 2 + 1.5} width={s - 3} height={s - 3} rx={3} fill="none" stroke={c} strokeWidth={2.4} />;
      }
      const [x, y] = orbitPlace(frame.pos ?? 0);
      return <circle cx={x} cy={y} r={LAYOUT.orbit.token * Math.SQRT2 + 2.8} fill="none" stroke={c} strokeWidth={2.4} />;
    }
    case 'mark': {
      const [x, y] = markCentre(scene, frame);
      return <circle cx={x} cy={y} r={LAYOUT.mark.r + 3} fill="none" stroke={c} strokeWidth={2.2} />;
    }
    case 'size': {
      const { cx, cy, r } = figPlace(scene, frame);
      return <circle cx={cx} cy={cy} r={r + 2.5} fill="none" stroke={c} strokeWidth={1.8} strokeDasharray="4 3" />;
    }
    case 'count':
      // Shown as a caption under the frame (a badge would cover a corner pip).
      return null;
    case 'shade':
    case 'kind':
      return (
        <g>
          {prims
            .filter((p) => p.role === 'fig' || p.role === 'pip')
            .map((p, i) => (
              <PrimEl key={i} p={p} hatchId={hatchId} stroke={c} />
            ))}
        </g>
      );
  }
}

export function FrameSvg({
  scene,
  frame,
  highlights,
  className,
  title,
}: {
  scene: Scene;
  frame: Frame;
  highlights?: Highlight[];
  className?: string;
  title?: string;
}) {
  const hatchId = `sp-h${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const prims = framePrims(scene, frame);
  const guides = frameGuides(scene);
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={title}>
      <defs>
        <pattern id={hatchId} patternUnits="userSpaceOnUse" width={HATCH.spacing} height={HATCH.spacing} patternTransform="rotate(45)">
          <rect x={0} y={0} width={HATCH.spacing} height={HATCH.spacing} fill="#ffffff" />
          <rect x={0} y={0} width={HATCH.width} height={HATCH.spacing} fill={INK} />
        </pattern>
      </defs>
      {guides.map((g, i) =>
        g.t === 'circle' ? (
          <circle key={i} cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={GUIDE} strokeWidth={1} />
        ) : g.t === 'dot' ? (
          <circle key={i} cx={g.cx} cy={g.cy} r={g.r} fill={GUIDE} />
        ) : (
          <line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke={GUIDE} strokeWidth={1} />
        ),
      )}
      {prims.map((p, i) => (
        <PrimEl key={i} p={p} hatchId={hatchId} />
      ))}
      {highlights?.map((h) => (
        <Overlay key={h.key} scene={scene} frame={frame} h={h} prims={prims} hatchId={hatchId} />
      ))}
    </svg>
  );
}

/** The same frame as an SVG string (PDF export). */
export function frameSvgString(scene: Scene, frame: Frame, id: string): string {
  const prims = framePrims(scene, frame);
  const guides = frameGuides(scene);
  const hid = `h${id}`;
  const fill = (p: Prim) => (p.fill === 'ink' ? INK : p.fill === 'hatch' ? `url(#${hid})` : '#ffffff');
  const body = [
    `<defs><pattern id="${hid}" patternUnits="userSpaceOnUse" width="${HATCH.spacing}" height="${HATCH.spacing}" patternTransform="rotate(45)"><rect width="${HATCH.spacing}" height="${HATCH.spacing}" fill="#fff"/><rect width="${HATCH.width}" height="${HATCH.spacing}" fill="${INK}"/></pattern></defs>`,
    ...guides.map((g) =>
      g.t === 'circle'
        ? `<circle cx="${g.cx}" cy="${g.cy}" r="${g.r}" fill="none" stroke="${GUIDE}" stroke-width="1"/>`
        : g.t === 'dot'
          ? `<circle cx="${g.cx.toFixed(2)}" cy="${g.cy.toFixed(2)}" r="${g.r}" fill="${GUIDE}"/>`
          : `<line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="${GUIDE}" stroke-width="1"/>`,
    ),
    ...prims.map((p) => {
      const st = p.sw > 0 ? `stroke="${INK}" stroke-width="${p.sw}" stroke-linejoin="round"` : '';
      return p.t === 'circle'
        ? `<circle cx="${p.cx.toFixed(2)}" cy="${p.cy.toFixed(2)}" r="${p.r.toFixed(2)}" fill="${fill(p)}" ${st}/>`
        : `<polygon points="${p.pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}" fill="${fill(p)}" ${st}/>`;
    }),
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`;
}
