import { useTestStatsContext } from './statsContext';

/** Bar-chart button for a test header. Renders nothing outside a test page. */
export function TestStatsButton({ className }: { className?: string }) {
  const ctx = useTestStatsContext();
  if (!ctx) return null;
  return (
    <button
      type="button"
      onClick={ctx.open}
      aria-label="สถิติของชุดนี้"
      title="สถิติของชุดนี้"
      className={
        'inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-bg-card px-2 h-8 text-xs text-text-dim hover:text-text hover:border-border-strong ' +
        (className ?? '')
      }
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <path d="M2.5 12V8M7 12V3M11.5 12V6" />
      </svg>
      <span className="hidden md:inline">สถิติ</span>
    </button>
  );
}
