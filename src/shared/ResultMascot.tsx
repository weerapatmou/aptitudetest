import clsx from 'clsx';
import { Mascot } from '@/shared/brand/Mascot';
import { MascotArt } from '@/shared/brand/MascotArt';
import { resultMood } from '@/shared/result';

/**
 * Result-screen heading with Captain Hoot: `cheer` at or above the target,
 * `oops` below it (with a kind line), `think` when nothing was answered.
 */
export function ResultHeader({
  correct,
  total,
  title = 'Session complete',
  center = false,
  as: Tag = 'h2',
  className,
}: {
  correct: number;
  total: number;
  title?: string;
  center?: boolean;
  as?: 'h1' | 'h2';
  className?: string;
}) {
  const { pose, line } = resultMood(correct, total);
  return (
    <div
      className={clsx(
        'flex gap-4',
        center ? 'flex-col items-center text-center' : 'items-center',
        className,
      )}
    >
      <Mascot pose={pose} size={center ? 112 : 88} className="shrink-0" />
      <div className="min-w-0">
        <Tag className="font-display text-2xl font-medium text-text">{title}</Tag>
        <p className="mt-1 text-sm text-text" role="status">
          {line}
        </p>
      </div>
    </div>
  );
}

/** Compact Hoot for a sheet footer or a per-question verdict (static, no bob). */
export function ResultBadge({
  correct,
  total,
  size = 40,
  showLine = true,
}: {
  correct: number;
  total: number;
  size?: number;
  showLine?: boolean;
}) {
  const { pose, line } = resultMood(correct, total);
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <MascotArt pose={pose} size={size} />
      {showLine && <span className="hidden md:inline text-xs text-text-dim truncate">{line}</span>}
    </span>
  );
}
