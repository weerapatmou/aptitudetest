/** Temporary page while a Pro 1 module is being built. */
export function Pro1Placeholder({ title, onHome, prefix = 'Pro 1 · ' }: { title: string; onHome?: () => void; prefix?: string }) {
  return (
    <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center gap-4 p-8">
      <div className="font-display text-2xl">{prefix}{title}</div>
      <p className="text-text-dim">กำลังสร้าง</p>
      {onHome && (
        <button onClick={onHome} className="rounded-lg border border-border px-3 py-1.5 text-sm">
          ← กลับหน้าแรก
        </button>
      )}
    </div>
  );
}
