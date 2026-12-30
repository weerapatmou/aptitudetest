import type { ReactNode } from 'react';
import { Mascot, type MascotPose } from '@/shared/brand/Mascot';
import { LogoMark } from '@/shared/LogoMark';

/** The centred card the site shows before it opens: PIN, Google sign-in, loading. */
export function GateCard({ pose, title, children }: { pose: MascotPose; title: ReactNode; children?: ReactNode }) {
  return (
    <main className="flex min-h-full items-center justify-center bg-bg px-6 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-bg-card p-8 text-center shadow-[var(--clay)]">
        <div className="mb-6 flex items-center justify-center gap-2">
          <LogoMark />
          <span className="font-display text-lg font-medium text-text">TG Aptitude</span>
        </div>
        <Mascot pose={pose} size={112} />
        <h1 className="mt-4 font-display text-xl font-medium text-text">{title}</h1>
        {children}
      </div>
    </main>
  );
}
