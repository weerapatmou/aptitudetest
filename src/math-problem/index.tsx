import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { randomSeed } from '@/shared/seed';
import { fmtClock } from '@/shared/exam';
import { useTestScore } from '@/shared/progress';
import { createSpeech, type SpeechEngine } from '@/dot-walking-test/speech';
import { HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import { makeProblem, type Options, type Problem } from './generate';

type Settings = Options & { spell: boolean; lang: 'en' | 'th' };
const DEFAULT_SETTINGS: Settings = { plusMinus: true, ez: false, spell: false, lang: 'en' };
type Log = { ok: boolean; sec: number };

export function MathProblemTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('math-problem');
  const [stored, setSettings] = useLocalStorage<Settings>('mathProblem:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const rngRef = useRef<Rng>(makeRng(randomSeed()));
  const [problem, setProblem] = useState<Problem>(() => makeProblem(rngRef.current, settings));
  const [entry, setEntry] = useState('');
  const [verdict, setVerdict] = useState<null | { ok: boolean }>(null);
  const [shown, setShown] = useState(!settings.spell);
  const [log, setLog] = useState<Log[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const t0 = useRef(performance.now());
  const speechRef = useRef<SpeechEngine | null>(null);
  if (!speechRef.current) speechRef.current = createSpeech(() => false, () => 1);

  useEffect(() => {
    if (verdict) return;
    const id = window.setInterval(() => setElapsed((performance.now() - t0.current) / 1000), 250);
    return () => window.clearInterval(id);
  }, [verdict, problem]);

  useEffect(() => () => speechRef.current?.cancel(), []);

  const speak = (p: Problem) => speechRef.current?.speakParts([{ text: p.spoken[settings.lang], lang: settings.lang }], () => setShown(true));

  const next = (s: Settings = settings) => {
    const p = makeProblem(rngRef.current, s);
    setProblem(p);
    setEntry('');
    setVerdict(null);
    t0.current = performance.now();
    setElapsed(0);
    setShown(!s.spell);
    if (s.spell) {
      speechRef.current?.prime();
      speak(p);
    }
  };

  const change = (patch: Partial<Settings>) => {
    const s = { ...settings, ...patch };
    setSettings(s);
    next(s);
  };

  const submit = () => {
    if (verdict || entry === '' || entry === '-') return;
    const ok = Number(entry) === problem.answer;
    const sec = (performance.now() - t0.current) / 1000;
    setVerdict({ ok });
    setShown(true);
    setLog((l) => [...l, { ok, sec }]);
    reportScore(ok ? 1 : 0, 1);
  };

  const press = (k: string) => {
    if (verdict) return;
    if (k === '⌫') setEntry((e) => e.slice(0, -1));
    else if (k === '±') setEntry((e) => (e.startsWith('-') ? e.slice(1) : '-' + e));
    else setEntry((e) => (e.replace('-', '').length >= 7 ? e : e + k));
  };

  // Keyboard: digits, Backspace, minus, Enter (submit, then next).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === '-') press('±');
      else if (e.key === 'Enter') verdict ? next() : submit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const right = log.filter((l) => l.ok).length;
  const avg = log.length ? log.reduce((s, l) => s + l.sec, 0) / log.length : 0;

  const Toggle = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className={clsx('px-3 py-1.5 rounded-lg border font-mono text-xs', on ? 'border-accent bg-accent text-bg' : 'border-border text-text-dim hover:text-text')}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && (
        <HelpModal
          title="วิธีทำ: Math Problem"
          onClose={() => setShowHelp(false)}
          steps={[
            <>โจทย์มาทีละข้อ กดตอบด้วยแป้นบนจอหรือคีย์บอร์ด แล้วกด → (Enter)</>,
            <>บอกถูกผิดทันที กด "ข้อต่อไป" ตัวนับ Q มุมขวาบนแตะเพื่อรีเซ็ต</>,
            <>+/−: เพิ่มขั้นบวกหรือลบอีก 1 ขั้น · EZ: ตัวเลขกลม ๆ แบบ (a ± b) × c</>,
            <>อ่านออกเสียง: ฟังโจทย์ก่อน กด "ฟังซ้ำ" หรือ "โชว์โจทย์" ได้</>,
          ]}
          note={<>ความเร็วสำคัญ แต่ความแม่นสำคัญกว่า · คิดในใจ ไม่ใช้กระดาษ</>}
        />
      )}
      <TestHeader
        title="Math Problem · คิดเลขเร็ว"
        onHome={onHome}
        right={
          <>
            <button
              onClick={() => window.confirm('รีเซ็ตตัวนับ?') && setLog([])}
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card font-mono text-xs text-text"
              aria-label="ตัวนับข้อ แตะเพื่อรีเซ็ต"
            >
              Q: {log.length}
            </button>
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-md mx-auto px-3 py-4 md:py-8 space-y-4">
        <div className="flex flex-wrap gap-2 justify-center">
          <Toggle on={settings.plusMinus} label="+/−" onClick={() => change({ plusMinus: !settings.plusMinus })} />
          <Toggle on={settings.ez} label="EZ" onClick={() => change({ ez: !settings.ez })} />
          <Toggle on={settings.spell} label="อ่านออกเสียง" onClick={() => change({ spell: !settings.spell })} />
          {settings.spell && <Toggle on={settings.lang === 'th'} label={settings.lang === 'th' ? 'เสียงไทย' : 'English'} onClick={() => change({ lang: settings.lang === 'th' ? 'en' : 'th' })} />}
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5">
          <div className="flex justify-between font-mono text-[11px] text-text-dim mb-3">
            <span>เวลาข้อนี้ {fmtClock(verdict ? log[log.length - 1]?.sec ?? 0 : elapsed)}</span>
            {settings.spell && !verdict && (
              <span className="flex gap-3">
                <button onClick={() => speak(problem)} className="hover:text-text">ฟังซ้ำ</button>
                <button onClick={() => setShown(true)} className="hover:text-text">โชว์โจทย์</button>
              </span>
            )}
          </div>
          <div className="text-center font-mono text-3xl md:text-4xl text-text h-12" aria-live="polite">
            {shown ? problem.text : '🔊'}
          </div>
          <div
            className={clsx(
              'mt-4 h-14 rounded-xl border-2 flex items-center justify-center font-mono text-3xl tabular-nums',
              verdict ? (verdict.ok ? 'border-correct text-correct' : 'border-wrong text-wrong') : 'border-border text-text',
            )}
          >
            {entry || <span className="text-text-dim/40">?</span>}
          </div>
          {verdict && (
            <p className={clsx('mt-2 text-center text-sm font-semibold', verdict.ok ? 'text-correct' : 'text-wrong')}>
              {verdict.ok ? '✓ ถูกต้อง' : `✗ คำตอบคือ ${problem.answer}`}
            </p>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {['7', '8', '9', '4', '5', '6', '1', '2', '3', '±', '0', '⌫'].map((k) => (
              <button key={k} onClick={() => press(k)} disabled={!!verdict} className="py-3 rounded-xl border border-border bg-bg font-mono text-xl text-text hover:bg-bg-card-hover disabled:opacity-40">
                {k}
              </button>
            ))}
          </div>
          {verdict ? (
            <button onClick={() => next()} className="mt-3 w-full py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              ข้อต่อไป →
            </button>
          ) : (
            <button onClick={submit} className="mt-3 w-full py-3 rounded-xl bg-accent text-bg font-mono text-xl font-semibold" aria-label="ส่งคำตอบ">
              →
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Stat label="ทำแล้ว" value={String(log.length)} />
          <Stat label="ความแม่น" value={log.length ? `${Math.round((right * 100) / log.length)}%` : '–'} tone="text-correct" />
          <Stat label="เฉลี่ย/ข้อ" value={log.length ? `${avg.toFixed(1)} วิ` : '–'} tone="text-accent" />
        </div>
      </main>
    </div>
  );
}
