import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { SeedBar, useSeed } from '@/shared/seed';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { fmtClock } from '@/shared/exam';
import { ChipRow, ClockPill, HelpButton, HelpModal, PRACTICE_TIME_NOTE, ScorePill, Stat } from '@/med1/ui';
import { generateSheet, isTarget, scoreSheet, ROW_LENGTH, type D2Char, type D2Sheet } from './generate';
import { D2Glyph, d2Label } from './D2Glyph';

type Settings = { rows: number; rowSec: number; feedback: boolean };
const DEFAULT_SETTINGS: Settings = { rows: 14, rowSec: 20, feedback: false };
type Phase = 'setup' | 'run' | 'summary';

const ROW_OPTIONS = [
  { value: 4, label: '4 แถว (ลองเล่น)' },
  { value: 8, label: '8 แถว' },
  { value: 14, label: '14 แถว (เต็มชุด)' },
];
const SEC_OPTIONS = [
  { value: 15, label: '15 วิ/แถว' },
  { value: 20, label: '20 วิ/แถว' },
];
const FEEDBACK_OPTIONS = [
  { value: 'off', label: 'ไม่บอก (แบบสอบ)' },
  { value: 'on', label: 'บอกทันทีเมื่อกาผิด' },
] as const;

const EXAMPLES: { c: D2Char; ok: boolean }[] = [
  { c: { letter: 'd', top: 2, bottom: 0 }, ok: true },
  { c: { letter: 'd', top: 1, bottom: 1 }, ok: true },
  { c: { letter: 'd', top: 0, bottom: 2 }, ok: true },
  { c: { letter: 'p', top: 1, bottom: 1 }, ok: false },
  { c: { letter: 'd', top: 1, bottom: 0 }, ok: false },
  { c: { letter: 'd', top: 2, bottom: 1 }, ok: false },
];

export function D2ClassicTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('med1-d2');
  const [stored, setSettings] = useLocalStorage<Settings>('med1D2:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const seedState = useSeed('med1D2:lastSeed');

  const [phase, setPhase] = useState<Phase>('setup');
  const [sheet, setSheet] = useState<D2Sheet | null>(null);
  const [feedback, setFeedback] = useState(false);
  const [row, setRow] = useState(0);
  const [marks, setMarks] = useState<Set<number>[]>([]);
  const [rowLeft, setRowLeft] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const rowStart = useRef(0);
  const marksRef = useRef(marks);
  marksRef.current = marks;

  const launch = useCallback(
    (seed: number) => {
      seedState.commit(seed);
      const s = generateSheet(seed, settings.rows, settings.rowSec);
      setSheet(s);
      setFeedback(settings.feedback);
      setMarks(s.rows.map(() => new Set<number>()));
      setRow(0);
      setRowLeft(s.rowSec);
      rowStart.current = performance.now();
      setPhase('run');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [settings.rows, settings.rowSec, settings.feedback, seedState],
  );
  const start = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replay = useCallback(() => launch(seedState.seed), [launch, seedState.seed]);
  const applySeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const finish = useCallback(
    (s: D2Sheet, finalMarks: Set<number>[]) => {
      const sc = scoreSheet(s, finalMarks);
      reportScore(sc.hits, sc.targets, {
        round: {
          right: sc.hits,
          wrong: sc.e2,
          blank: sc.targets - sc.hits,
          total: sc.targets,
          elapsedSec: s.rows.length * s.rowSec,
          limitSec: s.rows.length * s.rowSec,
          extra: { TN: sc.tn, E1: sc.e1, E2: sc.e2, CP: sc.cp, FR: sc.fr },
        },
      });
      setPhase('summary');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [reportScore],
  );

  const nextRow = useCallback(() => {
    if (!sheet) return;
    if (row + 1 >= sheet.rows.length) {
      finish(sheet, marksRef.current);
      return;
    }
    setRow(row + 1);
    setRowLeft(sheet.rowSec);
    rowStart.current = performance.now();
  }, [sheet, row, finish]);

  // Per-row countdown: the row moves on by itself when its time is up.
  useEffect(() => {
    if (phase !== 'run' || !sheet) return;
    const id = window.setInterval(() => {
      const left = sheet.rowSec - (performance.now() - rowStart.current) / 1000;
      if (left <= 0) {
        window.clearInterval(id);
        nextRow();
      } else setRowLeft(left);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, sheet, row, nextRow]);

  const toggle = (i: number) => {
    setMarks((m) =>
      m.map((set, r) => {
        if (r !== row) return set;
        const next = new Set(set);
        if (next.has(i)) next.delete(i);
        else next.add(i);
        return next;
      }),
    );
  };

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="D2 · ขีด d สองขีด"
        onHome={onHome}
        right={
          <>
            <ScorePill score={score} onReset={resetScore} />
            {phase === 'run' && <ClockPill sec={Math.ceil(rowLeft)} warnAt={5} label="เวลาที่เหลือของแถวนี้" />}
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-6xl mx-auto px-3 md:px-8 py-4 md:py-8">
        {phase === 'setup' && (
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-text">D2 · ความใส่ใจและสมาธิ</h2>
            <p className="text-sm text-text-dim mt-1 mb-5 leading-relaxed">
              แต่ละแถวมีตัว d กับ p ที่มีขีดเล็ก ๆ ด้านบนและล่าง กาเฉพาะ <strong className="text-text">d ที่มีขีดรวม 2 ขีด</strong> แถวละ {settings.rowSec} วินาที แล้วระบบเลื่อนแถวเอง
            </p>
            <Examples />
            <div className="space-y-5 mt-6">
              <ChipRow label="จำนวนแถว" value={settings.rows} options={ROW_OPTIONS} onChange={(rows) => setSettings({ ...settings, rows })} />
              <ChipRow label="เวลาต่อแถว" value={settings.rowSec} options={SEC_OPTIONS} onChange={(rowSec) => setSettings({ ...settings, rowSec })} hint={PRACTICE_TIME_NOTE} />
              <ChipRow
                label="บอกเมื่อกาผิด"
                value={settings.feedback ? 'on' : 'off'}
                options={FEEDBACK_OPTIONS}
                onChange={(v) => setSettings({ ...settings, feedback: v === 'on' })}
              />
              <div>
                <div className="block font-mono text-[11px] text-text-dim mb-2">Seed: ใส่เลขเดิมเพื่อทำแผ่นเดิมซ้ำ</div>
                <SeedBar
                  seed={seedState.seed}
                  draft={seedState.draft}
                  draftValid={seedState.draftValid}
                  onDraftChange={seedState.setDraft}
                  onApply={applySeed}
                  onNew={start}
                  onReplay={replay}
                />
              </div>
            </div>
            <button onClick={start} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              เริ่ม →
            </button>
          </div>
        )}

        {phase === 'run' && sheet && (
          <div className="space-y-4">
            <div className="flex items-center justify-between font-mono text-xs text-text-dim">
              <span>
                แถว {row + 1}/{sheet.rows.length}
              </span>
              <div className="flex-1 mx-4 h-1.5 rounded-full bg-border overflow-hidden">
                <div className="h-full bg-accent transition-[width] duration-100" style={{ width: `${(rowLeft / sheet.rowSec) * 100}%` }} />
              </div>
              <span>กาแล้ว {marks[row]?.size ?? 0}</span>
            </div>
            <div className="rounded-2xl border border-border bg-white p-3 md:p-5">
              <div className="flex flex-wrap gap-x-0.5 gap-y-2 justify-center" role="group" aria-label={`แถว ${row + 1}`}>
                {sheet.rows[row]!.map((c, i) => {
                  const on = marks[row]?.has(i) ?? false;
                  const bad = feedback && on && !isTarget(c);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggle(i)}
                      aria-pressed={on}
                      aria-label={`${i + 1}: ${d2Label(c)}`}
                      className={clsx('rounded-md text-text transition hover:bg-accent/10', on && 'bg-accent/10', bad && 'bg-wrong/15')}
                    >
                      <D2Glyph c={c} struck={on} />
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-center text-[11px] text-text-dim">กาจากซ้ายไปขวา แตะซ้ำเพื่อยกเลิก ย้อนกลับไปแถวก่อนไม่ได้</p>
            <div className="flex justify-between">
              <button onClick={() => setPhase('setup')} className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text border border-border">
                ← ออก
              </button>
              <button onClick={nextRow} className="px-4 py-2 rounded-lg font-mono text-xs border border-accent/40 text-accent">
                {row + 1 >= sheet.rows.length ? 'จบ' : 'แถวถัดไป →'}
              </button>
            </div>
          </div>
        )}

        {phase === 'summary' && sheet && <Summary sheet={sheet} marks={marks} onReplay={replay} onAgain={() => setPhase('setup')} />}
      </main>
    </div>
  );
}

function Examples() {
  return (
    <div className="rounded-xl border border-border bg-white p-3">
      <div className="flex flex-wrap justify-center gap-2">
        {EXAMPLES.map(({ c, ok }, i) => (
          <div key={i} className="flex flex-col items-center text-text">
            <D2Glyph c={c} ring={ok ? 'var(--correct, #16a34a)' : undefined} />
            <span className={clsx('text-[11px] font-mono', ok ? 'text-correct' : 'text-text-dim')}>{ok ? 'กา' : 'ไม่กา'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Summary({ sheet, marks, onReplay, onAgain }: { sheet: D2Sheet; marks: Set<number>[]; onReplay: () => void; onAgain: () => void }) {
  const sc = useMemo(() => scoreSheet(sheet, marks), [sheet, marks]);
  const [open, setOpen] = useState<number | null>(null);
  const maxTn = ROW_LENGTH;
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={sc.hits} total={sc.targets} className="mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="CP · สมาธิ (ถูก − กาผิด)" value={String(sc.cp)} tone="text-accent" />
          <Stat label="TN · ตัวที่ผ่านตา" value={String(sc.tn)} />
          <Stat label="E1 · พลาดเป้า" value={String(sc.e1)} tone={sc.e1 ? 'text-wrong' : 'text-text'} />
          <Stat label="E2 · กาผิดตัว" value={String(sc.e2)} tone={sc.e2 ? 'text-wrong' : 'text-text'} />
          <Stat label="TN − E" value={String(sc.tnE)} />
          <Stat label="ความผิดพลาด" value={`${sc.errPct.toFixed(1)}%`} />
          <Stat label="FR · ความแกว่ง" value={String(sc.fr)} />
          <Stat label="เวลา" value={fmtClock(sheet.rows.length * sheet.rowSec)} />
        </div>
        <p className="mt-3 text-[11px] text-text-dim leading-relaxed">
          TN นับถึงตัวสุดท้ายที่กาในแต่ละแถว · E1 นับเป้าที่ข้ามไปก่อนตัวนั้น · FR คือ TN แถวที่ได้มากสุดลบน้อยสุด ยิ่งน้อยยิ่งสม่ำเสมอ
        </p>

        <div className="mt-5 font-mono text-[11px] text-text-dim mb-2">TN และข้อผิดรายแถว (แตะเพื่อดูเฉลย)</div>
        <div className="flex items-end gap-1 h-28" aria-label="กราฟ TN รายแถว">
          {sc.rows.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              className="flex-1 flex flex-col justify-end h-full group"
              aria-label={`แถว ${i + 1}: TN ${r.tn}, E1 ${r.e1}, E2 ${r.e2}`}
            >
              <div className={clsx('rounded-t', open === i ? 'bg-accent' : 'bg-accent/40 group-hover:bg-accent/60')} style={{ height: `${(r.tn / maxTn) * 100}%` }} />
              <div className="text-[10px] text-text-dim tabular-nums mt-0.5">{i + 1}</div>
            </button>
          ))}
        </div>

        {open !== null && (
          <div className="mt-4 rounded-xl border border-border bg-white p-3">
            <div className="text-xs font-mono text-text-dim mb-2">
              แถว {open + 1} · ถูก {sc.rows[open]!.hits}/{sc.rows[open]!.targets} · E1 {sc.rows[open]!.e1} · E2 {sc.rows[open]!.e2}
              <span className="ml-3">กรอบเขียว = เป้า · กรอบแดง = กาผิด</span>
            </div>
            <div className="flex flex-wrap gap-0.5">
              {sheet.rows[open]!.map((c, i) => {
                const m = marks[open]?.has(i) ?? false;
                const t = isTarget(c);
                const ring = t ? (m ? '#16a34a' : i < sc.rows[open]!.tn ? '#ea580c' : '#94a3b8') : m ? '#dc2626' : undefined;
                return (
                  <span key={i} className="text-text">
                    <D2Glyph c={c} struck={m} ring={ring} size={0.8} />
                  </span>
                );
              })}
            </div>
            <div className="mt-1 text-[11px] text-text-dim">ส้ม = เป้าที่ข้ามไป (E1) · เทา = เป้าที่ยังไปไม่ถึง</div>
          </div>
        )}

        <div className="mt-5 font-mono text-[11px] text-text-dim/70">Seed #{sheet.seed}</div>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <button onClick={onReplay} className="px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-sm">
            ทำแผ่นนี้ซ้ำ
          </button>
          <button onClick={onAgain} className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
            แผ่นใหม่
          </button>
        </div>
      </div>
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: D2"
      onClose={onClose}
      steps={[
        <>แต่ละแถวมีตัว <strong className="text-text">d</strong> และ <strong className="text-text">p</strong> มีขีดเล็กด้านบนและ/หรือด้านล่างรวม 1–4 ขีด</>,
        <>กาเฉพาะ <strong className="text-text">d ที่มีขีดรวม 2 ขีดพอดี</strong>: บน 2, ล่าง 2 หรือบน 1 ล่าง 1 ตัว p ทุกแบบไม่ต้องกา</>,
        <>ทำจากซ้ายไปขวา แถวละ 20 วินาที (หรือตามที่ตั้ง) หมดเวลาแล้วระบบเลื่อนไปแถวถัดไปเอง ย้อนกลับไม่ได้</>,
        <>คะแนน <strong className="text-text">CP</strong> = เป้าที่กาถูก ลบ ตัวที่กาผิด ทั้งเร็วและแม่นสำคัญ การกามั่วทำให้ CP ลด</>,
      ]}
      note={
        <>
          รูปแบบนี้เลียนแบบทดสอบ d2 ที่ใช้วัดสมาธิ ทุกแถวสร้างใหม่จาก seed · {PRACTICE_TIME_NOTE} · <strong className="text-accent">เคล็ดลับ:</strong> ดูตัวอักษรก่อนว่าเป็น d แล้วค่อยนับขีด
        </>
      }
    />
  );
}
