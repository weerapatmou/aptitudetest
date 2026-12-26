import { motion, useReducedMotion } from 'framer-motion';
import type { Figure as FigureT, Transform } from './types';
import { FigureBody } from './Figure';
import { normalizeAngle } from './generate/geometry';

type Props = {
  figure: FigureT;
  transform: Transform;
  active: boolean;
  viewBoxHalf?: number;
  size?: number;
  className?: string;
};

/**
 * When `active` flips to true, animates the figure rotating from identity
 * to the target transform (so the user sees the rotation happen). The angle
 * is normalised to (−180, 180], so it always turns the short way.
 */
export function Reveal({ figure, transform, active, viewBoxHalf = 100, size, className }: Props) {
  const reduced = useReducedMotion();
  const targetRotate = -normalizeAngle(transform.rotate);
  const targetScaleX = transform.flipX ? -1 : 1;

  const initial = active ? { rotate: 0, scaleX: 1 } : { rotate: targetRotate, scaleX: targetScaleX };
  const animate = active
    ? { rotate: targetRotate, scaleX: targetScaleX }
    : { rotate: 0, scaleX: 1 };

  return (
    <svg
      viewBox={`-${viewBoxHalf} -${viewBoxHalf} ${viewBoxHalf * 2} ${viewBoxHalf * 2}`}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <motion.g
        initial={initial}
        animate={animate}
        transition={reduced ? { duration: 0 } : { duration: 0.8, ease: 'easeInOut' }}
        style={{ originX: '0px', originY: '0px' }}
      >
        <FigureBody figure={figure} />
      </motion.g>
    </svg>
  );
}

/**
 * Review of a mirror option: starts from the original turned to the option's
 * angle (a legal rotation), then flips it across the dashed vertical axis —
 * landing exactly on the option. Shows that a flip, not a turn, is needed.
 */
export function MirrorReveal({
  figure,
  transform,
  viewBoxHalf = 100,
  className,
  highlight,
}: {
  figure: FigureT;
  transform: Transform;
  viewBoxHalf?: number;
  className?: string;
  highlight?: number[];
}) {
  const reduced = useReducedMotion();
  const rotate = -normalizeAngle(transform.rotate);
  const h = viewBoxHalf;
  return (
    <svg
      viewBox={`-${h} -${h} ${h * 2} ${h * 2}`}
      className={className}
      role="img"
      aria-label="Mirror image: flip across the dashed axis"
      preserveAspectRatio="xMidYMid meet"
    >
      <line
        x1={0}
        y1={-h + 4}
        x2={0}
        y2={h - 4}
        stroke="var(--wrong)"
        strokeWidth={1.6}
        strokeDasharray="6 4"
        vectorEffect="non-scaling-stroke"
        opacity={0.8}
      />
      <motion.g
        initial={reduced ? { rotate, scaleX: -1 } : { rotate, scaleX: 1 }}
        animate={{ rotate, scaleX: -1 }}
        transition={reduced ? { duration: 0 } : { delay: 0.7, duration: 1.0, ease: 'easeInOut' }}
        style={{ originX: '0px', originY: '0px' }}
      >
        <FigureBody figure={figure} highlight={highlight} />
      </motion.g>
    </svg>
  );
}
