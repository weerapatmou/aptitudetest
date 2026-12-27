import { useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { PartShell, pro1Part, useNoSkipCursor } from '@/pro1';
import { reportResult } from '@/shared/progress';
import { CHOICES, ITEMS_PER_PAGE } from './difficulty';
import { ROLE_TH, type Outcome } from './grade';
import { PageView, TargetIcon, type Ring } from './PageView';
import { explain } from './Review';
import { SHAPE_TH, type Session } from './types';

export const TEST_ID = 'pro1-shape-scanning' as const;
const SPEC = pro1Part('shape-scanning');

export type RunMode = 'practice' | 'exam' | 'simulation';

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * One run of the part. Answers go strictly in order (useNoSkipCursor): only
 * the current item can be answered and the next target appears at once. In
 * practice, each answer is checked and explained before "next".
 */
export function Runner({
  session,
  mode,
  badge,
  onHome,
  onFinish,
}: {
  session: Session;
  mode: RunMode;
  badge?: string;
  onHome?: () => void;
  onFinish: (o: Outcome) => void;
}) {
  const total = session.items.length;
  const { cursor, answer } = useNoSkipCursor<number>(total);
  const picks = useRef<(number | null)[]>(Array(total).fill(null));
  const ms = useRef<number[]>(Array(total).fill(0));
  const startAt = useRef(now());
  const shownAt = useRef(now());
  const doneRef = useRef(false);
  /** Answered count, updated synchronously so two fast presses never answer one item twice. */
  const posRef = useRef(0);
  const [done, setDone] = useState(false);
  /** Practice: the item whose feedback is showing (the cursor has already moved on). */
  const [feedback, setFeedback] = useState<number | null>(null);
  const practice = mode === 'practice';
  const limit = practice ? null : SPEC.seconds;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    const elapsed = (now() - startAt.current) / 1000;
    onFinish({ picks: picks.current.slice(), ms: ms.current.slice(), elapsedSec: limit ? Math.min(limit, elapsed) : elapsed });
  }, [onFinish, limit]);

  const choose = useCallback(
    (choice: number) => {
      const i = posRef.current;
      if (doneRef.current || feedback !== null || i >= total || choice < 0 || choice >= CHOICES) return;
      posRef.current = i + 1;
      picks.current[i] = choice;
      ms.current[i] = now() - shownAt.current;
      shownAt.current = now();
      answer(choice);
      if (practice) {
        reportResult(TEST_ID, choice === session.items[i]!.answer ? 1 : 0, 1);
        setFeedback(i);
      } else if (i + 1 >= total) finish();
    },
    [total, feedback, answer, practice, session.items, finish],
  );

  const next = useCallback(() => {
    if (feedback === null) return;
    setFeedback(null);
    shownAt.current = now();
    if (feedback + 1 >= total) finish();
  }, [feedback, total, finish]);

  const shown = feedback ?? Math.min(cursor, total - 1);
  const item = session.items[shown]!;
  const page = session.pages[item.page]!;

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (feedback !== null) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          next();
        }
        return;
      }
      if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        choose(Number(e.key) - 1);
        return;
      }
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        const k = item.choices.findIndex((c) => c.letter === e.key.toUpperCase());
        if (k >= 0) {
          e.preventDefault();
          choose(k);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, feedback, next, choose, item]);

  const fbPick = feedback !== null ? picks.current[feedback]! : null;
  const fbOk = feedback !== null && fbPick === item.answer;
  const rings: Ring[] = [];
  if (feedback !== null) {
    rings.push({ cellIndex: item.cellIndex, color: '#16a34a', label: `${item.number} → ${page.cells[item.cellIndex]!.letter}`, pulse: true });
    const pc = item.choices[fbPick!]!;
    if (!fbOk && pc.cellIndex !== null && pc.role !== 'target')
      rings.push({ cellIndex: pc.cellIndex, color: '#dc2626', label: pc.role === 'random' ? 'ที่เลือก' : ROLE_TH[pc.role], below: true });
    for (const d of item.decoys)
      if (d.cellIndex !== pc.cellIndex) rings.push({ cellIndex: d.cellIndex, color: '#d97706', dashed: true });
  }

  const pageNo = item.page + 1;
  const inPage = (shown % ITEMS_PER_PAGE) + 1;

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={badge}
      limitSec={limit}
      running={!done}
      onExpire={finish}
      done={cursor}
      total={total}
      onSubmit={finish}
      submitLabel={practice ? 'จบการฝึก' : 'ส่งคำตอบ'}
      onHome={onHome}
      noSkip
    >
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_17rem] md:items-start md:gap-6">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center justify-between text-xs text-text-dim">
            <span>
              หน้า {pageNo}/{session.pages.length}
            </span>
            <span className="sm:hidden text-accent-warm">ห้ามข้ามข้อ</span>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-white md:inline-block">
            <PageView
              key={page.index}
              page={page}
              rings={rings}
              className="w-full h-auto md:w-auto md:h-[min(860px,calc(100vh-160px))]"
            />
          </div>
        </div>

        <aside className="sticky bottom-0 z-20 -mx-3 border-t border-border bg-bg px-3 pb-3 pt-2 md:top-20 md:mx-0 md:rounded-2xl md:border md:bg-bg-card md:p-4">
          <div className="flex items-center gap-3 md:flex-col md:items-stretch">
            <div className="flex items-center gap-2 md:gap-3" data-testid="target">
              <TargetIcon kind={item.kind} number={item.number} size={52} className="shrink-0 md:h-[84px] md:w-[84px]" />
              <div className="text-xs leading-tight text-text-dim">
                <div className="tabular-nums">
                  ข้อ {shown + 1}/{total}
                </div>
                <div className="hidden md:block">
                  หา{SHAPE_TH[item.kind]}ที่มีเลข <b className="text-text">{item.number}</b>
                </div>
                <div className="hidden md:block">ข้อ {inPage} ของหน้านี้</div>
              </div>
            </div>
            <div className="grid flex-1 grid-cols-5 gap-1.5 md:gap-2" role="group" aria-label="ตัวเลือก">
              {item.choices.map((c, k) => {
                const isPick = feedback !== null && fbPick === k;
                const isAns = feedback !== null && k === item.answer;
                return (
                  <button
                    key={k}
                    onClick={() => choose(k)}
                    disabled={feedback !== null || done}
                    aria-label={`ตัวเลือก ${c.letter}`}
                    className={clsx(
                      'relative flex h-12 items-center justify-center rounded-lg border-2 font-display text-xl font-semibold md:h-14 md:text-2xl',
                      isAns
                        ? 'border-correct bg-correct/10 text-correct'
                        : isPick
                          ? 'border-wrong bg-wrong/10 text-wrong'
                          : 'border-border bg-bg-card text-text hover:border-accent enabled:active:bg-accent/10',
                    )}
                  >
                    {c.letter}
                    <span className="absolute right-1 top-0.5 hidden text-[10px] font-normal text-text-dim md:inline">{k + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {practice && feedback !== null && (
            <div className="mt-2 rounded-lg border border-border bg-bg-card p-2.5 text-sm md:mt-3" aria-live="polite">
              <div className={clsx('font-medium', fbOk ? 'text-correct' : 'text-wrong')}>{fbOk ? 'ถูกต้อง' : `ยังไม่ถูก — เฉลย ${item.choices[item.answer]!.letter}`}</div>
              <p className="mt-1 text-xs leading-relaxed text-text-dim">{explain(session, item, fbPick)}</p>
              <button onClick={next} className="mt-2 w-full rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90">
                {feedback + 1 >= total ? 'ดูสรุป' : 'ถัดไป'} <span className="opacity-70">(Enter)</span>
              </button>
            </div>
          )}
          {!practice && <p className="mt-2 hidden text-xs text-text-dim md:block">กดตัวอักษร หรือ 1–5 · ตอบแล้วไปข้อถัดไปทันที ย้อนกลับไม่ได้</p>}
        </aside>
      </div>
    </PartShell>
  );
}
