import clsx from 'clsx';
import { useMemo, useRef, useState } from 'react';
import { createSpeech } from '@/dot-walking-test/speech';
import { Mascot } from '@/shared/brand/Mascot';
import type { InterviewQuestion, Stage, ThemeId } from './types';
import { QUESTIONS, STAGE_LABEL, THEME_LABEL, textOf } from './data/questions';
import { FRAMEWORKS } from './data/frameworks';
import { COMPETENCY_BY_ID } from './data/competencies';
import { QUESTION_SOURCE_LABEL } from './data/sources';
import { exportBundle, importBundle, setLaunch, toMarkdown, useAnswers, useForm, useStars } from './store';
import { InterviewShell, Card, Chip, CompetencyChips, Segmented, btnSmall, type Nav } from './ui';

type StageFilter = Stage | 'all';

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function InterviewHub({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [answers, setAnswers] = useAnswers();
  const [stars, setStars] = useStars();
  const [form, setForm] = useForm();
  const [stage, setStage] = useState<StageFilter>('all');
  const [theme, setTheme] = useState<ThemeId | 'all'>('all');
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [onlyStar, setOnlyStar] = useState(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const speech = useMemo(() => createSpeech(() => false), []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUESTIONS.filter(
      (x) =>
        (stage === 'all' || x.stage === stage) &&
        (theme === 'all' || x.theme === theme) &&
        (!onlyEmpty || !answers[x.id]?.text.trim()) &&
        (!onlyStar || stars.includes(x.id)) &&
        (!q || `${x.q.th ?? ''} ${x.q.en ?? ''} ${x.followUps.map((f) => `${f.th ?? ''} ${f.en ?? ''}`).join(' ')}`.toLowerCase().includes(q)),
    );
  }, [stage, theme, onlyEmpty, onlyStar, query, answers, stars]);

  const answered = QUESTIONS.filter((q) => answers[q.id]?.text.trim()).length;
  const themes = useMemo(() => Array.from(new Set(QUESTIONS.filter((q) => stage === 'all' || q.stage === stage).map((q) => q.theme))), [stage]);

  const practise = (ids: string[]) => {
    setLaunch({ kind: 'questions', ids });
    onNav('interview-mock');
  };

  const onImport = async (file: File) => {
    const parsed = importBundle(await file.text());
    if (!parsed) {
      window.alert('ไฟล์นี้ไม่ใช่ไฟล์คำตอบที่ export จากหน้านี้');
      return;
    }
    if (!window.confirm('นำเข้าแล้วจะแทนคำตอบ ดาว และฟอร์มที่มีอยู่ในเครื่องนี้ ดำเนินการต่อ?')) return;
    setAnswers(parsed.answers);
    setStars(parsed.stars);
    setForm(parsed.form);
  };

  return (
    <InterviewShell current="interview" title="เตรียมสัมภาษณ์" onHome={onHome} onNav={onNav} wide>
      <div className="grid lg:grid-cols-[1fr_280px] gap-6 lg:gap-8">
        <div className="space-y-6 min-w-0">
          <div className="flex items-start gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight">คลังคำถามสัมภาษณ์</h1>
              <p className="mt-2 text-text-dim leading-relaxed max-w-2xl">
                {QUESTIONS.length} คำถามจากรอบกัปตัน Pro 2 และ Pro 3 ที่ผู้สอบเจอจริง พร้อมคำถามต่อ ("What if…") โครงคำตอบ และสิ่งที่นักจิต/กัปตันน่าจะวัด
                เขียนคำตอบของตัวเองเก็บไว้ได้ทุกข้อ (บันทึกในเบราว์เซอร์นี้เท่านั้น)
              </p>
              <p className="mt-2 text-sm text-text-dim">
                เขียนแล้ว <span className="tabular-nums text-text font-medium">{answered}</span>/{QUESTIONS.length} ข้อ · ติดดาว {stars.length}
              </p>
            </div>
            <Mascot pose="think" size={88} className="hidden md:inline-block shrink-0 ml-auto" />
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-3 items-center">
              <Segmented
                label="รอบ"
                value={stage}
                onChange={(v) => {
                  setStage(v);
                  setTheme('all');
                }}
                options={[
                  { value: 'all', label: 'ทั้งหมด' },
                  { value: 'captain', label: 'Captain' },
                  { value: 'pro2', label: 'Pro 2' },
                  { value: 'pro3', label: 'Pro 3' },
                ]}
              />
              <Segmented label="ภาษาที่แสดง" value={lang} onChange={setLang} options={[{ value: 'th', label: 'ไทย' }, { value: 'en', label: 'EN' }]} />
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as ThemeId | 'all')}
                aria-label="หมวด"
                className="rounded-xl border border-border bg-bg-card px-3 h-10 text-sm"
              >
                <option value="all">ทุกหมวด</option>
                {themes.map((t) => (
                  <option key={t} value={t}>
                    {THEME_LABEL[t]}
                  </option>
                ))}
              </select>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหา…"
                aria-label="ค้นหาคำถาม"
                className="rounded-xl border border-border bg-bg-card px-3 h-10 text-sm flex-1 min-w-[10rem]"
              />
              <label className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" checked={onlyEmpty} onChange={(e) => setOnlyEmpty(e.target.checked)} className="accent-[var(--accent)]" />
                ยังไม่เขียน
              </label>
              <label className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" checked={onlyStar} onChange={(e) => setOnlyStar(e.target.checked)} className="accent-[var(--accent)]" />
                ติดดาว
              </label>
            </div>
            <div className="flex items-center justify-between text-sm text-text-dim">
              <span>{list.length} ข้อ</span>
              {list.length > 0 && (
                <button className="text-accent font-medium hover:underline" onClick={() => practise(list.slice(0, 15).map((q) => q.id).sort(() => Math.random() - 0.5))}>
                  ฝึกพูดข้อที่กรองไว้ (สูงสุด 15) →
                </button>
              )}
            </div>
          </div>

          <ul className="space-y-2">
            {list.map((q) => (
              <QuestionCard
                key={q.id}
                q={q}
                lang={lang}
                open={open === q.id}
                onToggle={() => setOpen((o) => (o === q.id ? null : q.id))}
                answer={answers[q.id]?.text ?? ''}
                onAnswer={(text) => setAnswers((a) => ({ ...a, [q.id]: { text, updated: Date.now() } }))}
                starred={stars.includes(q.id)}
                onStar={() => setStars((s) => (s.includes(q.id) ? s.filter((x) => x !== q.id) : [...s, q.id]))}
                onPractise={() => practise([q.id])}
                onSpeak={() => speech.speakParts([{ text: textOf(q.q, lang), lang: q.q[lang] ? lang : lang === 'th' ? 'en' : 'th' }], () => {})}
              />
            ))}
          </ul>
          {list.length === 0 && <p className="text-text-dim">ไม่มีคำถามตรงกับตัวกรอง</p>}
        </div>

        <aside className="space-y-3 lg:sticky lg:top-32 self-start">
          <EntryCard title="จำลองสัมภาษณ์" text="ฟังคำถามเป็นเสียง ตอบออกเสียง อัดเสียงไว้ฟังย้อน และมีคำถามต่อแบบสุ่ม" onClick={() => onNav('interview-mock')} />
          <EntryCard
            title="ฟอร์ม Pro 2 → Pro 3"
            text={form.submittedAt ? 'กรอกฟอร์มแล้ว · ฝึกให้นักจิตซักจากฟอร์มของคุณ' : 'กรอกฟอร์มจริงหลังกิจกรรมกลุ่ม แล้วให้ระบบซักต่อแบบนักจิต'}
            onClick={() => onNav('interview-form')}
          />
          <EntryCard title="Drill รอบกัปตัน" text="คูณเลข ย้อนเวลา สะกดย้อนหลัง จำตาราง หันหน้าทิศไหน บรรยายภาพ" onClick={() => onNav('captain-drill')} />
          <EntryCard title="คู่มือ: เขาวัดอะไร" text="SIAP ประเมินอะไร คำตอบแบบไหนผ่าน/ตก จากงานวิจัยและผู้สอบ" onClick={() => onNav('interview-guide')} />
          <Card className="space-y-2 !p-4">
            <div className="text-sm font-medium">สำรองคำตอบ</div>
            <div className="flex flex-wrap gap-2">
              <button className={btnSmall} onClick={() => download('interview-answers.json', exportBundle(answers, stars, form), 'application/json')}>
                Export JSON
              </button>
              <button className={btnSmall} onClick={() => download('interview-answers.md', toMarkdown(QUESTIONS, answers), 'text/markdown')}>
                Markdown (พิมพ์)
              </button>
              <button className={btnSmall} onClick={() => fileRef.current?.click()}>
                Import
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onImport(f);
                  e.target.value = '';
                }}
              />
            </div>
            <p className="text-xs text-text-dim">ข้อมูลอยู่ในเบราว์เซอร์นี้เท่านั้น ล้างเบราว์เซอร์แล้วจะหาย</p>
          </Card>
        </aside>
      </div>
    </InterviewShell>
  );
}

function EntryCard({ title, text, onClick }: { title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full text-left rounded-2xl bg-bg-card border border-border p-4 hover:border-accent transition-colors">
      <div className="font-medium text-text">{title} →</div>
      <div className="mt-1 text-sm text-text-dim">{text}</div>
    </button>
  );
}

function QuestionCard({
  q,
  lang,
  open,
  onToggle,
  answer,
  onAnswer,
  starred,
  onStar,
  onPractise,
  onSpeak,
}: {
  q: InterviewQuestion;
  lang: 'th' | 'en';
  open: boolean;
  onToggle: () => void;
  answer: string;
  onAnswer: (t: string) => void;
  starred: boolean;
  onStar: () => void;
  onPractise: () => void;
  onSpeak: () => void;
}) {
  const fw = FRAMEWORKS[q.framework];
  const other = lang === 'th' ? q.q.en : q.q.th;
  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  return (
    <li className={clsx('rounded-2xl border bg-bg-card', open ? 'border-border-strong' : 'border-border')}>
      <div className="flex items-start gap-2 p-4">
        <button onClick={onToggle} aria-expanded={open} className="flex-1 min-w-0 text-left">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <Chip>{STAGE_LABEL[q.stage]}</Chip>
            <Chip>{THEME_LABEL[q.theme]}</Chip>
            {answer.trim() && <Chip tone="accent">เขียนแล้ว</Chip>}
          </div>
          <div className="text-text">{textOf(q.q, lang)}</div>
        </button>
        <button
          onClick={onStar}
          aria-pressed={starred}
          aria-label={starred ? 'เอาดาวออก' : 'ติดดาว'}
          className={clsx('shrink-0 text-xl leading-none px-1', starred ? 'text-accent-warm' : 'text-border-strong hover:text-text-dim')}
        >
          {starred ? '★' : '☆'}
        </button>
      </div>
      {open && (
        <div className="px-4 pb-5 space-y-4 text-sm">
          {other && <p className="text-text-dim -mt-2">{other}</p>}
          <div className="flex flex-wrap gap-2">
            <button className={btnSmall} onClick={onSpeak}>
              ฟังคำถาม
            </button>
            <button className={btnSmall} onClick={onPractise}>
              ฝึกพูดข้อนี้ →
            </button>
            <span className="text-xs text-text-dim self-center">ที่มา: {q.sources.map((s) => QUESTION_SOURCE_LABEL[s]).join(' · ')}</span>
          </div>

          {q.followUps.length > 0 && (
            <div>
              <div className="font-medium text-text">คำถามต่อที่เจอ</div>
              <ul className="mt-1 space-y-1 list-disc pl-5 text-text-dim">
                {q.followUps.map((f, i) => (
                  <li key={i}>{textOf(f, lang)}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="font-medium text-text mb-1.5">ข้อนี้น่าจะวัด</div>
            <CompetencyChips ids={q.measures} />
            <div className="mt-2 grid sm:grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-correct font-medium">สัญญาณดี</div>
                <ul className="mt-1 space-y-1 text-text-dim">
                  {q.measures.flatMap((m) => COMPETENCY_BY_ID[m].positive.slice(0, 2)).map((t) => (
                    <li key={t}>+ {t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs text-wrong font-medium">Red flag</div>
                <ul className="mt-1 space-y-1 text-text-dim">
                  {q.measures.flatMap((m) => COMPETENCY_BY_ID[m].redFlags.slice(0, 2)).map((t) => (
                    <li key={t}>− {t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-bg-card-hover p-4">
            <div className="font-medium text-text">โครงคำตอบ: {fw.name}</div>
            <ol className="mt-2 space-y-1 list-decimal pl-5">
              {fw.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="mt-3 text-xs font-medium text-text-dim">เลี่ยง</div>
            <ul className="mt-1 space-y-0.5 text-text-dim">
              {fw.pitfalls.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
            {q.tip && (
              <p className="mt-3">
                <span className="font-medium text-accent-warm">ข้อสังเกต: </span>
                {q.tip}
              </p>
            )}
            {fw.example && (
              <details className="mt-3">
                <summary className="cursor-pointer text-accent">ดูตัวอย่างคำตอบ (ตัวละครสมมติ)</summary>
                <p className="mt-2 text-text-dim italic leading-relaxed">{fw.example}</p>
              </details>
            )}
          </div>

          <label className="block">
            <span className="font-medium text-text">คำตอบของฉัน</span>
            <textarea
              value={answer}
              onChange={(e) => onAnswer(e.target.value)}
              rows={5}
              placeholder="เขียนเรื่องจริงของคุณตามโครงด้านบน — สั้น ๆ เป็นหัวข้อก็ได้"
              className="mt-1 block w-full rounded-xl border border-border bg-bg px-3 py-2 leading-relaxed"
            />
            <span className="text-xs text-text-dim">
              บันทึกอัตโนมัติ{words > 0 && ` · ${words} คำ · พูดราว ${Math.max(10, Math.round((words / 130) * 60))} วินาที`}
            </span>
          </label>
        </div>
      )}
    </li>
  );
}
