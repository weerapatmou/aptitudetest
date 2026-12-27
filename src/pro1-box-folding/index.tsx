// TG Pro 1 · Box Folding — net → cube, 24 items in 6 minutes (one
// candidate's review). Faces carry classic box-folding patterns (no letters);
// every item is proven to have exactly one cube that the net folds into.

import { useCallback, useMemo, useState } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { SeedBar, useSeed } from '@/shared/seed';
import { reportResult } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { PartSummary, Pro1Setup, type PartResult, type Pro1Level } from '@/pro1';
import { BoxRun, PRACTICE_COUNT, SPEC, toTop } from './Part';
import { HowToPlay } from './HowToPlay';
import { generateSession } from './generate/item';
import { exportBoxFoldingPdf } from './exportPdf';

export { BoxFoldingPart } from './Part';

const TEST_ID = 'pro1-box-folding' as const;
const LEVELS: Pro1Level[] = ['easy', 'normal', 'hard'];

type Settings = { level: Pro1Level; lastMode: 'practice' | 'exam' };
const DEFAULT_SETTINGS: Settings = { level: 'normal', lastMode: 'practice' };

/** Saved settings from any earlier version (or garbage) load safely. */
export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    level: LEVELS.includes(r.level as Pro1Level) ? (r.level as Pro1Level) : DEFAULT_SETTINGS.level,
    lastMode: r.lastMode === 'exam' ? 'exam' : 'practice',
  };
}

/** A stored seed that is not a plain non-negative integer is replaced. */
export function sanitizeSeed(raw: unknown): number | null {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : NaN;
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) >>> 0 : null;
}

type Run = { mode: 'practice' | 'exam'; level: Pro1Level; seed: number; n: number };

export function Pro1BoxFoldingTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>('pro1Box:settings', DEFAULT_SETTINGS);
  const settings = sanitizeSettings(stored);
  const seedState = useSeed('pro1Box:lastSeed');
  const seed = sanitizeSeed(seedState.seed) ?? 1;
  const [run, setRun] = useState<Run | null>(null);

  const launch = useCallback(
    (mode: 'practice' | 'exam', level: Pro1Level, s: number) => {
      seedState.commit(s);
      setStored({ level, lastMode: mode });
      setRun((r) => ({ mode, level: mode === 'exam' ? 'normal' : level, seed: s, n: (r?.n ?? 0) + 1 }));
      toTop();
    },
    [seedState, setStored],
  );

  if (run) {
    return <RunPage key={run.n} run={run} onHome={onHome} onAgain={(same) => launch(run.mode, run.level, same ? run.seed : seedState.fresh())} onSetup={() => setRun(null)} />;
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition disabled:cursor-default"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">Pro 1 · Box Folding · พับกล่อง</div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-3 md:px-8 py-6 md:py-10">
        <Pro1Setup
          title="Box Folding"
          thai="พับกล่อง · TG Pro 1"
          spec={SPEC}
          defaultLevel={settings.level}
          intro={
            <>
              ดูรูปคลี่ของกล่องลูกบาศก์ แล้วเลือกกล่อง 1 ใน 4 ที่พับได้จริง ลายบนหน้ากล่องเป็นลายเส้นแบบข้อสอบพับกล่อง
              (ทึบ, เส้นทแยง, สามเหลี่ยม, จุดที่มุม, เส้นโค้ง, ลายแถบ) ไม่ใช่ตัวอักษร — ข้อสอบจริงต้องทำ{' '}
              <b>ประมาณ 15 วินาทีต่อข้อ</b>
              <span className="text-text-dim"> · ฝึกรอบละ {PRACTICE_COUNT} ข้อ</span>
            </>
          }
          howTo={<HowToPlay />}
          onStart={(s) => launch(s.mode, s.mode === 'practice' ? s.level : settings.level, seedState.fresh())}
        />
        <div className="mx-auto mt-4 max-w-3xl">
          <SeedBar
            seed={seed}
            draft={seedState.draft}
            draftValid={seedState.draftValid}
            onDraftChange={seedState.setDraft}
            onApply={() => {
              const n = seedState.applyDraft();
              if (n !== null) launch(settings.lastMode, settings.level, n);
            }}
            onNew={() => launch(settings.lastMode, settings.level, seedState.fresh())}
            onReplay={() => launch(settings.lastMode, settings.level, seed)}
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => void exportBoxFoldingPdf(generateSession('normal', seed, SPEC.items))}
              className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:text-text hover:bg-bg-card-hover"
            >
              PDF ชุดฝึก {SPEC.items} ข้อ (ระดับ Pro 1) พร้อมเฉลย
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function RunPage({
  run,
  onHome,
  onAgain,
  onSetup,
}: {
  run: Run;
  onHome?: () => void;
  onAgain: (sameSeed: boolean) => void;
  onSetup: () => void;
}) {
  const count = run.mode === 'exam' ? SPEC.items : PRACTICE_COUNT;
  const items = useMemo(() => generateSession(run.level, run.seed, count), [run.level, run.seed, count]);
  const onFinish = useCallback(
    (r: PartResult) => {
      if (run.mode === 'exam') reportResult(TEST_ID, r.right, r.total);
    },
    [run.mode],
  );
  const onAnswer = useCallback((ok: boolean) => reportResult(TEST_ID, ok ? 1 : 0, 1), []);
  const btn = 'rounded-lg border border-border px-3 py-2 text-sm hover:bg-bg-card-hover';
  return (
    <BoxRun
      items={items}
      mode={run.mode}
      level={run.level}
      onHome={onHome}
      onFinish={onFinish}
      onAnswer={run.mode === 'practice' ? onAnswer : undefined}
      doneHeader={(r) => (
        <PartSummary
          result={r}
          spec={run.mode === 'exam' ? SPEC : { ...SPEC, items: PRACTICE_COUNT }}
          actions={
            <>
              <button className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90" onClick={() => onAgain(false)}>
                {run.mode === 'exam' ? 'สอบอีกชุด' : 'ฝึกอีกชุด'}
              </button>
              <button className={btn} onClick={() => onAgain(true)}>
                ทำชุดเดิมซ้ำ
              </button>
              <button className={btn} onClick={onSetup}>
                เปลี่ยนโหมด / ระดับ
              </button>
              <button className={`${btn} hidden sm:inline-block`} onClick={() => void exportBoxFoldingPdf(items)}>
                PDF
              </button>
            </>
          }
        >
          <p className="mt-3 text-xs text-text-dim">
            Seed #{run.seed} · {run.mode === 'exam' ? 'สอบเสมือนจริง (ระดับ Pro 1)' : `ฝึก`}
          </p>
        </PartSummary>
      )}
    />
  );
}

export default Pro1BoxFoldingTest;
