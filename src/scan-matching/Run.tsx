// One board being answered: the two grids, a sticky input bar (type "7S" or
// click a tile in each group), the entered pairs as chips, and live stats.
// Practice: ✓/✗ at once. Exam: countdown, no marks until the end.

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import clsx from 'clsx';
import { PartShell } from '@/pro1';
import { pairKey, parsePair } from './parse';
import { enterPair, initialRun, removePair, type Feedback, type RunMode, type RunState } from './session';
import { GroupGrid, Tile, type TileLook } from './Tile';
import { PAIRS, type Board, type Entry } from './types';

export type BoardRecord = {
  board: Board;
  /** The final list of pairs. */
  entries: Entry[];
  /** Practice: every wrong try, removed ones included. */
  wrongLog: Entry[];
  wrongTotal: number;
  bestStreak: number;
  elapsedSec: number;
  mode: RunMode;
};

const finePointer = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches;

export function BoardRun({
  board,
  mode,
  limitSec,
  badge,
  onDone,
  onHome,
  onHelp,
  boardNo,
  boards,
}: {
  board: Board;
  mode: RunMode;
  /** Exam countdown; null in practice. */
  limitSec: number | null;
  badge: string;
  onDone: (r: BoardRecord) => void;
  onHome?: () => void;
  onHelp?: () => void;
  boardNo?: number;
  boards?: number;
}) {
  const [run, setRun] = useState<RunState>(initialRun);
  const [text, setText] = useState('');
  const [fb, setFb] = useState<Feedback | null>(null);
  const [sel, setSel] = useState<{ group: 1 | 2; label: string } | null>(null);
  const runRef = useRef(run);
  runRef.current = run;
  const doneRef = useRef(false);
  const startRef = useRef(performance.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const practice = mode === 'practice';

  const finish = useCallback(
    (expired: boolean) => {
      if (doneRef.current) return;
      doneRef.current = true;
      const s = runRef.current;
      const raw = (performance.now() - startRef.current) / 1000;
      const elapsedSec = limitSec ? (expired ? limitSec : Math.min(limitSec, raw)) : raw;
      onDone({ board, entries: s.entries, wrongLog: s.wrongLog, wrongTotal: s.wrongTotal, bestStreak: s.bestStreak, elapsedSec, mode });
    },
    [board, limitSec, mode, onDone],
  );

  const submitPair = useCallback(
    (num: number, letter: string) => {
      if (doneRef.current) return;
      const { state, fb: f, added } = enterPair(board, runRef.current, num, letter, mode);
      runRef.current = state;
      setRun(state);
      setFb(f);
      setSel(null);
      if (!added) return;
      const right = state.entries.filter((e) => e.correct).length;
      if (practice && right === PAIRS) {
        finish(false);
        return;
      }
      if (!practice && state.entries.length >= PAIRS) {
        // Let the list repaint before the question.
        window.setTimeout(() => {
          if (!doneRef.current && runRef.current.entries.length >= PAIRS && window.confirm('ใส่ครบ 20 คู่แล้ว ส่งคำตอบเลยไหม?')) finish(false);
        }, 0);
      }
    },
    [board, mode, practice, finish],
  );

  const onSubmitText = (e?: FormEvent) => {
    e?.preventDefault();
    if (doneRef.current) return;
    const p = parsePair(text);
    if (!p.ok) {
      setFb({ tone: 'bad', text: p.error });
      return;
    }
    setText('');
    submitPair(p.num, p.letter);
  };

  const clickTile = (group: 1 | 2, label: string) => {
    if (doneRef.current) return;
    if (!sel || sel.group === group) {
      setSel(sel && sel.label === label && sel.group === group ? null : { group, label });
      setFb({ tone: 'info', text: `เลือก ${label} แล้ว — คลิกรูปใน${group === 1 ? 'กลุ่ม 2' : 'กลุ่ม 1'}` });
      return;
    }
    const num = Number(group === 1 ? label : sel.label);
    const letter = group === 2 ? label : sel.label;
    submitPair(num, letter);
  };

  const remove = (e: Entry) => {
    const next = removePair(runRef.current, e.num, e.letter, mode);
    runRef.current = next;
    setRun(next);
    setFb({ tone: 'info', text: `ลบ ${pairKey(e.num, e.letter)} แล้ว` });
  };

  const submitAll = () => {
    if (!practice) {
      const n = runRef.current.entries.length;
      if (n < PAIRS && !window.confirm(`ใส่ไป ${n} จาก 20 คู่ ส่งคำตอบเลยไหม?`)) return;
    }
    finish(false);
  };

  useEffect(() => {
    if (finePointer()) inputRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setSel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const listed = run.entries;
  const usedNum = new Map(listed.map((e) => [String(e.num), e]));
  const usedLetter = new Map(listed.map((e) => [e.letter, e]));
  const lookOf = (group: 1 | 2, label: string): TileLook => {
    if (sel && sel.group === group && sel.label === label) return 'selected';
    const e = group === 1 ? usedNum.get(label) : usedLetter.get(label);
    if (!e) return 'plain';
    if (practice && !e.correct) return 'wrong';
    return 'used';
  };

  const right = listed.filter((e) => e.correct).length;
  const tries = right + run.wrongTotal;
  return (
    <PartShell
      title="Scan Similarity Matching"
      thai="จับคู่รูปที่เหมือน"
      prefix=""
      badge={badge}
      limitSec={limitSec}
      running={!doneRef.current}
      onExpire={() => finish(true)}
      done={listed.length}
      total={PAIRS}
      onSubmit={submitAll}
      submitLabel={practice ? 'จบกระดานนี้' : 'ส่งคำตอบ'}
      onHome={onHome}
    >
      <div data-board className="mx-auto max-w-4xl">
        {/* One compact line on a phone so both grids and the input bar fit on screen. */}
        <p className="mb-1 hidden text-xs text-text-dim sm:block">หาคู่รูปที่เหมือนกันทุกจุดข้ามสองกลุ่ม แล้วพิมพ์ เช่น 7S (หรือคลิกรูปในแต่ละกลุ่ม)</p>
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] tabular-nums sm:gap-x-4 sm:text-sm" data-stats>
          <span>
            ใส่แล้ว <b>{listed.length}</b>/{PAIRS}
          </span>
          {practice && (
            <>
              <span>
                ถูก <b className="text-correct">{right}</b>
              </span>
              <span>แม่น {tries ? Math.round((right / tries) * 100) : 0}%</span>
              <span>ต่อเนื่อง {run.streak}</span>
            </>
          )}
          {boards && boards > 1 && (
            <span className="rounded-full border border-border px-2 py-px text-xs text-text-dim">
              กระดาน {boardNo}/{boards}
            </span>
          )}
          {onHelp && (
            <button onClick={onHelp} className="rounded-full border border-border px-2 py-px text-xs text-text-dim hover:text-text" aria-label="How to play">
              วิธีทำ ?
            </button>
          )}
        </div>

        <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:items-start sm:justify-center sm:gap-8">
          <GroupGrid title="Group 1" sub="กลุ่ม 1 · 1–25" testId="1">
            {board.g1.map((t) => (
              <Tile key={t.label} label={t.label} spec={board.shapes[t.shape]!} look={lookOf(1, t.label)} onClick={() => clickTile(1, t.label)} />
            ))}
          </GroupGrid>
          <GroupGrid title="Group 2" sub="กลุ่ม 2 · A–Y" testId="2">
            {board.g2.map((t) => (
              <Tile key={t.label} label={t.label} spec={board.shapes[t.shape]!} look={lookOf(2, t.label)} onClick={() => clickTile(2, t.label)} />
            ))}
          </GroupGrid>
        </div>

        <div className="sticky bottom-0 z-20 -mx-3 mt-3 border-t border-border bg-bg/95 px-3 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border" data-input-bar>
          <form onSubmit={onSubmitText} className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="คู่ที่พบ เช่น 7S"
              placeholder="เช่น 7S"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              maxLength={8}
              className="w-24 rounded-lg border border-border-strong bg-white px-2 py-1.5 font-mono text-lg uppercase tracking-wider text-text outline-none focus:border-accent"
            />
            <button type="submit" className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90">
              บันทึก
            </button>
            <p
              className={clsx(
                'min-w-0 flex-1 text-xs leading-snug sm:text-sm',
                fb?.tone === 'ok' && 'text-correct',
                fb?.tone === 'bad' && 'text-wrong',
                (!fb || fb.tone === 'info') && 'text-text-dim',
              )}
              role="status"
              data-feedback
            >
              {fb?.text ?? 'Enter เพื่อบันทึก'}
            </p>
          </form>
          {listed.length > 0 && (
            <ul className="mt-1.5 flex gap-1 overflow-x-auto pb-0.5" data-chips>
              {listed.map((e) => {
                const k = pairKey(e.num, e.letter);
                const canRemove = !practice || !e.correct;
                return (
                  <li
                    key={k}
                    data-chip={k}
                    className={clsx(
                      'flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-px font-mono text-xs',
                      practice ? (e.correct ? 'border-correct/50 text-correct' : 'border-wrong/60 text-wrong') : 'border-border text-text',
                    )}
                  >
                    {k}
                    {practice && <span aria-hidden>{e.correct ? '✓' : '✗'}</span>}
                    {canRemove && (
                      <button type="button" onClick={() => remove(e)} aria-label={`ลบ ${k}`} className="px-0.5 text-text-dim hover:text-wrong">
                        ✕
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </PartShell>
  );
}
