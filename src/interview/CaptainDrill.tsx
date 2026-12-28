import clsx from 'clsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSpeech } from '@/dot-walking-test/speech';
import { createRecognizer } from '@/read-back-drill/recognition';
import { normalizeNumbers } from '@/read-back-drill/grade';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { useTestScore } from '@/shared/progress';
import { ResultHeader } from '@/shared/ResultMascot';
import { randomSeed } from '@/shared/seed';
import {
  DRILL_KINDS,
  DRILL_LABELS,
  colLabel,
  gradeCell,
  gradeDrill,
  gridCellLabel,
  makeDrillItem,
  makeDrillSession,
  replacementFor,
  type DrillItem,
  type DrillKind,
  type DrillLang,
} from './drill/generate';
import { DESCRIBE_CHECKS, DESCRIBE_TEMPLATE, SCENES, SceneSvg } from './data/pictures';
import { InterviewShell, Card, Segmented, btnPrimary, btnSecondary, btnSmall, type Nav } from './ui';
import { useRecorder } from './useRecorder';

const TEST_ID = 'captain-drill' as const;

type LangMode = DrillLang | 'mix';
type Settings = { kinds: DrillKind[]; count: number; lang: LangMode; listenOnly: boolean; name: string; rate: number };
const DEFAULTS: Settings = {
  kinds: DRILL_KINDS.filter((k) => k !== 'nameBack'),
  count: 10,
  lang: 'th',
  listenOnly: false,
  name: '',
  rate: 1,
};

export function sanitizeDrillSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const kinds = Array.isArray(r.kinds) ? (r.kinds.filter((k) => (DRILL_KINDS as readonly unknown[]).includes(k)) as DrillKind[]) : DEFAULTS.kinds;
  return {
    kinds: kinds.length ? kinds : DEFAULTS.kinds,
    count: [5, 10, 15, 20].includes(r.count as number) ? (r.count as number) : DEFAULTS.count,
    lang: r.lang === 'en' || r.lang === 'mix' ? r.lang : 'th',
    listenOnly: r.listenOnly === true,
    name: typeof r.name === 'string' ? r.name.slice(0, 40) : '',
    rate: typeof r.rate === 'number' && r.rate >= 0.6 && r.rate <= 1.4 ? r.rate : 1,
  };
}

type Run = { seed: number; items: DrillItem[]; langs: DrillLang[] };

export function CaptainDrill({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [tab, setTab] = useState<'verbal' | 'picture'>('verbal');
  const [stored, setStored] = useLocalStorage<unknown>('captainDrill:settings', DEFAULTS);
  const settings = sanitizeDrillSettings(stored);
  const [run, setRun] = useState<Run | null>(null);
  const [score] = useTestScore(TEST_ID);

  const start = () => {
    const seed = randomSeed();
    const items = makeDrillSession(seed, settings.count, { kinds: settings.kinds, name: settings.name });
    const rng = makeRng(seed ^ 0x5bd1e995);
    const langs = items.map(() => (settings.lang === 'mix' ? (rng.bool() ? 'th' : 'en') : settings.lang));
    setRun({ seed, items, langs });
    window.scrollTo(0, 0);
  };

  return (
    <InterviewShell current="captain-drill" title="Drill รอบกัปตัน" onHome={onHome} onNav={onNav}>
      {run ? (
        <DrillRun key={run.seed} run={run} settings={settings} onExit={() => setRun(null)} onAgain={start} />
      ) : (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-3xl font-medium">โจทย์พูดรอบกัปตัน</h1>
            <p className="mt-2 text-text-dim leading-relaxed">
              ผู้สอบเล่าว่ากัปตันให้คิดเลข ย้อนเวลา สะกดย้อนหลัง ทวนเลข ทวนคำ และถามว่าหันหน้าทิศไหน บางครั้งให้ทำพร้อมเดินจุด
              ตอบด้วยปาก ถ้าไม่แน่ใจขอโจทย์ใหม่เพื่อ recheck ได้ (ผู้สอบคนหนึ่งขอแล้วกัปตันโอเค)
            </p>
            <p className="mt-1 text-sm text-text-dim">
              คะแนนสะสม {score.correct}/{score.total} ·{' '}
              <button className="text-accent hover:underline" onClick={() => onNav('dot-walking')}>
                ฝึกเดินจุดพร้อมคำถาม →
              </button>
            </p>
          </div>
          <Segmented
            label="โหมด"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'verbal', label: 'โจทย์พูด' },
              { value: 'picture', label: 'บรรยายภาพ (อังกฤษ)' },
            ]}
          />
          {tab === 'verbal' ? <DrillSetup settings={settings} onChange={(s) => setStored(s)} onStart={start} /> : <PictureDrill />}
        </div>
      )}
    </InterviewShell>
  );
}

function DrillSetup({ settings, onChange, onStart }: { settings: Settings; onChange: (s: Settings) => void; onStart: () => void }) {
  const toggle = (k: DrillKind) => {
    const has = settings.kinds.includes(k);
    const kinds = has ? settings.kinds.filter((x) => x !== k) : [...settings.kinds, k];
    if (kinds.length) onChange({ ...settings, kinds });
  };
  return (
    <Card className="space-y-5">
      <div>
        <div className="text-sm font-medium mb-2">ชนิดโจทย์</div>
        <div className="grid sm:grid-cols-2 gap-2">
          {DRILL_KINDS.map((k) => (
            <label key={k} className="flex items-start gap-2 rounded-lg border border-border px-3 py-2 text-sm cursor-pointer hover:bg-bg-card-hover">
              <input type="checkbox" checked={settings.kinds.includes(k)} onChange={() => toggle(k)} className="mt-1 accent-[var(--accent)]" />
              <span>
                <span className="text-text">{DRILL_LABELS[k].th}</span>
                <span className="block text-xs text-text-dim">{DRILL_LABELS[k].ex}</span>
              </span>
            </label>
          ))}
        </div>
        {settings.kinds.includes('nameBack') && (
          <label className="mt-3 block text-sm">
            ชื่อภาษาอังกฤษของฉัน (เก็บในเครื่องนี้เท่านั้น)
            <input
              value={settings.name}
              onChange={(e) => onChange({ ...settings, name: e.target.value })}
              placeholder="เช่น SOMCHAI"
              className="mt-1 block w-full max-w-xs rounded-lg border border-border bg-bg px-3 py-2"
            />
          </label>
        )}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <div>
          <div className="text-sm font-medium mb-2">ภาษา</div>
          <Segmented label="ภาษา" value={settings.lang} onChange={(lang) => onChange({ ...settings, lang })} options={[{ value: 'th', label: 'ไทย' }, { value: 'en', label: 'English' }, { value: 'mix', label: 'สลับ' }]} />
        </div>
        <div>
          <div className="text-sm font-medium mb-2">จำนวนข้อ</div>
          <Segmented label="จำนวนข้อ" value={settings.count} onChange={(count) => onChange({ ...settings, count })} options={[5, 10, 15, 20].map((n) => ({ value: n, label: String(n) }))} />
        </div>
        <div>
          <div className="text-sm font-medium mb-2">ความเร็วเสียง</div>
          <Segmented label="ความเร็วเสียง" value={settings.rate} onChange={(rate) => onChange({ ...settings, rate })} options={[{ value: 0.8, label: 'ช้า' }, { value: 1, label: 'ปกติ' }, { value: 1.2, label: 'เร็ว' }]} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={settings.listenOnly} onChange={(e) => onChange({ ...settings, listenOnly: e.target.checked })} className="accent-[var(--accent)]" />
        ฟังอย่างเดียว (ซ่อนโจทย์บนจอ เหมือนกัปตันพูดให้ฟัง)
      </label>
      <button className={btnPrimary} onClick={onStart}>
        เริ่ม
      </button>
    </Card>
  );
}

type Result = { item: DrillItem; typed: string; ok: number; total: number; ms: number; rechecked: boolean };

function DrillRun({ run, settings, onExit, onAgain }: { run: Run; settings: Settings; onExit: () => void; onAgain: () => void }) {
  const [, report] = useTestScore(TEST_ID);
  const [items, setItems] = useState(run.items);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const item = items[i];
  const lang = run.langs[i] ?? 'th';
  const done = i >= items.length;
  const recheckSeed = useRef(run.seed);
  const [rechecked, setRechecked] = useState(false);

  const speech = useMemo(() => createSpeech(() => false, () => settings.rate), [settings.rate]);
  useEffect(() => () => speech.cancel(), [speech]);

  const finish = (r: Omit<Result, 'item' | 'rechecked'>) => {
    if (!item) return;
    report(r.ok, r.total);
    setResults((prev) => [...prev, { ...r, item, rechecked }]);
  };
  const next = () => {
    setRechecked(false);
    setI((n) => n + 1);
  };
  const recheck = () => {
    if (!item) return;
    recheckSeed.current = (recheckSeed.current * 1103515245 + 12345) >>> 0;
    const fresh = replacementFor(item, recheckSeed.current, { name: settings.name });
    setItems((list) => list.map((x, k) => (k === i ? fresh : x)));
    setRechecked(true);
  };

  if (done) {
    const ok = results.reduce((n, r) => n + r.ok, 0);
    const total = results.reduce((n, r) => n + r.total, 0);
    return (
      <div className="space-y-6">
        <ResultHeader correct={ok} total={total} title={`ถูก ${ok} จาก ${total}`} />
        <Card>
          <ul className="divide-y divide-border text-sm">
            {results.map((r, k) => (
              <li key={k} className="py-2.5 flex flex-wrap gap-x-3 gap-y-1">
                <span className={clsx('font-medium', r.ok === r.total ? 'text-correct' : 'text-wrong')}>{r.ok === r.total ? '✓' : '✗'}</span>
                <span className="text-text">{r.item.prompt[run.langs[k] ?? 'th']}</span>
                <span className="text-text-dim">ตอบ: {r.typed || '—'}</span>
                <span className="text-text-dim">เฉลย: {r.item.answer}</span>
                <span className="text-text-dim tabular-nums">{(r.ms / 1000).toFixed(1)} วิ</span>
                {r.rechecked && <span className="text-accent-warm">ขอโจทย์ใหม่</span>}
              </li>
            ))}
          </ul>
        </Card>
        <div className="flex flex-wrap gap-3">
          <button className={btnPrimary} onClick={onAgain}>
            ชุดใหม่
          </button>
          <button className={btnSecondary} onClick={onExit}>
            ตั้งค่า
          </button>
        </div>
      </div>
    );
  }

  if (!item) return null;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-text-dim">
        <span className="tabular-nums">
          ข้อ {i + 1}/{items.length} · {DRILL_LABELS[item.kind].th}
        </span>
        <button className={btnSmall} onClick={onExit}>
          ออก
        </button>
      </div>
      {item.kind === 'memoryGrid' ? (
        <GridStep key={item.key} item={item} lang={lang} speech={speech} onDone={finish} onNext={next} />
      ) : (
        <VerbalStep
          key={item.key}
          item={item}
          lang={lang}
          listenOnly={settings.listenOnly}
          speech={speech}
          canRecheck={!rechecked}
          onRecheck={recheck}
          onDone={finish}
          onNext={next}
        />
      )}
    </div>
  );
}

type Speech = ReturnType<typeof createSpeech>;

function VerbalStep({
  item,
  lang,
  listenOnly,
  speech,
  canRecheck,
  onRecheck,
  onDone,
  onNext,
}: {
  item: DrillItem;
  lang: DrillLang;
  listenOnly: boolean;
  speech: Speech;
  canRecheck: boolean;
  onRecheck: () => void;
  onDone: (r: Omit<Result, 'item' | 'rechecked'>) => void;
  onNext: () => void;
}) {
  const [typed, setTyped] = useState('');
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [speaking, setSpeaking] = useState(true);
  const [listening, setListening] = useState(false);
  const startedAt = useRef(performance.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const rec = useMemo(() => createRecognizer(), []);

  const say = useCallback(() => {
    setSpeaking(true);
    speech.speakParts(item.speech[lang], () => {
      setSpeaking(false);
      startedAt.current = performance.now();
      inputRef.current?.focus();
    });
  }, [item, lang, speech]);

  useEffect(() => {
    say();
    return () => {
      speech.cancel();
      rec.stop();
    };
  }, [say, speech, rec]);

  const submit = () => {
    if (verdict !== null) return;
    rec.stop();
    const ok = gradeDrill(item, typed);
    setVerdict(ok);
    onDone({ typed, ok: ok ? 1 : 0, total: 1, ms: performance.now() - startedAt.current });
  };

  const listen = () => {
    if (listening) {
      rec.stop();
      return;
    }
    const recLang = item.input === 'letters' || lang === 'en' ? 'en-US' : 'th-TH';
    setListening(true);
    rec.start(recLang, {
      onText: (t) => setTyped(item.kind === 'digitsBack' ? normalizeNumbers(t).join(' ') : t),
      onEnd: () => setListening(false),
      onError: () => setListening(false),
    });
  };

  const showPrompt = !listenOnly || verdict !== null;
  return (
    <Card className="space-y-4">
      <div className="min-h-[3.5rem]">
        {showPrompt ? (
          <p className="font-display text-xl md:text-2xl text-text">{item.prompt[lang]}</p>
        ) : (
          <p className="text-text-dim">
            {speaking ? 'กำลังพูดโจทย์…' : 'ฟังแล้วตอบ'}
            {item.keepVisible && <span className="ml-2 font-display text-2xl text-text tracking-wider">{item.keepVisible}</span>}
          </p>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (verdict === null) submit();
          else onNext();
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          ref={inputRef}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          disabled={verdict !== null}
          inputMode={item.input === 'digits' || item.input === 'time' ? 'numeric' : 'text'}
          placeholder={item.input === 'time' ? 'เช่น 7:41' : item.input === 'letters' ? 'เช่น R E G N E S S A P' : 'คำตอบ'}
          aria-label="คำตอบ"
          className="flex-1 min-w-[12rem] rounded-xl border border-border bg-bg px-4 h-11 text-lg"
        />
        {rec.supported && verdict === null && (
          <button type="button" onClick={listen} className={clsx(btnSecondary, listening && 'border-accent text-accent')} aria-pressed={listening}>
            {listening ? 'หยุดฟัง' : 'พูดตอบ'}
          </button>
        )}
        {verdict === null ? (
          <button type="submit" className={btnPrimary}>
            ตอบ
          </button>
        ) : (
          <button type="submit" className={btnPrimary} autoFocus>
            ข้อต่อไป →
          </button>
        )}
      </form>
      {verdict === null ? (
        <div className="flex flex-wrap gap-2">
          <button className={btnSmall} onClick={say}>
            ขอฟังโจทย์อีกครั้ง
          </button>
          {canRecheck && (
            <button className={btnSmall} onClick={onRecheck} title="ผู้สอบคนหนึ่งตอบแล้วไม่ชัวร์ ขอโจทย์ใหม่เพื่อ recheck กัปตันโอเค">
              ขอโจทย์ใหม่เพื่อ recheck
            </button>
          )}
        </div>
      ) : (
        <p className={clsx('text-sm font-medium', verdict ? 'text-correct' : 'text-wrong')} role="status">
          {verdict ? 'ถูกต้อง' : `ยังไม่ถูก · เฉลย ${item.answer}`}
        </p>
      )}
    </Card>
  );
}

const STUDY_SECONDS = 30;

function GridStep({
  item,
  lang,
  speech,
  onDone,
  onNext,
}: {
  item: DrillItem;
  lang: DrillLang;
  speech: Speech;
  onDone: (r: Omit<Result, 'item' | 'rechecked'>) => void;
  onNext: () => void;
}) {
  const g = item.grid!;
  const [phase, setPhase] = useState<'study' | 'distract' | 'recall' | 'reveal'>('study');
  const [left, setLeft] = useState(STUDY_SECONDS);
  const [typed, setTyped] = useState<string[]>(() => g.queries.map(() => ''));
  const distractor = useMemo(() => makeDrillItem(makeRng(g.cells.join('').length * 7919 + g.queries[0]!), 'mul2'), [g]);
  const [dAnswer, setDAnswer] = useState('');
  const t0 = useRef(performance.now());

  useEffect(() => {
    if (phase !== 'study') return;
    speech.speakParts(item.speech[lang], () => {});
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, item, lang, speech]);
  useEffect(() => {
    if (phase === 'study' && left <= 0) setPhase('distract');
  }, [phase, left]);
  useEffect(() => {
    if (phase === 'distract') speech.speakParts(distractor.speech[lang], () => {});
    if (phase === 'recall') t0.current = performance.now();
  }, [phase, distractor, lang, speech]);

  const submit = () => {
    const ok = g.queries.filter((q, k) => gradeCell(g, q, typed[k] ?? '')).length;
    setPhase('reveal');
    onDone({ typed: typed.join(' '), ok, total: g.queries.length, ms: performance.now() - t0.current });
  };

  const Grid = ({ highlight }: { highlight?: number[] }) => (
    <table className="mx-auto border-collapse font-display text-xl">
      <thead>
        <tr>
          <th />
          {Array.from({ length: g.size }, (_, c) => (
            <th key={c} className="px-3 py-1 text-xs font-normal text-text-dim">
              {colLabel(c)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: g.size }, (_, r) => (
          <tr key={r}>
            <th className="pr-2 text-xs font-normal text-text-dim">{r + 1}</th>
            {Array.from({ length: g.size }, (_, c) => {
              const idx = r * g.size + c;
              return (
                <td key={c} className={clsx('w-11 h-11 text-center border border-border', highlight?.includes(idx) && 'bg-bg-card-hover text-accent')}>
                  {g.cells[idx]}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <Card className="space-y-4">
      {phase === 'study' && (
        <>
          <p className="text-text-dim">
            จำตาราง · เหลือ <span className="tabular-nums text-text font-medium">{Math.max(0, left)}</span> วินาที
          </p>
          <Grid />
          <button className={btnSecondary} onClick={() => setPhase('distract')}>
            จำได้แล้ว
          </button>
        </>
      )}
      {phase === 'distract' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPhase('recall');
          }}
          className="space-y-3"
        >
          <p className="text-text-dim">ระหว่างนี้กัปตันชวนคุยเรื่องอื่น — ตอบข้อนี้ก่อน (ไม่คิดคะแนน)</p>
          <p className="font-display text-xl">{distractor.prompt[lang]}</p>
          <div className="flex gap-2">
            <input value={dAnswer} onChange={(e) => setDAnswer(e.target.value)} inputMode="numeric" aria-label="คำตอบคั่น" className="rounded-xl border border-border bg-bg px-4 h-11" autoFocus />
            <button className={btnPrimary} type="submit">
              ต่อ
            </button>
          </div>
          {dAnswer && <p className="text-xs text-text-dim">เฉลย {distractor.answer}</p>}
        </form>
      )}
      {(phase === 'recall' || phase === 'reveal') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (phase === 'recall') submit();
            else onNext();
          }}
          className="space-y-3"
        >
          <p className="text-text-dim">แต่ละช่องมีตัวอะไร</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {g.queries.map((q, k) => {
              const ok = phase === 'reveal' ? gradeCell(g, q, typed[k] ?? '') : null;
              return (
                <label key={q} className="text-sm">
                  ช่อง {gridCellLabel(g, q)}
                  <input
                    value={typed[k]}
                    onChange={(e) => setTyped((t) => t.map((x, j) => (j === k ? e.target.value : x)))}
                    disabled={phase === 'reveal'}
                    maxLength={2}
                    autoFocus={k === 0}
                    className={clsx(
                      'mt-1 block w-full rounded-xl border bg-bg px-3 h-11 text-lg uppercase text-center',
                      ok === null ? 'border-border' : ok ? 'border-correct' : 'border-wrong',
                    )}
                  />
                  {ok === false && <span className="text-xs text-wrong">เฉลย {g.cells[q]}</span>}
                </label>
              );
            })}
          </div>
          {phase === 'reveal' && <Grid highlight={g.queries} />}
          <button className={btnPrimary} type="submit">
            {phase === 'recall' ? 'ตอบ' : 'ข้อต่อไป →'}
          </button>
        </form>
      )}
    </Card>
  );
}

// ── picture description ─────────────────────────────────────────────────────

function PictureDrill() {
  const rec = useRecorder();
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * SCENES.length));
  const [phase, setPhase] = useState<'look' | 'talk' | 'review'>('look');
  const [left, setLeft] = useState(60);
  const [clip, setClip] = useState<string | null>(null);
  const scene = SCENES[idx % SCENES.length]!;

  useEffect(() => {
    if (phase !== 'talk') return;
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const stopTalk = useCallback(async () => {
    const url = await rec.stop();
    setClip(url);
    setPhase('review');
  }, [rec]);

  useEffect(() => {
    if (phase === 'talk' && left <= 0) void stopTalk();
  }, [phase, left, stopTalk]);

  const startTalk = async () => {
    setLeft(60);
    setClip(null);
    const ok = await rec.prepare();
    if (ok) rec.start();
    setPhase('talk');
  };
  const nextScene = () => {
    setIdx((n) => (n + 1 + Math.floor(Math.random() * (SCENES.length - 1))) % SCENES.length);
    setPhase('look');
    setClip(null);
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <p className="text-sm text-text-dim">
          ช่วงภาษาอังกฤษของรอบกัปตันมีให้ดูภาพ (เช่น ไฟไหม้ อุบัติเหตุ เครื่องบินออกนอกรันเวย์) แล้วบรรยายเป็นภาษาอังกฤษ — ดูภาพ แล้วพูด 45–60 วินาที
        </p>
        <SceneSvg scene={scene} className="w-full max-w-xl mx-auto rounded-xl border border-border" />
        {phase === 'look' && (
          <div className="flex flex-wrap gap-3">
            <button className={btnPrimary} onClick={() => void startTalk()}>
              เริ่มพูด (60 วินาที)
            </button>
            <button className={btnSecondary} onClick={nextScene}>
              เปลี่ยนภาพ
            </button>
          </div>
        )}
        {phase === 'talk' && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="tabular-nums text-lg font-medium">{left} วิ</span>
            <span className="text-sm text-text-dim">{rec.status === 'recording' ? '● กำลังอัดเสียง' : 'ไม่มีไมค์ — พูดออกเสียงตามเวลา'}</span>
            <button className={btnPrimary} onClick={() => void stopTalk()}>
              พูดจบแล้ว
            </button>
          </div>
        )}
        {phase === 'review' && (
          <div className="space-y-3">
            {clip && <audio controls src={clip} className="w-full" />}
            <div>
              <div className="text-sm font-medium">ตัวอย่างคำบรรยาย</div>
              <p className="mt-1 text-sm text-text-dim leading-relaxed">{scene.model}</p>
            </div>
            <div>
              <div className="text-sm font-medium">เช็กตัวเอง</div>
              <ul className="mt-1 space-y-1 text-sm">
                {DESCRIBE_CHECKS.map((c) => (
                  <li key={c}>
                    <label className="flex gap-2">
                      <input type="checkbox" className="accent-[var(--accent)]" /> {c}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            <button className={btnPrimary} onClick={nextScene}>
              ภาพต่อไป
            </button>
          </div>
        )}
      </Card>
      <Card>
        <div className="text-sm font-medium">โครงประโยค</div>
        <ul className="mt-2 space-y-1.5 text-sm">
          {DESCRIBE_TEMPLATE.map((t) => (
            <li key={t.line}>
              <span className="text-text">{t.line}</span> <span className="text-text-dim">— {t.note}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
