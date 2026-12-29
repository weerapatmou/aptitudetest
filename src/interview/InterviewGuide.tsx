import clsx from 'clsx';
import { useEffect, useState, type ReactNode } from 'react';
import { InPageLink, scrollToId } from '@/shared/inPage';
import { DoDont, Kicker, ReadingPage, type TocGroup } from '@/shared/layout';
import { COMPETENCIES } from './data/competencies';
import { GROUP_DONTS, GROUP_DOS, GROUP_FORMATS, PHRASES } from './data/groupExercise';
import {
  CAPTAIN_ITEMS,
  CHAPTERS,
  INPUTS,
  PACE,
  PATTERNS,
  PRINCIPLES,
  REFLECTION_EXAMPLE,
  SHORT,
  STAGES_BY_COMPETENCY,
  STAGE_SHORT,
  topCompetencies,
  type StageChapterData,
} from './data/guide';
import { RESEARCH_SOURCES, SOURCE_KIND_LABEL, type ResearchSourceId, type SourceKind } from './data/sources';
import { AIRBUS_BOEING, HAZARDOUS_ATTITUDES, TG_FACTS } from './data/tgFacts';
import { takeGuideTarget, useGuideRead } from './store';
import { InterviewShell, Card, Chip, CompetencyChips, Segmented, btnPrimary, btnSecondary, type Nav } from './ui';

// The research page, laid out as the journey a candidate goes through: one
// picture of how the rounds connect, three principles, a chapter per round
// (what happens → what they look at → do / don't → practise), a toolkit for
// any round, then reference. Every claim keeps its source chip.

const TOC: TocGroup[] = [
  {
    label: 'ภาพรวม',
    items: [
      { id: 'overview', label: 'ทุกอย่างเชื่อมกันอย่างไร' },
      { id: 'principles', label: 'หลัก 3 ข้อ' },
    ],
  },
  { label: 'ตามรอบ', items: CHAPTERS.map((c) => ({ id: c.id, label: `${c.step}. ${c.title}` })) },
  {
    label: 'เครื่องมือและอ้างอิง',
    items: [
      { id: 'toolkit', label: 'ชุดเครื่องมือตอบ' },
      { id: 'competencies', label: '10 มิติที่ถูกประเมิน' },
      { id: 'tg', label: 'ข้อมูลการบินไทย' },
      { id: 'sources', label: 'แหล่งที่มา' },
    ],
  },
];

/** Chapters the reader can tick as read. */
const READABLE = ['overview', 'principles', 'pro2', 'pro3', 'captain', 'toolkit'];

function Src({ ids }: { ids: ResearchSourceId[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1 align-middle ml-1">
      {ids.map((id) => (
        <InPageLink
          key={id}
          to={`src-${id}`}
          title={RESEARCH_SOURCES[id].label}
          className="text-[11px] leading-5 rounded-full border border-border px-1.5 text-text-dim hover:text-accent hover:border-accent/40"
        >
          {SHORT[id]}
        </InPageLink>
      ))}
    </span>
  );
}

export function InterviewGuide({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [read, setRead] = useGuideRead();
  const toggleRead = (id: string) => setRead((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));
  const done = READABLE.filter((id) => read.includes(id)).length;

  // Opened from another page at a chapter ("อ่านในคู่มือ →").
  useEffect(() => {
    const target = takeGuideTarget();
    if (target) requestAnimationFrame(() => scrollToId(target));
  }, []);

  return (
    <InterviewShell current="interview-guide" title="คู่มือ: เขาวัดอะไร" onHome={onHome} onNav={onNav} wide>
      <ReadingPage
        title="สัมภาษณ์นักบินฝึกหัด: เขาดูอะไร"
        lead="อ่านจากบนลงล่างตามลำดับที่คุณจะเจอ: ภาพรวม → หลัก 3 ข้อ → ทีละรอบ แต่ละบทจบด้วยปุ่มไปฝึกต่อ"
        meta={
          <span className="tabular-nums">
            อ่านแล้ว {done}/{READABLE.length} บท
          </span>
        }
        mascot="think"
        toc={TOC}
        read={read}
      >
        <p className="-mt-6 rounded-2xl border border-border bg-bg-card px-4 py-3 text-sm text-text-dim leading-relaxed">
          SIAP และการบินไทยไม่เผยแพร่เกณฑ์ให้คะแนนหรือคะแนนผ่าน หน้านี้รวมสิ่งที่ SIAP บอกว่าดู งานวิจัย และประสบการณ์ผู้สอบ
          ป้ายเล็กท้ายข้อบอกที่มา กดเพื่อดูลิงก์ท้ายหน้า ข้อที่มาจากผู้สอบเล่าคือประสบการณ์ของคนหนึ่งคนในปีหนึ่ง ไม่ใช่กฎ
        </p>

        {/* 1 · Overview */}
        <Chapter id="overview" kicker="เริ่มที่นี่" title="ทุกอย่างเชื่อมกันอย่างไร" read={read} onToggleRead={toggleRead}>
          <p>
            นักจิต SIAP ไม่ได้เริ่มจากศูนย์ ก่อนคุยกับคุณใน Pro 3 เขามีข้อมูลทุกขั้นอยู่ในมือแล้ว
            <Src ids={['tg2017', 'siapNo']} />
          </p>
          <Flow />
          <p className="text-lg font-medium text-text leading-relaxed">“เขาดูว่าทุกอย่างที่รู้เกี่ยวกับคุณ สอดคล้องกันไหม”</p>
          <p className="text-text-dim">นี่คือเส้นด้ายที่ร้อยทุกรอบเข้าด้วยกัน สิ่งที่ทำในกลุ่ม เขียนในฟอร์ม และตอบในห้อง ต้องเล่าเรื่องคนคนเดียวกัน</p>
          <ol className="grid sm:grid-cols-3 gap-3">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <InPageLink
                  to={c.id}
                  className="flex h-full items-start gap-3 rounded-2xl border border-border bg-bg-card p-4 hover:border-accent transition-colors"
                >
                  <span className="w-7 h-7 shrink-0 rounded-full border-2 border-accent text-accent text-sm font-medium flex items-center justify-center tabular-nums">
                    {c.step}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-text leading-snug">{c.title}</span>
                    <span className="block text-xs text-text-dim mt-0.5">อ่านบทนี้ ↓</span>
                  </span>
                </InPageLink>
              </li>
            ))}
          </ol>
          <p className="text-sm text-text-dim">
            ลำดับรอบเรียงตามหน้าแผนเตรียมตัว อาจต่างกันในแต่ละปี ไม่ผ่านขั้น SIAP แล้วต้องเว้น 3 ปีก่อนสมัครใหม่ (TG 2017) และประกาศปี 2026
            ระบุว่าผู้ไม่ผ่าน Pro 3 ปี 2025 สมัครปี 2026 ไม่ได้ ตรวจเงื่อนไขปีของคุณในประกาศรับสมัคร
            <Src ids={['tg2017', 'tg2026']} />
          </p>
        </Chapter>

        {/* 2 · Principles */}
        <Chapter id="principles" kicker="จำแค่ 3 ข้อ" title="หลัก 3 ข้อที่ใช้ได้ทุกรอบ" read={read} onToggleRead={toggleRead}>
          <ol className="space-y-4">
            {PRINCIPLES.map((p, i) => (
              <li key={p.id} className="rounded-2xl border border-border bg-bg-card p-5 md:p-6">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-2xl text-accent tabular-nums">{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-medium text-text leading-snug">{p.title}</h3>
                    <p className="mt-1 text-[15px] text-text-dim">{p.line}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 text-[15px] leading-relaxed">
                  {p.points.map((pt) => (
                    <li key={pt.text} className="flex gap-2">
                      <span className="text-text-dim shrink-0" aria-hidden>
                        •
                      </span>
                      <span>
                        {pt.text}
                        <Src ids={pt.src} />
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Chapter>

        {/* 3 · One chapter per round */}
        {CHAPTERS.map((c) => (
          <StageChapter key={c.id} c={c} onNav={onNav} read={read} onToggleRead={toggleRead}>
            {c.id === 'pro2' && <Pro2Details />}
            {c.id === 'pro3' && <Pro3Details onNav={onNav} />}
            {c.id === 'captain' && <CaptainDetails />}
          </StageChapter>
        ))}

        {/* 4 · Toolkit */}
        <Chapter id="toolkit" kicker="ใช้ได้ทุกรอบ" title="ชุดเครื่องมือตอบ" read={read} onToggleRead={toggleRead}>
          <p>เลือกประเภทคำถาม แล้วเทียบคำตอบของคุณกับสัญญาณผ่าน / ไม่ผ่าน ใช้คู่กับคลังคำถาม</p>
          <PatternPicker />
          <h3 className="pt-4 font-display text-xl font-medium text-text">PACE: ท้วงคนที่อาวุโสกว่าเป็นขั้น</h3>
          <p className="text-[15px] text-text-dim">
            ใช้กับโจทย์อย่าง “กัปตันดื่มเหล้าก่อนบิน” “คำสั่งที่ผิดกฎ” “เพื่อนร่วมงานทำผิดขั้นตอน”
            <Src ids={['faa', 'iata']} />
          </p>
          <ol className="grid sm:grid-cols-4 gap-2">
            {PACE.map((p, i) => (
              <li key={p.step} className="rounded-2xl border border-border bg-bg-card p-4">
                <div className="text-xs text-text-dim tabular-nums">ขั้น {i + 1}</div>
                <div className="font-medium text-text">{p.step}</div>
                <div className="text-sm text-accent">{p.thai}</div>
                <div className="mt-2 text-sm text-text-dim leading-relaxed">{p.line}</div>
              </li>
            ))}
          </ol>
          <h3 className="pt-4 font-display text-xl font-medium text-text">ทัศนคติอันตราย 5 แบบ</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-[15px] border-collapse">
              <thead>
                <tr className="text-left text-sm text-text-dim border-b border-border">
                  <th className="py-2 pr-3 font-normal">ทัศนคติ</th>
                  <th className="py-2 pr-3 font-normal">ความคิด</th>
                  <th className="py-2 font-normal">ทางแก้</th>
                </tr>
              </thead>
              <tbody>
                {HAZARDOUS_ATTITUDES.map((h) => (
                  <tr key={h.name} className="border-b border-border align-top">
                    <td className="py-2.5 pr-3 font-medium">{h.name}</td>
                    <td className="py-2.5 pr-3">{h.thought}</td>
                    <td className="py-2.5">{h.antidote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Chapter>

        {/* 5 · Reference */}
        <section id="competencies" className="space-y-4">
          <Kicker>อ้างอิง</Kicker>
          <h2 className="font-display text-2xl md:text-3xl font-medium text-text">10 มิติที่น่าจะถูกประเมิน</h2>
          <p className="text-[15px] text-text-dim">
            SIAP ไม่เผยแพร่เกณฑ์ให้คะแนน มิติเหล่านี้สรุปจากคำอธิบายของ SIAP, EASA, IATA/ICAO และงานวิจัย ป้ายรอบนับจากคำถามในคลังที่วัดมิตินั้น
          </p>
          <div className="space-y-2">
            {COMPETENCIES.map((c) => (
              <details key={c.id} className="group rounded-2xl bg-bg-card border border-border">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 p-4 md:px-5">
                  <span className="min-w-0">
                    <span className="block font-medium text-text">{c.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-text-dim">
                      {c.en}
                      {(STAGES_BY_COMPETENCY[c.id] ?? []).map((s) => (
                        <Chip key={s}>{STAGE_SHORT[s]}</Chip>
                      ))}
                    </span>
                  </span>
                  <span className="text-text-dim group-open:rotate-90 transition-transform" aria-hidden>
                    ›
                  </span>
                </summary>
                <div className="px-4 md:px-5 pb-5 space-y-3">
                  <p className="text-[15px] leading-relaxed">{c.looksFor}</p>
                  <DoDont dos={c.positive} donts={c.redFlags} doLabel="สัญญาณดี" dontLabel="Red flag" />
                  <p className="text-xs text-text-dim">
                    {c.anchor}
                    <Src ids={c.sources as ResearchSourceId[]} />
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>

        <section id="tg" className="space-y-4">
          <h2 className="font-display text-2xl md:text-3xl font-medium text-text">ข้อมูลการบินไทยพื้นฐาน</h2>
          <p className="text-[15px] text-text-dim">ข้อมูลที่ไม่ค่อยเปลี่ยน ตรวจกับเว็บการบินไทยอีกครั้งก่อนสอบ</p>
          <Card>
            <dl className="grid sm:grid-cols-[120px_1fr] gap-x-4 gap-y-2 text-[15px]">
              {TG_FACTS.map((f) => (
                <div key={f.label} className="contents">
                  <dt className="text-text-dim">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-[15px] border-collapse">
              <thead>
                <tr className="text-left text-sm text-text-dim border-b border-border">
                  <th className="py-2 pr-3 font-normal" />
                  <th className="py-2 pr-3 font-normal">Airbus</th>
                  <th className="py-2 font-normal">Boeing</th>
                </tr>
              </thead>
              <tbody>
                {AIRBUS_BOEING.map((r) => (
                  <tr key={r.topic} className="border-b border-border align-top">
                    <td className="py-2.5 pr-3 text-text-dim">{r.topic}</td>
                    <td className="py-2.5 pr-3">{r.airbus}</td>
                    <td className="py-2.5">{r.boeing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[15px]">
            ข้อมูลที่เปลี่ยนบ่อยและต้องหาล่าสุดเอง อยู่ในเช็กลิสต์ของ{' '}
            <button className="text-accent underline underline-offset-4" onClick={() => onNav('interview-prep')}>
              แผนเตรียมตัว
            </button>
          </p>
        </section>

        <section id="sources" className="space-y-4">
          <h2 className="font-display text-2xl md:text-3xl font-medium text-text">แหล่งที่มา</h2>
          <Sources />
        </section>
      </ReadingPage>
    </InterviewShell>
  );
}

// ── page parts ───────────────────────────────────────────────────────────────

function Chapter({
  id,
  kicker,
  title,
  read,
  onToggleRead,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  read: string[];
  onToggleRead: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <section id={id} className="space-y-5">
      <div>
        <Kicker>{kicker}</Kicker>
        <h2 className="mt-1 font-display text-2xl md:text-3xl font-medium text-text leading-tight">{title}</h2>
      </div>
      {children}
      <ReadMark done={read.includes(id)} onClick={() => onToggleRead(id)} />
    </section>
  );
}

function ReadMark({ done, onClick }: { done: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={done}
      className={clsx(
        'inline-flex items-center gap-2 rounded-xl border px-3 h-9 text-sm transition-colors',
        done ? 'border-correct/40 text-correct' : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
      )}
    >
      <span aria-hidden>{done ? '✓' : '○'}</span>
      {done ? 'อ่านบทนี้แล้ว' : 'ทำเครื่องหมายว่าอ่านแล้ว'}
    </button>
  );
}

/** Everything that reaches the psychologist before Pro 3, then the captains. */
function Flow() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-6">
      <div className="grid md:grid-cols-[1fr_auto_1.1fr] items-center gap-3 md:gap-5">
        <ul className="grid grid-cols-2 gap-2">
          {INPUTS.map((x) => (
            <li key={x.label} className="rounded-xl border border-border bg-bg px-3 py-2.5">
              <div className="text-[15px] font-medium text-text leading-snug">{x.label}</div>
              <div className="text-xs text-text-dim">{x.note}</div>
            </li>
          ))}
        </ul>
        <div className="text-center text-2xl text-accent leading-none" aria-hidden>
          <span className="md:hidden">↓</span>
          <span className="hidden md:inline">→</span>
        </div>
        <div className="space-y-2">
          <div className="rounded-xl border-2 border-accent bg-bg-card px-4 py-3">
            <div className="text-xs text-accent font-medium">Pro 3</div>
            <div className="font-medium text-text">นักจิต SIAP อ่านครบก่อนคุย</div>
            <div className="text-sm text-text-dim leading-relaxed">แล้วซักหา “ชิ้นส่วนที่ขาด” และจุดที่ไม่ตรงกัน</div>
          </div>
          <div className="text-center text-accent leading-none" aria-hidden>
            ↓
          </div>
          <div className="rounded-xl border border-border bg-bg px-4 py-3">
            <div className="text-xs text-text-dim">รอบกัปตัน</div>
            <div className="text-[15px] text-text leading-snug">กัปตันการบินไทยดูตัวคน การสื่อสาร และความนิ่งเมื่อถูกกดดัน</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StageChapter({
  c,
  onNav,
  read,
  onToggleRead,
  children,
}: {
  c: StageChapterData;
  onNav: Nav;
  read: string[];
  onToggleRead: (id: string) => void;
  children: ReactNode;
}) {
  const [dos, donts] = c.id === 'pro2' ? [GROUP_DOS, GROUP_DONTS] : [c.dos, c.donts];
  return (
    <Chapter id={c.id} kicker={`รอบที่ ${c.step} จาก ${CHAPTERS.length}`} title={c.title} read={read} onToggleRead={onToggleRead}>
      <Step n="ก" title="เกิดอะไรขึ้น">
        <p>
          {c.what.text}
          <Src ids={c.what.src} />
        </p>
      </Step>
      <Step n="ข" title="เขาดูอะไร">
        <div className="space-y-3">
          {c.assess.map((q) => (
            <blockquote key={q.text} className="border-l-2 border-accent pl-4 text-[15px] leading-relaxed">
              {q.text}
              <Src ids={q.src} />
            </blockquote>
          ))}
          <div>
            <div className="text-xs text-text-dim mb-1.5">มิติที่คำถามรอบนี้ในคลังวัดบ่อยที่สุด</div>
            <CompetencyChips ids={topCompetencies(c.id)} />
          </div>
        </div>
      </Step>
      <Step n="ค" title="ควรทำ / ไม่ควรทำ">
        <DoDont dos={dos} donts={donts} />
        <p className="text-xs text-text-dim">
          ที่มา
          <Src ids={c.doSrc} />
        </p>
      </Step>
      {children}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-bg-card-hover p-4">
        <span className="text-sm text-text-dim w-full sm:w-auto">ไปฝึกรอบนี้</span>
        <button className={btnPrimary} onClick={() => onNav(c.primary.mode)}>
          {c.primary.label} →
        </button>
        {c.secondary.map((s) => (
          <button key={s.label} className={btnSecondary} onClick={() => onNav(s.mode)}>
            {s.label}
          </button>
        ))}
      </div>
    </Chapter>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className="space-y-2.5">
      <h3 className="flex items-center gap-2 text-base font-medium text-text">
        <span className="w-6 h-6 rounded-full bg-accent/10 text-accent text-xs flex items-center justify-center" aria-hidden>
          {n}
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border border-border bg-bg-card">
      <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3 md:px-5 text-[15px] font-medium text-text">
        {title}
        <span className="text-text-dim group-open:rotate-90 transition-transform" aria-hidden>
          ›
        </span>
      </summary>
      <div className="px-4 md:px-5 pb-5 text-[15px] leading-relaxed space-y-3">{children}</div>
    </details>
  );
}

function Pro2Details() {
  return (
    <div className="space-y-2">
      <More title="รูปแบบโจทย์ที่เคยมีรายงาน">
        <ul className="space-y-2">
          {GROUP_FORMATS.map((f) => (
            <li key={f.name}>
              <span className="font-medium">{f.name}</span> — {f.note} <Chip>{f.src}</Chip>
            </li>
          ))}
        </ul>
      </More>
      <More title="ประโยคภาษาอังกฤษใช้ในกลุ่ม">
        <div className="grid sm:grid-cols-2 gap-3">
          {PHRASES.map((p) => (
            <div key={p.phase} className="rounded-xl border border-border bg-bg p-3">
              <div className="text-sm font-medium">
                {p.phase} <span className="text-text-dim font-normal">· {p.thai}</span>
              </div>
              <ul className="mt-1.5 space-y-1 text-sm text-text-dim">
                {p.lines.map((l) => (
                  <li key={l}>“{l}”</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </More>
    </div>
  );
}

function Pro3Details({ onNav }: { onNav: Nav }) {
  return (
    <div className="space-y-2">
      <More title="ถามความรู้สึกหลังทำข้อสอบ">
        <p>
          ผู้สอบผ่าน 2 คนถูกถามหลัง multitask และหลัง joystick ว่าทำได้อย่างไร เขาดูว่าคุณ <b className="font-medium">ประเมินตัวเองได้ตรง</b>{' '}
          กับผลจริงไหม (ผลอยู่ในมือเขาแล้ว) มีกลยุทธ์อะไร และรับมือกับความผิดพลาดอย่างไร
          <Src ids={['friends', 'tg2017']} />
        </p>
        <p>ตัวอย่างการบอกตรง ๆ: {REFLECTION_EXAMPLE}</p>
        <p className="text-text-dim">ผู้สอบคนหนึ่งตอบคำถามปากเปล่าผิด 2 ข้อแล้วแก้ในรอบถัดไป ยังผ่าน: การรู้ตัวและแก้เร็วสำคัญกว่าการไม่พลาดเลย</p>
      </More>
      <More title="ฟอร์มกับความสอดคล้อง">
        <p>
          ความไม่สอดคล้องระหว่างฟอร์ม ใบสมัคร แบบทดสอบบุคลิกภาพ พฤติกรรมในกลุ่ม และคำตอบในห้อง คือสิ่งที่นักจิตจะซักต่อ เช่น เขียนว่าเป็น introvert
          แต่พูดมากที่สุดในกลุ่ม หรือบอกว่าทำงานเป็นทีมเก่งแต่ทุกเรื่องที่เล่าทำคนเดียว
          <Src ids={['siapNo', 'friends', 'gordon']} />
        </p>
        <p>
          เป็น introvert ไม่ใช่ข้อเสีย ความมั่นคงทางอารมณ์สำคัญกว่าการเป็นคนเปิดเผย สิ่งที่ต้องแสดงคือคุณพูดเมื่อจำเป็น และอธิบายได้ว่าทำอย่างไรให้ตัวเองพูด
          <Src ids={['neo', 'eaap']} />
        </p>
        <button className={btnSecondary} onClick={() => onNav('interview-form')}>
          ลองเขียนฟอร์มแล้วฝึกถูกซัก →
        </button>
      </More>
      <More title="ทำไมสัมภาษณ์มีน้ำหนัก">
        <p>
          EASA กำหนดให้ประเมินนักบินก่อนจ้างครอบคลุมความสามารถทางความคิด บุคลิกภาพ การทำงานร่วมกับผู้อื่น และการรับมือความกดดัน
          <Src ids={['easa']} />
        </p>
        <p>
          คะแนนประเมินของนักจิตสัมพันธ์กับความสำเร็จในการฝึกพอ ๆ กับชุดแบบทดสอบ (r = .54 ใน Wingestad) และงานของ SIAP สวีเดนเองก็พบผลคล้ายกัน
          <Src ids={['wingestad', 'lager2024', 'lager2026']} />
        </p>
      </More>
    </div>
  );
}

function CaptainDetails() {
  return (
    <More title="ประเภทคำถามที่ผู้สอบเคยเจอ">
      <ul className="space-y-2">
        {CAPTAIN_ITEMS.map((it) => (
          <li key={it.text} className="flex gap-2">
            <span className="text-text-dim shrink-0" aria-hidden>
              •
            </span>
            <span>
              {it.text}
              <Src ids={it.src} />
            </span>
          </li>
        ))}
      </ul>
    </More>
  );
}

function PatternPicker() {
  const [i, setI] = useState(0);
  const p = PATTERNS[i]!;
  return (
    <div className="space-y-3">
      <Segmented label="ประเภทคำถาม" value={i} onChange={setI} options={PATTERNS.map((x, k) => ({ value: k, label: x.short }))} />
      <div className="text-[15px] font-medium text-text">{p.type}</div>
      <DoDont dos={p.pass} donts={p.fail} doLabel="ผ่าน" dontLabel="ไม่ผ่าน" />
    </div>
  );
}

function Sources() {
  const byKind = (k: SourceKind) =>
    (Object.entries(RESEARCH_SOURCES) as [ResearchSourceId, (typeof RESEARCH_SOURCES)[ResearchSourceId]][]).filter(([, s]) => s.kind === k);
  return (
    <div className="space-y-5">
      {(['official', 'academic', 'firsthand', 'secondhand'] as const).map((k) => (
        <div key={k}>
          <div className="text-sm font-medium">{SOURCE_KIND_LABEL[k]}</div>
          <ul className="mt-1.5 space-y-1 text-sm">
            {byKind(k).map(([id, s]) => (
              <li key={id} id={`src-${id}`} data-anchor>
                <span className="text-text-dim">[{SHORT[id]}]</span>{' '}
                {'url' in s && s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-accent break-words">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
