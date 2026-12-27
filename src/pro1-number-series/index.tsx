// Pro 1 · Number Series. 20 items in 6 minutes (18 s each), as one candidate
// reported the real Pro 1 part: easier than practice books, no three-level
// differences, two fraction items. Standalone page (practice / exam) and the
// `NumberSeriesPart` used by the full Pro 1 simulation.

import { useCallback, useMemo, useState } from 'react';
import { LEVEL_LABEL, PartSummary, Pro1Setup, pro1Part, type PartProps, type PartResult, type Pro1Level, type Pro1Start } from '@/pro1';
import { reportResult } from '@/shared/progress';
import { LogoMark } from '@/shared/LogoMark';
import { SeedBar, useSeed } from '@/shared/seed';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { TEST_ID } from './types';
import { generateSession } from './generate';
import { ExamRun } from './ExamRun';
import { PracticeRun } from './PracticeRun';
import { ReviewList } from './ItemReview';
import { HowToPlay } from './HowToPlay';
import { exportNumberSeriesPdf } from './exportPdf';
import { LEVELS } from './difficulty';

export { generateSession } from './generate';

const SPEC = pro1Part('number-series');
const SETTINGS_KEY = 'pro1NumberSeries:settings';
const SEED_KEY = 'pro1NumberSeries:lastSeed';
const LEVEL_IDS: Pro1Level[] = ['easy', 'normal', 'hard'];

type Settings = { level: Pro1Level };

/** Saved settings, whatever shape they were saved in (unknown or broken values fall back). */
export function loadSettings(raw: unknown): Settings {
  const level = raw && typeof raw === 'object' ? (raw as { level?: unknown }).level : undefined;
  return { level: LEVEL_IDS.includes(level as Pro1Level) ? (level as Pro1Level) : 'normal' };
}

function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

/** A stored seed is used only if it is a plain non-negative integer. */
export const validSeed = (n: unknown): number | null => (typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null);

type Run = { mode: 'practice'; level: Pro1Level; seed: number; key: number } | { mode: 'exam'; seed: number; key: number };

export function Pro1NumberSeriesTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal' });
  const settings = loadSettings(stored);
  const seedState = useSeed(SEED_KEY);
  const [nextSeed, setNextSeed] = useState<number | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  const start = useCallback(
    (s: Pro1Start) => {
      const seed = nextSeed ?? seedState.fresh();
      setNextSeed(null);
      if (s.mode === 'practice') setStored({ level: s.level });
      setRun(s.mode === 'practice' ? { mode: 'practice', level: s.level, seed, key: Date.now() } : { mode: 'exam', seed, key: Date.now() });
      toTop();
    },
    [nextSeed, seedState, setStored],
  );
  const backToSetup = useCallback(() => {
    setRun(null);
    toTop();
  }, []);
  const again = useCallback(() => {
    if (!run) return;
    const seed = seedState.fresh();
    setRun({ ...run, seed, key: Date.now() });
    toTop();
  }, [run, seedState]);

  if (run) return <RunView key={run.key} run={run} onHome={onHome} onSetup={backToSetup} onAgain={again} />;

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 md:px-8">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group -mx-1 flex items-center gap-3 rounded-md px-1 transition hover:bg-bg-card-hover disabled:cursor-default"
          >
            <LogoMark />
            <div className="text-left font-mono text-xs leading-tight text-text-dim">
              <div className="group-hover:text-text">
                Pro 1 · {SPEC.title} · {SPEC.thai}
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-8 md:py-8">
        <Pro1Setup
          title={SPEC.title}
          thai={SPEC.thai}
          spec={SPEC}
          defaultLevel={settings.level}
          intro={
            <p>
              หากฎของอนุกรมแล้วเลือกตัวที่หายไปจาก 5 ตัวเลือก ส่วนใหญ่เป็นตัวถัดไป บางข้อเป็นช่องกลางชุด ระดับ Pro 1
              ใช้กฎชั้นเดียวหรือสองชั้น (ไม่มีผลต่าง 3 ชั้น) และมีเศษส่วน 2 ข้อ — ที่ยากคือความเร็ว 18 วินาทีต่อข้อ
            </p>
          }
          howTo={<HowToPlay />}
          onStart={start}
        />
        <div className="mx-auto mt-6 max-w-3xl space-y-3">
          <SeedBar
            seed={seedState.seed}
            draft={seedState.draft}
            draftValid={seedState.draftValid}
            onDraftChange={seedState.setDraft}
            onApply={() => {
              const n = seedState.applyDraft();
              if (n !== null) setNextSeed(n);
            }}
            onNew={() => setNextSeed(seedState.fresh())}
            onReplay={() => setNextSeed(validSeed(seedState.seed) ?? seedState.fresh())}
          />
          <p className="text-xs text-text-dim">
            {nextSeed !== null ? `ครั้งถัดไปจะใช้ชุด #${nextSeed} (กด “เริ่มฝึก” หรือ “เริ่มสอบ”)` : 'กด Replay เพื่อทำชุดล่าสุดซ้ำ หรือใส่เลขชุดเพื่อทำชุดเดียวกับเพื่อน'}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-text-dim">พิมพ์ชุดฝึก 20 ข้อพร้อมเฉลย (PDF):</span>
            {LEVEL_IDS.map((l) => (
              <button
                key={l}
                onClick={() => {
                  const seed = nextSeed ?? validSeed(seedState.seed) ?? seedState.fresh();
                  exportNumberSeriesPdf(generateSession(l, seed), l, seed);
                }}
                className="rounded-lg border border-border px-3 py-1.5 hover:bg-bg-card-hover"
              >
                {LEVEL_LABEL[l]}
              </button>
            ))}
          </div>
          <DifficultyTable />
        </div>
      </main>
    </div>
  );
}

function DifficultyTable() {
  return (
    <details className="rounded-2xl border border-border bg-bg-card p-4 text-sm">
      <summary className="cursor-pointer font-display text-base">ระดับความยาก</summary>
      <ul className="mt-2 space-y-1 text-text-dim">
        {LEVEL_IDS.map((l) => (
          <li key={l}>
            <b className="text-text">{LEVEL_LABEL[l]}</b> — {LEVELS[l].hint}
          </li>
        ))}
      </ul>
    </details>
  );
}

function RunView({ run, onHome, onSetup, onAgain }: { run: Run; onHome?: () => void; onSetup: () => void; onAgain: () => void }) {
  const level: Pro1Level = run.mode === 'practice' ? run.level : 'normal';
  const items = useMemo(() => generateSession(level, run.seed), [level, run.seed]);
  const actions = (
    <>
      <button onClick={onAgain} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90">
        {run.mode === 'exam' ? 'สอบชุดใหม่' : 'ฝึกชุดใหม่'}
      </button>
      <button onClick={onSetup} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-bg-card-hover">
        กลับหน้าเริ่ม
      </button>
      {onHome && (
        <button onClick={onHome} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-bg-card-hover">
          หน้าแรก
        </button>
      )}
    </>
  );
  const after = (result: PartResult, answers: (number | null)[]) => (
    <div className="mx-auto max-w-4xl">
      <PartSummary result={result} spec={SPEC} actions={actions}>
        <p className="mt-3 text-xs text-text-dim">ชุด #{run.seed} · {run.mode === 'exam' ? 'สอบเสมือนจริง (ระดับ Pro 1)' : `ฝึก · ${LEVEL_LABEL[level]}`}</p>
      </PartSummary>
      <ReviewList entries={items.map((item, i) => ({ item, picked: answers[i] ?? null }))} />
    </div>
  );
  if (run.mode === 'practice') return <PracticeRun items={items} level={level} onHome={onHome} after={after} />;
  return (
    <ExamRun
      items={items}
      badge="สอบเสมือนจริง"
      onHome={onHome}
      onDone={(r) => reportResult(TEST_ID, r.right, r.total)}
      after={after}
    />
  );
}

/**
 * One real-format run for the full Pro 1 simulation: 20 items, 6 minutes,
 * level `normal`, no feedback. Calls `onFinish` once on submit or time-out,
 * then stays mounted showing the item-by-item review (the host supplies
 * navigation). The simulation reports the score itself.
 */
export function NumberSeriesPart({ seed, mode, level, onFinish, onQuit }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const items = useMemo(() => generateSession(lv, seed), [lv, seed]);
  const after = (_r: unknown, answers: (number | null)[]) => (
    <div className="mx-auto max-w-4xl">
      <ReviewList entries={items.map((item, i) => ({ item, picked: answers[i] ?? null }))} title="Number Series — เฉลยทีละข้อ" />
    </div>
  );
  if (mode === 'practice')
    return <PracticeRun items={items} level={lv} onHome={onQuit} onDone={(r) => onFinish(r)} after={after} report={false} />;
  return <ExamRun items={items} badge={mode === 'simulation' ? 'จำลองสอบ Pro 1' : 'สอบเสมือนจริง'} onDone={(r) => onFinish(r)} after={after} />;
}

