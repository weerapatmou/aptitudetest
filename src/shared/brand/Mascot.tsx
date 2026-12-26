import clsx from 'clsx';
import { MascotArt, type MascotPose } from './MascotArt';
import './brand.css';

/**
 * Animated Captain Hoot for the app: a gentle bob, plus a waving wing in the
 * `hello` pose (keyframes in ./brand.css; stopped under reduced motion).
 */
export function Mascot({
  pose = 'hello',
  size = 160,
  title,
  className,
}: {
  pose?: MascotPose;
  size?: number;
  title?: string;
  className?: string;
}) {
  return (
    <span className={clsx('mascot-bob inline-block', className)}>
      <MascotArt pose={pose} size={size} title={title} />
    </span>
  );
}

export type { MascotPose };
