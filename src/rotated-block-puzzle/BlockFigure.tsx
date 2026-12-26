import type { Polycube } from './types';
import { facets, facetPath, type FaceKind } from './generate/iso';
import { EDGE, FACE_FILL } from './shading';

type Props = {
  solid: Polycube;
  /** Shared origin-centered viewBox so every solid renders at one scale. */
  viewBox: string;
  className?: string;
  ariaLabel?: string;
};

// Top-lit shading with ~17 L* between faces so the three faces read apart on
// small cards, keeping the line-art look (dark edges on light faces).
const FILL: Record<FaceKind, string> = {
  top: `var(--block-top, ${FACE_FILL.top})`,
  left: `var(--block-left, ${FACE_FILL.left})`,
  right: `var(--block-right, ${FACE_FILL.right})`,
};

export function BlockFigure({ solid, viewBox, className, ariaLabel }: Props) {
  const fs = facets(solid);
  return (
    <svg
      viewBox={viewBox}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={ariaLabel ?? '3D block'}
    >
      {fs.map((f, i) => (
        <path
          key={i}
          d={facetPath(f)}
          fill={FILL[f.kind]}
          stroke={EDGE}
          strokeWidth={0.7}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
