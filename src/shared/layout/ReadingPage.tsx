import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Mascot } from '@/shared/brand/Mascot';
import type { MascotPose } from '@/shared/brand/MascotArt';
import { MobileToc, PageToc, type TocGroup } from './PageToc';

/**
 * Layout for long pages people read: title and lead, an optional contents
 * list (right on desktop, a sticky bar on phones), and a text column kept to
 * a readable width.
 */
export function ReadingPage({
  title,
  lead,
  meta,
  mascot,
  toc,
  read,
  children,
  className,
}: {
  title: ReactNode;
  lead?: ReactNode;
  /** Small line under the lead, e.g. progress. */
  meta?: ReactNode;
  mascot?: MascotPose;
  toc?: TocGroup[];
  read?: string[];
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx('grid gap-10 lg:gap-12', toc && 'lg:grid-cols-[minmax(0,1fr)_220px]')}>
      <div className="min-w-0 max-w-[46rem]">
        <PageTitle title={title} lead={lead} meta={meta} mascot={mascot} />
        {toc && (
          <div className="mt-6">
            <MobileToc groups={toc} read={read} />
          </div>
        )}
        <div className={clsx('reading mt-10 space-y-16', className)}>{children}</div>
      </div>
      {toc && (
        <aside className="hidden lg:block">
          <PageToc groups={toc} read={read} />
        </aside>
      )}
    </div>
  );
}

/** Page title block used across sections: one size, one mascot breakpoint. */
export function PageTitle({ title, lead, meta, mascot }: { title: ReactNode; lead?: ReactNode; meta?: ReactNode; mascot?: MascotPose }) {
  return (
    <div className="flex items-start gap-6">
      <div className="min-w-0">
        <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight text-text">{title}</h1>
        {lead && <p className="mt-3 text-text-dim leading-relaxed max-w-2xl">{lead}</p>}
        {meta && <div className="mt-3 text-sm text-text-dim">{meta}</div>}
      </div>
      {/* Wrapped: Mascot sets inline-block itself, which would beat `hidden`. */}
      {mascot && (
        <div className="hidden md:block shrink-0 ml-auto">
          <Mascot pose={mascot} size={88} />
        </div>
      )}
    </div>
  );
}
