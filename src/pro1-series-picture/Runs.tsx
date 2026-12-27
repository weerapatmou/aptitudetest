import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PartShell, PartSummary, makePartResult, pro1Part, type ItemOutcome, type PartResult } from '@/pro1';
import { reportResult } from '@/shared/progress';
import { ItemBoard, nextActive, placePick, tapSlot, type Slot } from './ItemBoard';
import { ReviewCard, itemStatus, ruleChips } from './ReviewCard';
import { LETTERS, type Picks, type SeriesItem } from './types';

export const TEST_ID = 'pro1-series-picture' as const;
export const PART_ID = 'series-picture' as const;
/** Answer pairs per item (6 × 5 ordered picks): the k of the formula-score note. */
export const PAIR_K = 30;

const SPEC = pro1Part(PART_ID);

function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** A–F fill the active slot, Backspace clears, arrows / Enter move on. */
function useBoardKeys(enabled: boolean, h: { pick: (i: number) => void; back: () => void; next?: () => void; prev?: () => void; enter?: () => void }) {
  const ref = useRef(h);
  ref.current = h;
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      const i = 'abcdef'.indexOf(k);
      if (k.length === 1 && i >= 0) {
        e.preventDefault();
        ref.current.pick(i);
      } else if (k === 'backspace' || k === 'delete') {
        e.preventDefault();
        ref.current.back();
      } else if (k === 'arrowright' && ref.current.next) ref.current.next();
      else if (k === 'arrowleft' && ref.current.prev) ref.current.prev();
      else if (k === 'enter' && ref.current.enter) {
        e.preventDefault();
        ref.current.enter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}

/** Clear the last filled slot (7 before 6) and make it active. */
function backspace(p: Picks): { picks: Picks; active: Slot | null } {
  if (p[1] !== null) return tapSlot(p, 1);
  if (p[0] !== null) return tapSlot(p, 0);
  return { picks: p, active: 0 };
}

export function outcomesOf(items: SeriesItem[], picks: Picks[], ms: number[]): ItemOutcome[] {
  return items.map((it, i) => {
    const s = itemStatus(it, picks[i] ?? [null, null]);
    return { correct: s === 'blank' ? null : s === 'right', ms: Math.round(ms[i] ?? 0) };
  });
}

export function slotStats(items: SeriesItem[], picks: Picks[]) {
  let slotRight = 0;
  let half = 0;
  items.forEach((it, i) => {
    const p = picks[i] ?? [null, null];
    const r = (p[0] === it.answer[0] ? 1 : 0) + (p[1] === it.answer[1] ? 1 : 0);
    slotRight += r;
    if (r === 1) half++;
  });
  return { slotRight, slotTotal: items.length * 2, half };
}

function ReviewList({ items, picks, animate }: { items: SeriesItem[]; picks: Picks[]; animate: boolean }) {
  return (
    <div className="mt-6 flex flex-col gap-4" data-testid="review-list">
      <h2 className="font-display text-xl">เฉลยทีละข้อ</h2>
      {items.map((it, i) => (
        <ReviewCard key={it.id + i} item={it} index={i} picks={picks[i] ?? [null, null]} animate={animate} />
      ))}
    </div>
  );
}

// ── exam / simulation ────────────────────────────────────────────────────────

/**
 * The real format: all items on the clock, free navigation, blanks allowed,
 * no feedback until submit or time-out. Calls `onFinish` exactly once, then
 * stays mounted and shows the item-by-item review (plus `after`, if given).
 */
export function ExamRun({
  items,
  limitSec,
  badge,
  onHome,
  onFinish,
  after,
}: {
  items: SeriesItem[];
  limitSec: number;
  badge: string;
  onHome?: () => void;
  onFinish: (r: PartResult, picks: Picks[]) => void;
  after?: (r: PartResult, picks: Picks[]) => ReactNode;
}) {
  const n = items.length;
  const [picks, setPicks] = useState<Picks[]>(() => items.map(() => [null, null]));
  const [actives, setActives] = useState<(Slot | null)[]>(() => items.map(() => 0));
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<PartResult | null>(null);
  const ms = useRef<number[]>(items.map(() => 0));
  const entered = useRef(now());
  const started = useRef(now());
  const done = useRef(false);
  const picksRef = useRef(picks);
  picksRef.current = picks;
  const idxRef = useRef(idx);
  idxRef.current = idx;

  const leave = useCallback(() => {
    const t = now();
    ms.current[idxRef.current] = (ms.current[idxRef.current] ?? 0) + (t - entered.current);
    entered.current = t;
  }, []);

  const go = useCallback(
    (i: number) => {
      if (i < 0 || i >= n || i === idxRef.current) return;
      leave();
      setIdx(i);
    },
    [n, leave],
  );

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    leave();
    const p = picksRef.current;
    const elapsed = Math.min(limitSec, (now() - started.current) / 1000);
    const st = slotStats(items, p);
    const r = makePartResult(PART_ID, outcomesOf(items, p, ms.current), elapsed, PAIR_K, {
      slotRight: st.slotRight,
      slotTotal: st.slotTotal,
      halfItems: st.half,
    });
    setResult(r);
    toTop();
    onFinish(r, p);
  }, [items, limitSec, leave, onFinish]);

  const setItem = (i: number, v: { picks: Picks; active: Slot | null }) => {
    setPicks((a) => a.map((x, j) => (j === i ? v.picks : x)));
    setActives((a) => a.map((x, j) => (j === i ? v.active : x)));
  };

  const item = items[idx]!;
  const p = picks[idx]!;
  const active = actives[idx] ?? nextActive(p);
  const finished = result !== null;

  useBoardKeys(!finished, {
    pick: (o) => setItem(idx, placePick(p, active, o)),
    back: () => setItem(idx, backspace(p)),
    next: () => go(idx + 1),
    prev: () => go(idx - 1),
    enter: () => go(idx + 1),
  });

  const answered = picks.filter((x) => x[0] !== null && x[1] !== null).length;

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={badge}
      limitSec={limitSec}
      running={!finished}
      onExpire={finish}
      done={answered}
      total={n}
      onSubmit={finished ? undefined : finish}
      onHome={onHome}
    >
      {!finished ? (
        <div className="mx-auto max-w-5xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="font-mono text-xs text-text-dim">
              ข้อ <span className="text-text">{idx + 1}</span> / {n}
            </div>
            <div className="text-xs text-text-dim">เลือกภาพที่ 6 และ 7 ต่อจากภาพ 1–5</div>
          </div>
          <div className="rounded-2xl border border-border bg-bg-card p-2 sm:p-4">
            <ItemBoard
              item={item}
              picks={p}
              active={active}
              onPick={(o) => setItem(idx, placePick(p, active, o))}
              onSlot={(s) => setItem(idx, tapSlot(p, s))}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => go(idx - 1)}
              disabled={idx === 0}
              className="rounded-lg border border-border px-3 py-2 text-sm text-text-dim hover:text-text disabled:opacity-40"
            >
              ← ก่อนหน้า
            </button>
            {idx < n - 1 ? (
              <button type="button" onClick={() => go(idx + 1)} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                ถัดไป →
              </button>
            ) : (
              <button type="button" onClick={finish} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                ส่งคำตอบ
              </button>
            )}
          </div>
          <nav className="mt-4 flex flex-wrap gap-1.5" aria-label="ข้อทั้งหมด">
            {picks.map((x, i) => {
              const full = x[0] !== null && x[1] !== null;
              const partial = !full && (x[0] !== null || x[1] !== null);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`ไปข้อ ${i + 1}`}
                  aria-current={i === idx ? 'true' : undefined}
                  className={clsx(
                    'h-8 w-8 rounded-md border font-mono text-xs tabular-nums',
                    full ? 'border-accent bg-accent text-white' : partial ? 'border-accent text-accent bg-accent/10' : 'border-border text-text-dim bg-white',
                    i === idx && 'ring-2 ring-accent/40',
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </nav>
          <p className="mt-3 text-[11px] text-text-dim">
            ข้อหนึ่งได้คะแนนเมื่อตอบถูกทั้งภาพที่ 6 และ 7 · เว้นว่างได้ · กลับไปแก้ข้อก่อนหน้าได้จนกว่าจะส่ง
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl">
          {after?.(result, picks)}
          <ReviewList items={items} picks={picks} animate />
        </div>
      )}
    </PartShell>
  );
}

// ── practice ─────────────────────────────────────────────────────────────────

/**
 * One item at a time, checked as soon as both slots are filled and the taker
 * presses ตรวจ, with the teaching review right under it. "ดูกฎ" shows the
 * item's rules before answering.
 */
export function PracticeRun({
  items,
  badge,
  onHome,
  onAgain,
  onSetup,
  onFinish,
}: {
  items: SeriesItem[];
  badge: string;
  onHome?: () => void;
  onAgain?: () => void;
  onSetup?: () => void;
  /** Called once, when the summary first shows. */
  onFinish?: (r: PartResult) => void;
}) {
  const n = items.length;
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Picks>([null, null]);
  const [active, setActive] = useState<Slot | null>(0);
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const [log, setLog] = useState<Picks[]>([]);
  const [ms, setMs] = useState<number[]>([]);
  const [summary, setSummary] = useState(false);
  const entered = useRef(now());
  const started = useRef(now());
  const finishedRef = useRef(false);
  const item = items[idx]!;

  const check = () => {
    if (checked || picks[0] === null || picks[1] === null) return;
    setChecked(true);
    setLog((l) => [...l, picks]);
    setMs((m) => [...m, now() - entered.current]);
    reportResult(TEST_ID, itemStatus(item, picks) === 'right' ? 1 : 0, 1);
  };
  const endPractice = () => {
    setSummary(true);
    toTop();
  };
  const next = () => {
    if (!checked) return;
    if (idx + 1 >= n) {
      endPractice();
      return;
    }
    setIdx(idx + 1);
    setPicks([null, null]);
    setActive(0);
    setChecked(false);
    setHint(false);
    entered.current = now();
    toTop();
  };

  useBoardKeys(!checked && !summary, {
    pick: (o) => {
      const v = placePick(picks, active, o);
      setPicks(v.picks);
      setActive(v.active);
    },
    back: () => {
      const v = backspace(picks);
      setPicks(v.picks);
      setActive(v.active);
    },
    enter: check,
  });
  useBoardKeys(checked && !summary, { pick: () => {}, back: () => {}, enter: next, next });

  const doneItems = items.slice(0, log.length);
  const result = makePartResult(PART_ID, outcomesOf(doneItems, log, ms), (now() - started.current) / 1000, PAIR_K);
  useEffect(() => {
    if (!summary || finishedRef.current) return;
    finishedRef.current = true;
    onFinish?.(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={badge}
      limitSec={null}
      running={!summary}
      onExpire={() => {}}
      done={log.length}
      total={n}
      onSubmit={summary ? undefined : endPractice}
      submitLabel="จบฝึก"
      onHome={onHome}
    >
      {summary ? (
        <div className="mx-auto max-w-3xl">
          <PartSummary
            result={result}
            spec={SPEC}
            actions={
              onAgain || onSetup ? (
                <>
                  {onAgain && (
                    <button type="button" onClick={onAgain} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                      ฝึกชุดใหม่
                    </button>
                  )}
                  {onSetup && (
                    <button type="button" onClick={onSetup} className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim hover:text-text">
                      เลือกระดับ / โหมด
                    </button>
                  )}
                </>
              ) : undefined
            }
          >
            <p className="mt-3 text-xs text-text-dim">ฝึกไป {log.length} ข้อ — ข้อที่ถูกช่องเดียว {slotStats(doneItems, log).half} ข้อ</p>
          </PartSummary>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="font-mono text-xs text-text-dim">
              ข้อ <span className="text-text">{idx + 1}</span> / {n}
            </div>
            {!checked && (
              <button
                type="button"
                onClick={() => setHint((h) => !h)}
                aria-expanded={hint}
                className="rounded-full border border-accent/40 px-3 py-1 text-xs text-accent hover:bg-accent/5"
              >
                {hint ? 'ซ่อนกฎ' : 'ดูกฎ'}
              </button>
            )}
          </div>
          {hint && !checked && (
            <div className="mb-3 rounded-xl border border-accent/30 bg-accent/5 px-3 py-2 text-sm" data-testid="hint">
              <div className="text-xs text-text-dim mb-1">กฎของข้อนี้</div>
              <ul className="list-disc pl-5 space-y-0.5">
                {ruleChips(item).map((c) => (
                  <li key={c.rule.key} style={{ color: c.color }}>
                    {c.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!checked ? (
            <div className="rounded-2xl border border-border bg-bg-card p-2 sm:p-4">
              <ItemBoard
                item={item}
                picks={picks}
                active={active}
                onPick={(o) => {
                  const v = placePick(picks, active, o);
                  setPicks(v.picks);
                  setActive(v.active);
                }}
                onSlot={(s) => {
                  const v = tapSlot(picks, s);
                  setPicks(v.picks);
                  setActive(v.active);
                }}
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={check}
                  disabled={picks[0] === null || picks[1] === null}
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
                >
                  ตรวจคำตอบ
                </button>
              </div>
            </div>
          ) : (
            <>
              <ReviewCard item={item} index={idx} picks={picks} />
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-text-dim">
                  คุณตอบ 6 = {LETTERS[picks[0]!]} · 7 = {LETTERS[picks[1]!]}
                </span>
                <button type="button" onClick={next} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                  {idx + 1 >= n ? 'ดูสรุป →' : 'ข้อต่อไป →'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </PartShell>
  );
}
