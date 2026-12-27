import clsx from 'clsx';
import { fmt, type Frac } from './generate/frac';

/** A term or option value: integers plain, fractions stacked (numerator over denominator). */
export function Num({ v, className }: { v: Frac; className?: string }) {
  if (v.d === 1) return <span className={clsx('tabular-nums', className)}>{fmt(v)}</span>;
  return (
    <span className={clsx('inline-flex items-center align-middle tabular-nums', className)} aria-label={fmt(v)} role="img">
      {v.n < 0 && <span className="mr-[0.05em]">−</span>}
      <span className="inline-flex flex-col items-center leading-none" style={{ fontSize: '0.74em' }} aria-hidden>
        <span className="px-[0.12em]">{Math.abs(v.n)}</span>
        <span className="my-[0.1em] w-full rounded bg-current" style={{ height: 'max(1.5px, 0.08em)' }} />
        <span className="px-[0.12em]">{v.d}</span>
      </span>
    </span>
  );
}
