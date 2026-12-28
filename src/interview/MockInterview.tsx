import clsx from 'clsx';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createSpeech } from '@/dot-walking-test/speech';
import { createRecognizer } from '@/read-back-drill/recognition';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { Mascot } from '@/shared/brand/Mascot';
import { randomSeed } from '@/shared/seed';
import type { CompetencyId } from './types';
import { COMPETENCIES, COMPETENCY_BY_ID } from './data/competencies';
import { QUESTIONS, textOf } from './data/questions';
import {
  buildFormSession,
  buildMockSession,
  buildQuestionSession,
  countFillers,
  type MockItem,
  type MockStage,
} from './session';
import { addSession, takeLaunch, useAnswers, useForm, useRatings, useStars, type Launch, type RatedItem } from './store';
import { useRecorder } from './useRecorder';
import { InterviewShell, Card, CompetencyChips, Segmented, btnPrimary, btnSecondary, btnSmall, type Nav } from './ui';

type Settings = {
  stage: MockStage;
  count: number;
  seconds: number;
  follow: number;
  pool: 'all' | 'starred';
  record: boolean;
  transcript: boolean;
  showText: boolean;
};
const DEFAULTS: Settings = { stage: 'pro3', count: 10, seconds: 90, follow: 0.5, pool: 'all', record: true, transcript: true, showText: true };

export function sanitizeMockSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pick = <T,>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);
  return {
    stage: pick<MockStage>(r.stage, ['captain', 'pro2', 'pro3', 'mixed'], DEFAULTS.stage),
    count: pick<number>(r.count, [5, 10, 15], DEFAULTS.count),
    seconds: pick<number>(r.seconds, [60, 90, 120], DEFAULTS.seconds),
    follow: pick<number>(r.follow, [0, 0.5, 1], DEFAULTS.follow),
    pool: r.pool === 'starred' ? 'starred' : 'all',
    record: r.record !== false,
    transcript: r.transcript !== false,
    showText: r.showText !== false,
  };
}

type Take = { item: MockItem; clip: string | null; transcript: string; ms: number; skipped: boolean };
type Session = { label: string; items: MockItem[] };

export function MockInterview({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [stored, setStored] = useLocalStorage<unknown>('interview:mockSettings', DEFAULTS);
  const settings = sanitizeMockSettings(stored);
  const set = (p: Partial<Settings>) => setStored({ ...settings, ...p });
  const [stars] = useStars();
  const [form] = useForm();
  const [pending] = useState<Launch | null>(() => takeLaunch());
  const [session, setSession] = useState<Session | null>(null);
  const [takes, setTakes] = useState<Take[] | null>(null);
  const recorder = useRecorder();

  const fromLaunch = useCallback(
    (l: Launch): Session => {
      const rng = makeRng(randomSeed());
      if (l.kind === 'form') return { label: 'Pro 3 จากฟอร์มของฉัน', items: buildFormSession(form, rng, settings.follow) };
      return { label: l.ids.length === 1 ? 'ฝึกข้อเดียว' : `ฝึก ${l.ids.length} ข้อที่เลือก`, items: buildQuestionSession(l.ids, rng, settings.follow) };
    },
    [form, settings.follow],
  );

  const begin = async (s: Session) => {
    if (!s.items.length) return;
    if (settings.record) await recorder.prepare();
    setTakes(null);
    setSession(s);
    window.scrollTo(0, 0);
  };

  const startConfigured = () => {
    const rng = makeRng(randomSeed());
    const items = buildMockSession(QUESTIONS, { stage: settings.stage, count: settings.count, followChance: settings.follow, pool: settings.pool }, rng, stars);
    const label = { captain: 'รอบกัปตัน', pro2: 'Pro 2', pro3: 'Pro 3 นักจิต', mixed: 'ผสมทุกรอบ' }[settings.stage];
    void begin({ label, items });
  };

  return (
    <InterviewShell current="interview-mock" title="จำลองสัมภาษณ์" onHome={onHome} onNav={onNav}>
      {session && !takes ? (
        <RunSession
          session={session}
          settings={settings}
          recorder={recorder}
          onDone={(t) => {
            setTakes(t);
            window.scrollTo(0, 0);
          }}
          onQuit={() => setSession(null)}
        />
      ) : session && takes ? (
        <Debrief label={session.label} takes={takes} onAgain={() => setSession(null)} onNav={onNav} />
      ) : (
        <Setup settings={settings} set={set} starCount={stars.length} pending={pending} formFilled={!!form.submittedAt} recorder={recorder}
          onStart={startConfigured}
          onPending={() => pending && void begin(fromLaunch(pending))}
          onForm={() => void begin(fromLaunch({ kind: 'form' }))}
          onNav={onNav}
        />
      )}
    </InterviewShell>
  );
}

function Setup({
  settings,
  set,
  starCount,
  pending,
  formFilled,
  recorder,
  onStart,
  onPending,
  onForm,
  onNav,
}: {
  settings: Settings;
  set: (p: Partial<Settings>) => void;
  starCount: number;
  pending: Launch | null;
  formFilled: boolean;
  recorder: ReturnType<typeof useRecorder>;
  onStart: () => void;
  onPending: () => void;
  onForm: () => void;
  onNav: Nav;
}) {
  const [ratings] = useRatings();
  const averages = useMemo(() => {
    const sum: Partial<Record<CompetencyId, { n: number; t: number }>> = {};
    for (const s of ratings.slice(0, 10)) for (const it of s.items) for (const [k, v] of Object.entries(it.ratings)) {
      const e = (sum[k as CompetencyId] ??= { n: 0, t: 0 });
      e.n += 1;
      e.t += v as number;
    }
    return COMPETENCIES.filter((c) => sum[c.id]).map((c) => ({ c, avg: sum[c.id]!.t / sum[c.id]!.n, n: sum[c.id]!.n }));
  }, [ratings]);

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium">จำลองสัมภาษณ์</h1>
          <p className="mt-2 text-text-dim leading-relaxed">
            ระบบอ่านคำถามออกเสียง แล้วจับเวลาให้ตอบออกเสียงจริง อัดเสียงไว้ฟังย้อน (อยู่ในเบราว์เซอร์นี้ ไม่ถูกส่งไปไหน) บางข้อจะมีคำถามต่อแบบที่ผู้สอบเจอ
            จบแล้วให้คะแนนตัวเองตามมิติที่นักจิตน่าจะวัด
          </p>
        </div>
        <div className="hidden sm:block shrink-0">
          <Mascot pose="hello" size={80} />
        </div>
      </div>

      {pending && (
        <Card className="border-accent/50 flex flex-wrap items-center gap-3 justify-between">
          <span>{pending.kind === 'form' ? 'พร้อมซักจากฟอร์มของคุณ' : `พร้อมฝึก ${pending.ids.length} ข้อที่เลือกจากคลังคำถาม`}</span>
          <button className={btnPrimary} onClick={onPending}>
            เริ่ม
          </button>
        </Card>
      )}

      <Card className="space-y-5">
        <Field label="รอบ">
          <Segmented
            label="รอบ"
            value={settings.stage}
            onChange={(stage) => set({ stage, seconds: stage === 'captain' ? 60 : settings.seconds })}
            options={[
              { value: 'pro3', label: 'Pro 3 · นักจิต (EN)' },
              { value: 'captain', label: 'กัปตัน (ไทย+EN)' },
              { value: 'pro2', label: 'Pro 2 หลังกิจกรรม' },
              { value: 'mixed', label: 'ผสม' },
            ]}
          />
        </Field>
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          <Field label="จำนวนคำถาม">
            <Segmented label="จำนวนคำถาม" value={settings.count} onChange={(count) => set({ count })} options={[5, 10, 15].map((n) => ({ value: n, label: String(n) }))} />
          </Field>
          <Field label="เวลาตอบต่อข้อ">
            <Segmented label="เวลาตอบ" value={settings.seconds} onChange={(seconds) => set({ seconds })} options={[60, 90, 120].map((n) => ({ value: n, label: `${n} วิ` }))} />
          </Field>
          <Field label="คำถามต่อ">
            <Segmented label="คำถามต่อ" value={settings.follow} onChange={(follow) => set({ follow })} options={[{ value: 0, label: 'ไม่มี' }, { value: 0.5, label: 'บางข้อ' }, { value: 1, label: 'ทุกข้อ' }]} />
          </Field>
        </div>
        <Field label="คำถามจาก">
          <Segmented
            label="คำถามจาก"
            value={settings.pool}
            onChange={(pool) => set({ pool })}
            options={[
              { value: 'all', label: 'สุ่มจากคลัง' },
              { value: 'starred', label: `ที่ติดดาว (${starCount})` },
            ]}
          />
        </Field>
        <div className="space-y-2 text-sm">
          <Toggle checked={settings.record} onChange={(record) => set({ record })}>
            อัดเสียงคำตอบไว้ฟังย้อน {recorder.status === 'denied' && <span className="text-wrong">(ใช้ไมค์ไม่ได้ — จะจับเวลาอย่างเดียว)</span>}
          </Toggle>
          <Toggle checked={settings.transcript} onChange={(transcript) => set({ transcript })}>
            ถอดคำพูดเป็นข้อความ (Chrome/Edge) เพื่อดูคำฟุ่มเฟือยและความยาว
          </Toggle>
          <Toggle checked={settings.showText} onChange={(showText) => set({ showText })}>
            แสดงคำถามบนจอ (ปิดเพื่อฝึกฟังอย่างเดียว)
          </Toggle>
        </div>
        <button className={btnPrimary} onClick={onStart} disabled={settings.pool === 'starred' && starCount === 0}>
          เริ่มสัมภาษณ์
        </button>
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-medium">Pro 3 จากฟอร์มของคุณ</div>
          <div className="text-sm text-text-dim">นักจิตจะซักทุกบรรทัดที่เขียนในฟอร์มหลัง Pro 2</div>
        </div>
        {formFilled ? (
          <button className={btnSecondary} onClick={onForm}>
            เริ่มซักจากฟอร์ม
          </button>
        ) : (
          <button className={btnSecondary} onClick={() => onNav('interview-form')}>
            ไปกรอกฟอร์มก่อน →
          </button>
        )}
      </Card>

      {averages.length > 0 && (
        <Card>
          <div className="font-medium">คะแนนประเมินตัวเองเฉลี่ย (10 รอบล่าสุด)</div>
          <ul className="mt-3 space-y-2 text-sm">
            {averages.map(({ c, avg, n }) => (
              <li key={c.id} className="grid grid-cols-[1fr_120px_40px] items-center gap-3">
                <span>{c.name}</span>
                <span className="h-2 rounded-full bg-bg-card-hover overflow-hidden">
                  <span className="block h-full bg-accent" style={{ width: `${(avg / 5) * 100}%` }} />
                </span>
                <span className="tabular-nums text-text-dim text-right" title={`${n} คำตอบ`}>
                  {avg.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-sm font-medium mb-2">{label}</div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-start gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 accent-[var(--color-accent)]" />
      <span>{children}</span>
    </label>
  );
}

function RunSession({
  session,
  settings,
  recorder,
  onDone,
  onQuit,
}: {
  session: Session;
  settings: Settings;
  recorder: ReturnType<typeof useRecorder>;
  onDone: (t: Take[]) => void;
  onQuit: () => void;
}) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<'asking' | 'answering'>('asking');
  const [left, setLeft] = useState(settings.seconds);
  const [transcript, setTranscript] = useState('');
  const takesRef = useRef<Take[]>([]);
  const t0 = useRef(0);
  const speech = useMemo(() => createSpeech(() => false), []);
  const rec = useMemo(() => createRecognizer(), []);
  // The recorder object is rebuilt on every render; effects read it through a ref.
  const recorderRef = useRef(recorder);
  recorderRef.current = recorder;
  const item = session.items[i]!;
  const busy = useRef(false);

  const ask = useCallback(() => {
    setPhase('asking');
    speech.speakParts([{ text: textOf(item.text, item.lang), lang: item.text[item.lang] ? item.lang : item.lang === 'th' ? 'en' : 'th' }], () => {
      setPhase('answering');
    });
  }, [item, speech]);

  useEffect(() => {
    ask();
    return () => speech.cancel();
  }, [ask, speech]);

  // Leaving mid-session: stop the microphone and any speech.
  useEffect(
    () => () => {
      speech.cancel();
      rec.abort();
      void recorderRef.current.stop();
    },
    [speech, rec],
  );

  // Entering the answer phase: start the clock, the recorder and the transcript.
  useEffect(() => {
    if (phase !== 'answering') return;
    t0.current = performance.now();
    setLeft(settings.seconds);
    setTranscript('');
    const r = recorderRef.current;
    if (settings.record && r.status === 'ready') r.start();
    if (settings.transcript && rec.supported) {
      rec.start(item.lang === 'th' ? 'th-TH' : 'en-US', { onText: setTranscript, onEnd: () => {} });
    }
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => {
      window.clearInterval(id);
      rec.stop();
    };
  }, [phase, item, settings.seconds, settings.record, settings.transcript, rec]);

  const finishTake = useCallback(
    async (skipped: boolean) => {
      if (busy.current) return;
      busy.current = true;
      speech.cancel();
      rec.stop();
      const ms = phase === 'answering' ? performance.now() - t0.current : 0;
      const clip = await recorderRef.current.stop();
      takesRef.current = [...takesRef.current, { item, clip, transcript, ms, skipped }];
      busy.current = false;
      if (i + 1 >= session.items.length) onDone(takesRef.current);
      else {
        setPhase('asking');
        setI(i + 1);
      }
    },
    [item, transcript, phase, i, session.items.length, onDone, rec, speech],
  );

  useEffect(() => {
    if (phase === 'answering' && left <= 0) void finishTake(false);
  }, [phase, left, finishTake]);

  const quitEarly = async () => {
    speech.cancel();
    rec.stop();
    await recorderRef.current.stop();
    if (takesRef.current.length) onDone(takesRef.current);
    else onQuit();
  };

  const quote = item.quote;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-text-dim">
        <span className="tabular-nums">
          {session.label} · {i + 1}/{session.items.length}
          {item.followUp && <span className="ml-2 text-accent-warm">คำถามต่อ</span>}
        </span>
        <button className={btnSmall} onClick={() => void quitEarly()}>
          จบก่อน
        </button>
      </div>
      <Card className="space-y-5">
        <div className="flex items-start gap-4">
          <Mascot pose={phase === 'asking' ? 'hello' : 'think'} size={64} className="shrink-0" />
          <div className="min-w-0 pt-1">
            {settings.showText ? (
              <p className="font-display text-xl md:text-2xl leading-snug text-text">{textOf(item.text, item.lang)}</p>
            ) : (
              <p className="text-text-dim">{phase === 'asking' ? 'กำลังถาม…' : 'ฟังแล้วตอบออกเสียง'}</p>
            )}
            {quote && (
              <p className="mt-2 text-sm text-text-dim">
                คุณเขียนว่า: <span className="text-text">“{quote}”</span>
              </p>
            )}
          </div>
        </div>
        {phase === 'answering' ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className={clsx('tabular-nums text-2xl font-medium', left <= 10 && 'text-accent-warm')}>{Math.max(0, left)}</span>
              <span className="text-sm text-text-dim">
                วินาที · {recorder.status === 'recording' ? '● กำลังอัดเสียง' : 'ตอบออกเสียง'}
              </span>
            </div>
            {settings.transcript && rec.supported && <p className="min-h-[3rem] text-sm text-text-dim italic">{transcript || '…'}</p>}
            <div className="flex flex-wrap gap-2">
              <button className={btnPrimary} onClick={() => void finishTake(false)}>
                ตอบจบแล้ว →
              </button>
              <button className={btnSmall} onClick={ask}>
                ขอฟังคำถามอีกครั้ง
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2">
            <button className={btnSmall} onClick={() => setPhase('answering')}>
              เริ่มตอบเลย
            </button>
            <button className={btnSmall} onClick={() => void finishTake(true)}>
              ข้าม
            </button>
          </div>
        )}
      </Card>
      <p className="text-xs text-text-dim">
        เคล็ดลับ: ประโยคแรกตอบตรงคำถาม แล้วค่อยเล่ารายละเอียด ถ้าไม่เข้าใจคำถาม ขอให้ทวนได้ ("Sorry, could you repeat the question?")
      </p>
    </div>
  );
}

function Debrief({ label, takes, onAgain, onNav }: { label: string; takes: Take[]; onAgain: () => void; onNav: Nav }) {
  const [, setRatings] = useRatings();
  const [, setAnswers] = useAnswers();
  const [scores, setScores] = useState<Record<number, Partial<Record<CompetencyId, number>>>>({});
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState<Record<number, boolean>>({});
  const measured = Array.from(new Set(takes.flatMap((t) => t.item.measures)));

  const save = () => {
    const items: RatedItem[] = takes.map((t, k) => ({ qid: t.item.qid, text: textOf(t.item.text, t.item.lang), ratings: scores[k] ?? {} }));
    setRatings((list) => addSession(list, { at: Date.now(), label, items }));
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium">ทบทวนคำตอบ</h1>
        <p className="mt-2 text-text-dim">ฟังเสียงตัวเองแต่ละข้อ แล้วให้คะแนน 1–5 ตามมิติที่ข้อนั้นวัด (5 = แสดงสัญญาณดีชัดเจน)</p>
      </div>
      <Card>
        <div className="font-medium">เช็ก red flag ทั้งรอบ</div>
        <ul className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-text-dim">
          {measured.flatMap((m) => COMPETENCY_BY_ID[m].redFlags.slice(0, 1)).map((r) => (
            <li key={r}>− {r}</li>
          ))}
          <li>− ประโยคแรกไม่ตอบตรงคำถาม</li>
          <li>− ยาวเกิน 2 นาที หรือสั้นจนไม่มีตัวอย่าง</li>
        </ul>
      </Card>
      <ol className="space-y-3">
        {takes.map((t, k) => {
          const fillers = countFillers(t.transcript);
          return (
            <li key={t.item.key}>
              <Card className="space-y-3">
                <div className="text-sm text-text-dim">
                  {k + 1}. {t.item.followUp && <span className="text-accent-warm">คำถามต่อ · </span>}
                  {t.skipped ? 'ข้าม' : `${Math.round(t.ms / 1000)} วินาที`}
                  {t.transcript && ` · ${t.transcript.trim().split(/\s+/).length} คำ · คำฟุ่มเฟือย ${fillers}`}
                </div>
                <p className="text-text">{textOf(t.item.text, t.item.lang)}</p>
                {t.item.quote && <p className="text-sm text-text-dim">คุณเขียนว่า: “{t.item.quote}”</p>}
                {t.clip && <audio controls src={t.clip} className="w-full" />}
                {t.transcript && <p className="text-sm text-text-dim italic">{t.transcript}</p>}
                <div className="space-y-2">
                  <CompetencyChips ids={t.item.measures} />
                  {t.item.measures.map((m) => (
                    <div key={m} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="w-48 shrink-0 text-text-dim">{COMPETENCY_BY_ID[m].name}</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => setScores((s) => ({ ...s, [k]: { ...s[k], [m]: n } }))}
                          aria-pressed={scores[k]?.[m] === n}
                          className={clsx(
                            'w-8 h-8 rounded-lg border text-sm tabular-nums',
                            scores[k]?.[m] === n ? 'bg-accent text-white border-accent' : 'border-border hover:bg-bg-card-hover',
                          )}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
                {t.item.qid && t.transcript.trim() && (
                  <button
                    className={btnSmall}
                    disabled={copied[k]}
                    onClick={() => {
                      const qid = t.item.qid!;
                      setAnswers((a) => ({ ...a, [qid]: { text: [a[qid]?.text, t.transcript.trim()].filter(Boolean).join('\n\n'), updated: Date.now() } }));
                      setCopied((c) => ({ ...c, [k]: true }));
                    }}
                  >
                    {copied[k] ? 'เพิ่มในคำตอบของฉันแล้ว' : 'เพิ่มคำพูดนี้ในคำตอบของฉัน'}
                  </button>
                )}
              </Card>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-3">
        <button className={btnPrimary} onClick={save} disabled={saved}>
          {saved ? 'บันทึกการประเมินแล้ว' : 'บันทึกการประเมิน'}
        </button>
        <button className={btnSecondary} onClick={onAgain}>
          รอบใหม่
        </button>
        <button className={btnSecondary} onClick={() => onNav('interview')}>
          ไปคลังคำถาม
        </button>
      </div>
      <p className="text-xs text-text-dim">เสียงที่อัดจะหายเมื่อออกจากหน้านี้หรือรีโหลด</p>
    </div>
  );
}
