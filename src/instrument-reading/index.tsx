// Placeholder — replaced by the module implementation.
export function InstrumentReadingTest({ onHome }: { onHome?: () => void }) {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center gap-4 bg-instrument text-text">
      <p className="text-lg font-semibold">Instrument Reading</p>
      <p className="text-sm text-text-dim">กำลังสร้างแบบทดสอบนี้</p>
      <button className="text-sm underline" onClick={onHome}>← หน้าแรก</button>
    </div>
  );
}
