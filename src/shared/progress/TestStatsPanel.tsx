import { useEffect, useRef, type ReactNode } from 'react';
import type { TestId } from '@/demo/home/catalog';
import { LevelBar, Sparkline, StatusChip, TrendText } from '@/demo/progress/charts';
import { sessionScore } from './analytics';
import { MIN_PRACTICE_ITEMS, closePractice } from './sessions';
import type { Session } from './sessionLog';
import { useTestStats } from './useTestStats';

// One test's statistics in a small card: shown after a round is saved and from
// the "สถิติ" button in every test header. The full history is on
// #/progress/<test>; this card links there.

function Fig({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-text-dim">{label}</dt>
      <dd className="font-display text-xl font-medium text-text leading-tight tabular-nums">{value}</dd>
      {sub && <dd className="text-[11px] text-text-dim truncate">{sub}</dd>}
    </div>
  );
}

export function TestStatsPanel({
  test,
  round,
  onOpenTest,
  onOpenAll,
}: {
  test: TestId;
  /** The round just finished, shown as "รอบนี้" (counted or not). */
  round?: Session;
  /** Open this test's page on #/progress. */
  onOpenTest?: () => void;
  /** Open the progress overview. */
  onOpenAll?: () => void;
}) {
  const { stats: s, target, pending } = useTestStats(test);
  const rounds = s.rounds;
  const lastRound = rounds[rounds.length - 1];
  const shown = round ?? lastRound;
  const need = pending ? Math.max(0, MIN_PRACTICE_ITEMS - pending.n) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <StatusChip status={s.status} />
        <span className="text-xs text-text-dim">
          {rounds.length === 0
            ? 'ยังไม่มีรอบที่บันทึก'
            : `ระดับคิดจาก${s.levelFrom === 'practice' ? 'รอบฝึก' : 'รอบจับเวลา'} ${s.basis.length} รอบ · เป้า ${target}`}
        </span>
      </div>

      <div className="mt-3">
        <LevelBar level={s.level} target={target} status={s.status} />
      </div>

      <dl className="mt-4 grid grid-cols-4 gap-3">
        <Fig label={round ? 'รอบนี้' : 'ล่าสุด'} value={shown ? Math.round(sessionScore(shown)) : '—'} sub={round?.x ? 'ไม่นับ' : undefined} />
        <Fig label="ดีที่สุด" value={s.best === null ? '—' : Math.round(s.best)} />
        <Fig label="แนวโน้ม" value={<TrendText delta={s.delta} className="!text-base" />} />
        <Fig label="รอบที่นับ" value={rounds.length} />
      </dl>

      {rounds.length > 0 && (
        <div className="mt-4 rounded-xl border border-border px-3 py-2">
          <Sparkline rounds={rounds} target={target} width={280} height={40} />
          <p className="mt-1 text-[11px] text-text-dim">
            {Math.min(10, rounds.length)} รอบล่าสุด · จุดทึบ = จับเวลา · จุดกลวง = ฝึก · เส้นประ = เป้า
          </p>
        </div>
      )}

      {pending && pending.n > 0 && (
        <div className="mt-3 rounded-xl bg-bg px-3 py-2.5 text-sm text-text">
          <div>
            รอบฝึกที่กำลังทำ: ถูก <span className="tabular-nums">{pending.r}</span> จาก{' '}
            <span className="tabular-nums">{pending.n}</span> ข้อ
          </div>
          {need > 0 ? (
            <p className="mt-0.5 text-xs text-text-dim">ทำอีกอย่างน้อย {need} ข้อ ถึงจะบันทึกเป็นหนึ่งรอบ</p>
          ) : (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <button
                onClick={() => closePractice(Date.now())}
                className="rounded-lg border border-border-strong bg-bg-card px-3 h-8 text-sm text-text hover:bg-bg-card-hover"
              >
                บันทึกรอบฝึกนี้เลย
              </button>
              <span className="text-xs text-text-dim">หรือบันทึกเองเมื่อออกจากหน้านี้</span>
            </div>
          )}
        </div>
      )}

      {(onOpenTest || onOpenAll) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {onOpenTest && (
            <button
              onClick={onOpenTest}
              className="inline-flex items-center rounded-xl bg-accent px-4 h-10 text-sm font-medium text-white hover:bg-[#0b4fbf]"
            >
              ดูสถิติชุดนี้ทั้งหมด →
            </button>
          )}
          {onOpenAll && (
            <button
              onClick={onOpenAll}
              className="inline-flex items-center rounded-xl border border-border-strong px-4 h-10 text-sm text-text hover:bg-bg-card-hover"
            >
              ภาพรวมพัฒนาการ
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** "Your level / best so far", for the count-this-round prompt. */
export function PriorLine({ test }: { test: TestId }) {
  const { stats: s } = useTestStats(test);
  if (s.level === null) return <p className="mt-0.5 text-xs text-text-dim">รอบแรกของชุดนี้ที่จะเข้าสถิติ</p>;
  return (
    <p className="mt-0.5 text-xs text-text-dim tabular-nums">
      ระดับตอนนี้ {Math.round(s.level)} · ดีที่สุด {s.best === null ? '—' : Math.round(s.best)} · {s.rounds.length} รอบที่นับ
    </p>
  );
}

/** A dialog with one test's statistics (from a test header's "สถิติ" button). */
export function TestStatsSheet({
  test,
  title,
  onClose,
  onOpenProgress,
}: {
  test: TestId;
  title: string;
  onClose: () => void;
  onOpenProgress: (sub?: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-3" onClick={onClose}>
      <div className="absolute inset-0 bg-[#0b1b3f]/30" aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="test-stats-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-border-strong bg-bg-card p-5 shadow-[0_12px_40px_rgba(11,27,63,0.18)]"
      >
        <div className="mb-3 flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-text-dim">สถิติ</div>
            <h2 id="test-stats-title" className="font-display text-lg font-medium text-text leading-snug">
              {title}
            </h2>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="ปิด" className="-mr-1 rounded-md px-2 h-8 text-lg text-text-dim hover:text-text">
            ×
          </button>
        </div>
        <TestStatsPanel
          test={test}
          onOpenTest={() => {
            onClose();
            onOpenProgress(test);
          }}
          onOpenAll={() => {
            onClose();
            onOpenProgress();
          }}
        />
        <p className="mt-3 text-[11px] text-text-dim">ถ้ากดไปหน้าพัฒนาการ ชุดที่ทำค้างในหน้านี้จะหายไป</p>
      </div>
    </div>
  );
}
