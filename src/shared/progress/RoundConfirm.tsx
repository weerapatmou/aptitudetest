import { useCallback, useEffect, useState } from 'react';
import clsx from 'clsx';
import { ALL_TESTS, type TestId } from '@/demo/home/catalog';
import { ROUND_EVENT, pendingConfirms, resolveConfirm, setCounted, type ConfirmRequest, type RoundEventDetail } from './sessions';
import type { Session, SkipReason } from './sessionLog';
import { sessionScore } from './analytics';
import { PriorLine, TestStatsPanel } from './TestStatsPanel';

// "Count this round?" after a timed round, and "practice saved · don't count"
// after a stretch of practice. Mounted once by the app, over every page, and
// never modal: the result screen behind it stays readable and scrollable.
// Once the user answers, the card turns into that test's statistics, with
// links to its page on #/progress and to the overview.

const REASONS: { id: SkipReason; label: string }[] = [
  { id: 'disturbed', label: 'ถูกรบกวน' },
  { id: 'tech', label: 'เครื่อง/เน็ตมีปัญหา' },
  { id: 'trial', label: 'แค่ลองดู' },
  { id: 'other', label: 'อื่น ๆ' },
];

/** Shown for this long before the practice toast hides itself. */
const TOAST_MS = 8000;

export const testName = (id: TestId) => ALL_TESTS.find((t) => t.id === id)?.thai ?? id;

function roundLine(s: Session): string {
  const parts = [`ถูก ${s.r}`, `ผิด ${s.w}`];
  if (s.b) parts.push(`เว้น/ไม่ทัน ${s.b}`);
  return `${parts.join(' · ')} จาก ${s.n} ข้อ`;
}

export function RoundConfirm({
  onOpenProgress,
  onOpenStats,
  page,
}: {
  /** Open #/progress, or #/progress/<sub> for one test. */
  onOpenProgress?: (sub?: string) => void;
  /** Open one test's statistics dialog. */
  onOpenStats?: (test: TestId) => void;
  /** The current route: leaving the page closes the statistics card. */
  page?: string;
}) {
  const [queue, setQueue] = useState<ConfirmRequest[]>(() => (typeof window === 'undefined' ? [] : pendingConfirms()));
  const [toast, setToast] = useState<Session | null>(null);
  const [skipping, setSkipping] = useState(false);
  /** The round just answered: its test's statistics stay up until closed. */
  const [after, setAfter] = useState<{ session: Session; kept: boolean; label: string; practice?: boolean } | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<RoundEventDetail>).detail;
      setQueue(pendingConfirms());
      if (d?.kind === 'practice' && d.sheet) setAfter({ session: d.session, kept: true, label: testName(d.session.test), practice: true });
      else if (d?.kind === 'practice') setToast(d.session);
    };
    window.addEventListener(ROUND_EVENT, on);
    return () => window.removeEventListener(ROUND_EVENT, on);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => setAfter(null), [page]);

  const current = queue[0];
  useEffect(() => setSkipping(false), [current?.id]);

  const answer = useCallback(
    (keep: boolean, why?: SkipReason) => {
      if (!current) return;
      const main = current.sessions[0]!;
      const label = current.sessions.length > 1 ? `จำลองสอบ Pro 1 · ${current.sessions.length - 1} พาร์ท` : testName(main.test);
      resolveConfirm(current.id, keep, why);
      setAfter({ session: keep ? main : { ...main, x: 1 }, kept: keep, label });
      setToast(null);
      setQueue(pendingConfirms());
    },
    [current],
  );

  if (current) {
    const main = current.sessions[0]!;
    const isSim = current.sessions.length > 1;
    return (
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:pb-5 pointer-events-none">
        <div
          role="dialog"
          aria-labelledby="round-confirm-title"
          className="pointer-events-auto mx-auto max-w-lg rounded-2xl border border-border-strong bg-bg-card p-4 sm:p-5 shadow-[0_12px_40px_rgba(11,27,63,0.18)]"
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 id="round-confirm-title" className="font-display text-lg font-medium text-text leading-snug">
                บันทึกรอบนี้เข้าสถิติไหม?
              </h2>
              <p className="mt-1 text-sm text-text-dim">
                <span className="text-text">{isSim ? `จำลองสอบ Pro 1 · ${current.sessions.length - 1} พาร์ท` : testName(main.test)}</span>
                {' · '}
                {roundLine(main)}
              </p>
              <p className="mt-0.5 text-sm text-text-dim">
                คะแนนรอบนี้ <span className="font-medium text-text tabular-nums">{Math.round(sessionScore(main))}</span> / 100
                {main.k ? <span className="text-xs"> (หักคะแนนตอบผิดแบบข้อสอบจริง)</span> : null}
              </p>
              <PriorLine test={main.test} />
            </div>
            {queue.length > 1 && <span className="shrink-0 text-xs text-text-dim tabular-nums">+{queue.length - 1} รอบ</span>}
          </div>

          {skipping ? (
            <div className="mt-4">
              <div className="text-sm text-text">ไม่นับเพราะอะไร</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {REASONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => answer(false, r.id)}
                    className="rounded-lg border border-border bg-bg-card px-3 h-9 text-sm text-text hover:border-border-strong"
                  >
                    {r.label}
                  </button>
                ))}
                <button onClick={() => setSkipping(false)} className="px-2 h-9 text-sm text-text-dim hover:text-text">
                  ย้อนกลับ
                </button>
              </div>
              <p className="mt-2 text-xs text-text-dim">รอบนี้จะไม่ถูกนำไปคิดระดับ แต่ยังกดนับกลับได้ในหน้าพัฒนาการ</p>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() => answer(true)}
                className="inline-flex items-center rounded-xl bg-accent px-5 h-11 font-medium text-white hover:bg-[#0b4fbf] active:scale-[0.98] transition-[background-color,transform]"
              >
                บันทึก
              </button>
              <button
                onClick={() => setSkipping(true)}
                className="inline-flex items-center rounded-xl border border-border-strong px-4 h-11 text-text hover:bg-bg-card-hover"
              >
                ไม่นับรอบนี้
              </button>
              <span className="text-xs text-text-dim sm:ml-auto">เช่น ถูกรบกวนระหว่างทำ หรือแค่ลองดู</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (after) {
    const test = after.session.test;
    const close = () => setAfter(null);
    return (
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:pb-5 pointer-events-none">
        <div
          role="region"
          aria-labelledby="round-after-title"
          className="pointer-events-auto mx-auto max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-border-strong bg-bg-card p-4 sm:p-5 shadow-[0_12px_40px_rgba(11,27,63,0.18)]"
        >
          <div className="mb-3 flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs text-text-dim">
                {after.kept ? (after.practice ? 'บันทึกเป็นรอบฝึกแล้ว · ' : 'บันทึกเข้าสถิติแล้ว') : 'รอบนี้ไม่นับ (นับกลับได้ในหน้าพัฒนาการ)'}
                {after.kept && after.practice && (
                  <button
                    onClick={() => {
                      setCounted(after.session.id, false, 'other');
                      setAfter({ ...after, kept: false, session: { ...after.session, x: 1 } });
                    }}
                    className="text-accent hover:underline underline-offset-4"
                  >
                    ไม่นับรอบนี้
                  </button>
                )}
              </div>
              <h2 id="round-after-title" className="font-display text-lg font-medium text-text leading-snug">
                สถิติ {after.label}
              </h2>
            </div>
            <button onClick={close} aria-label="ปิด" className="-mr-1 rounded-md px-2 h-8 text-lg text-text-dim hover:text-text">
              ×
            </button>
          </div>
          <TestStatsPanel
            test={test}
            round={after.session}
            onOpenTest={
              onOpenProgress
                ? () => {
                    close();
                    onOpenProgress(test);
                  }
                : undefined
            }
            onOpenAll={
              onOpenProgress
                ? () => {
                    close();
                    onOpenProgress();
                  }
                : undefined
            }
          />
        </div>
      </div>
    );
  }

  if (!toast) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:pb-5 pointer-events-none">
      <div
        role="status"
        className={clsx(
          'pointer-events-auto mx-auto max-w-lg rounded-2xl border border-border-strong bg-bg-card px-4 py-3',
          'flex flex-wrap items-center gap-x-3 gap-y-1 shadow-[0_12px_40px_rgba(11,27,63,0.18)]',
        )}
      >
        <span className="text-sm text-text min-w-0 flex-1">
          บันทึกการฝึก <span className="font-medium">{testName(toast.test)}</span>{' '}
          <span className="text-text-dim tabular-nums">
            {toast.n} ข้อ ถูก {toast.r}
          </span>
        </span>
        <button
          onClick={() => {
            setCounted(toast.id, false, 'other');
            setToast(null);
          }}
          className="text-sm font-medium text-accent hover:underline underline-offset-4"
        >
          ไม่นับ
        </button>
        {(onOpenStats || onOpenProgress) && (
          <button
            onClick={() => {
              setToast(null);
              if (onOpenStats) onOpenStats(toast.test);
              else onOpenProgress?.(toast.test);
            }}
            className="text-sm text-text-dim hover:text-text"
          >
            ดูสถิติ
          </button>
        )}
        <button onClick={() => setToast(null)} aria-label="ปิด" className="text-text-dim hover:text-text px-1">
          ×
        </button>
      </div>
    </div>
  );
}
