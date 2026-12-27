// TG Pro 1 · Series Picture (อนุกรมภาพ): five pictures, pick the next two.
// Standalone page (practice at a chosen level, or the real 20 items / 12 min)
// and the `Part` used by the full Pro 1 simulation.

import { useCallback, useMemo, useState } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { SeedBar, useSeed } from '@/shared/seed';
import { reportResult } from '@/shared/progress';
import { PartSummary, Pro1Setup, LEVEL_LABEL, pro1Part, type PartProps, type Pro1Level, type Pro1Start } from '@/pro1';
import { generateSession } from './generate';
import { ExamRun, PracticeRun, TEST_ID, PART_ID } from './Runs';
import { HowToPlay } from './HowToPlay';
import { LEVEL_HINT } from './difficulty';
import { exportSeriesPdf } from './exportPdf';

const SPEC = pro1Part(PART_ID);
const SETTINGS_KEY = 'pro1SeriesPicture:settings';
const LEVELS: Pro1Level[] = ['easy', 'normal', 'hard'];

/** Last practice level; anything unreadable falls back to Normal. */
export function readSettings(): { level: Pro1Level } {
  try {
    const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(SETTINGS_KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    const level = v && typeof v === 'object' && LEVELS.includes((v as { level?: Pro1Level }).level as Pro1Level) ? (v as { level: Pro1Level }).level : 'normal';
    return { level };
  } catch {
    return { level: 'normal' };
  }
}

function saveSettings(s: { level: Pro1Level }) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}

type Run = { key: number; seed: number; start: Pro1Start };

export function Pro1SeriesPictureTest({ onHome }: { onHome?: () => void }) {
  const seedState = useSeed('pro1SeriesPicture:lastSeed');
  const safeSeed = typeof seedState.seed === 'number' && Number.isFinite(seedState.seed) ? seedState.seed >>> 0 : 1;
  const [settings] = useState(readSettings);
  const [run, setRun] = useState<Run | null>(null);

  const launch = useCallback(
    (start: Pro1Start, seed: number) => {
      if (start.mode === 'practice') saveSettings({ level: start.level });
      seedState.commit(seed);
      setRun((r) => ({ key: (r?.key ?? 0) + 1, seed, start }));
    },
    [seedState],
  );
  const toSetup = useCallback(() => setRun(null), []);

  if (run) {
    return <RunView key={run.key} run={run} onHome={onHome} onSetup={toSetup} onAgain={() => launch(run.start, seedState.fresh())} />;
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
              <div className="group-hover:text-text">Pro 1 · Series Picture · อนุกรมภาพ</div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-3 md:px-8 py-6 md:py-10">
        <Pro1Setup
          title="Series Picture"
          thai="อนุกรมภาพ · พาร์ท 1 ของ Pro 1"
          spec={SPEC}
          defaultLevel={settings.level}
          intro={
            <>
              <p>
                เห็นภาพ 5 ภาพเรียงกัน แต่ละภาพเปลี่ยนไปตามกฎ เช่น หมุน เลื่อนตำแหน่ง เปลี่ยนลาย เปลี่ยนขนาด หรือเพิ่มจำนวน — เลือก
                <b> ภาพที่ 6 และภาพที่ 7 </b>จากตัวเลือก A–F วัดการหาเหตุผลเชิงนามธรรม (อนุมานกฎจากตัวอย่าง)
              </p>
              <ul className="mt-2 text-xs text-text-dim space-y-0.5">
                {LEVELS.map((l) => (
                  <li key={l}>
                    <b className="text-text">{LEVEL_LABEL[l]}</b> — {LEVEL_HINT[l]}
                  </li>
                ))}
              </ul>
            </>
          }
          howTo={<HowToPlay />}
          onStart={(s) => launch(s, seedState.fresh())}
        />
        <div className="mx-auto mt-6 max-w-3xl grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-bg-card p-4">
            <div className="text-xs text-text-dim mb-2">Seed — ใส่เลขเดิมเพื่อทำชุดเดิมซ้ำ (ฝึก ระดับ {LEVEL_LABEL[settings.level]})</div>
            <SeedBar
              seed={safeSeed}
              draft={seedState.draft}
              draftValid={seedState.draftValid}
              onDraftChange={seedState.setDraft}
              onApply={() => {
                const n = seedState.applyDraft();
                if (n !== null) launch({ mode: 'practice', level: readSettings().level }, n);
              }}
              onNew={() => launch({ mode: 'practice', level: readSettings().level }, seedState.fresh())}
              onReplay={() => launch({ mode: 'practice', level: readSettings().level }, safeSeed)}
            />
          </div>
          <div className="rounded-2xl border border-border bg-bg-card p-4">
            <div className="text-xs text-text-dim mb-2">ชุดพิมพ์ PDF 20 ข้อ พร้อมเฉลยท้ายชุด</div>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => exportSeriesPdf(generateSession(seedState.fresh(), SPEC.items, l), `Series Picture — ${LEVEL_LABEL[l]}`)}
                  className="rounded-lg border border-accent/40 px-3 py-1.5 text-xs text-accent hover:bg-accent/10"
                >
                  PDF · {LEVEL_LABEL[l]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function RunView({ run, onHome, onSetup, onAgain }: { run: Run; onHome?: () => void; onSetup: () => void; onAgain: () => void }) {
  const level: Pro1Level = run.start.mode === 'practice' ? run.start.level : 'normal';
  const items = useMemo(() => generateSession(run.seed, SPEC.items, level), [run.seed, level]);
  if (run.start.mode === 'practice') {
    return <PracticeRun items={items} badge={`ฝึก · ${LEVEL_LABEL[level]} · #${run.seed}`} onHome={onHome} onAgain={onAgain} onSetup={onSetup} />;
  }
  return (
    <ExamRun
      items={items}
      limitSec={SPEC.seconds}
      badge={`สอบเสมือนจริง · #${run.seed}`}
      onHome={onHome}
      onFinish={(r) => reportResult(TEST_ID, r.right, r.total)}
      after={(r) => (
        <PartSummary
          result={r}
          spec={SPEC}
          actions={
            <>
              <button type="button" onClick={onAgain} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                สอบอีกชุด
              </button>
              <button type="button" onClick={onSetup} className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim hover:text-text">
                กลับหน้าเริ่ม
              </button>
            </>
          }
        >
          <p className="mt-3 text-xs text-text-dim">
            ช่องที่ตอบถูก {r.extra?.slotRight} / {r.extra?.slotTotal} · ถูกช่องเดียว (ไม่ได้คะแนน) {r.extra?.halfItems} ข้อ
          </p>
        </PartSummary>
      )}
    />
  );
}

/**
 * One real-format run for the full Pro 1 simulation: 20 items, 12 minutes,
 * level Normal, no feedback. Calls `onFinish` once on submit or time-out,
 * then stays mounted showing its item-by-item review.
 */
export function SeriesPicturePart({ seed, mode, level, onFinish }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const items = useMemo(() => generateSession(seed, SPEC.items, lv), [seed, lv]);
  if (mode === 'practice') {
    return <PracticeRun items={items} badge={`ฝึก · ${LEVEL_LABEL[lv]}`} onFinish={onFinish} />;
  }
  return <ExamRun items={items} limitSec={SPEC.seconds} badge={mode === 'simulation' ? 'จำลองสอบ Pro 1' : 'สอบเสมือนจริง'} onFinish={(r) => onFinish(r)} />;
}

export default Pro1SeriesPictureTest;
