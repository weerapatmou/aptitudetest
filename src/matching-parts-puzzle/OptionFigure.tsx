import type { MatchingPuzzle, Option } from './types';
import { Piece } from './Piece';

type Props = {
  option: Option;
  /** The question's shared viewBox, so all four options use one scale. */
  viewBox: MatchingPuzzle['viewBox'];
  /** When true, both pieces animate from their scrambled poses into place. */
  snap?: boolean;
  className?: string;
  ariaLabel?: string;
};

export function OptionFigure({ option, viewBox, snap = false, className, ariaLabel }: Props) {
  const { vbX, vbY, vbW, vbH } = viewBox;
  return (
    <svg
      viewBox={`${vbX.toFixed(2)} ${vbY.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      <Piece piece={option.pieces[0]} snap={snap} staggerIndex={0} />
      <Piece piece={option.pieces[1]} snap={snap} staggerIndex={1} />
    </svg>
  );
}
