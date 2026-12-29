import type { ReactNode } from 'react';
import { AppHeader } from '@/shared/AppHeader';
import { ReadingPage, type TocGroup } from '@/shared/layout';
import type { Mode, TestId } from '../home/catalog';
import { PRO1_MEMORY, PRO1_PARTS, PRO1_SOURCE, pro1Line } from '@/pro1';
import { MOCK_PARTS, MOCK_SOURCE } from '@/mock';

// "About SIAP" — what the Thai Airways pilot aptitude assessment is, as far as
// public sources describe it. Every claim here comes from one of SOURCES; keep
// it that way (no invented cut-offs, weights or time limits). The Pro 1
// section is the one exception: it reports one candidate's account, labelled
// as such (`PRO1_SOURCE`).

const SOURCES = {
  lager: {
    label: 'Lager, Sorjonen & Melin (2024). Gender differences in operational and cognitive abilities. Frontiers in Psychology 15:1402645',
    url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1402645/full',
  },
  tg: {
    label: 'Thai Airways — TG Pilot Recruitment 2017 (คู่มือรับสมัครนักบิน)',
    url: 'https://engineer-tutor.com/wp-content/uploads/2017/02/TG-Pilot-Recruitment-2017-1.pdf',
  },
  siap: {
    label: 'SIAP — Scandinavian Institute of Aviation Psychology (siap.se)',
    url: 'https://www.siap.se/?lang=2',
  },
} as const;

type Practice = { id: TestId; label: string };

type SiapTest = {
  name: string;
  thai: string;
  stage: string;
  task: string;
  measures: string;
  practice: Practice[];
};

// Lager et al. 2024, section 2.2 (the battery used for LUSA / GAT candidates).
const BATTERY: SiapTest[] = [
  {
    name: 'Perceptual speed',
    thai: 'ความเร็วในการรับรู้',
    stage: 'ข้อเขียน',
    task: 'หาตัวเลขที่กำหนดในหน้าที่มีรูปอัดแน่น แล้วเขียนตัวอักษรที่อยู่ข้างตัวเลขนั้น',
    measures: 'ความเร็วและความแม่นยำในการค้นหาด้วยสายตา',
    practice: [{ id: 'perceptual-speed', label: 'Perceptual Speed' }],
  },
  {
    name: 'Memory retention',
    thai: 'ความจำ',
    stage: 'ข้อเขียน',
    task: 'อ่านเรื่องเกี่ยวกับเที่ยวบิน ทำงานคั่นอีกอย่าง 2 นาที แล้วตอบคำถามปรนัยเกี่ยวกับเรื่องที่อ่าน',
    measures: 'การจำรายละเอียดหลังมีสิ่งรบกวน',
    practice: [{ id: 'flight-memory', label: 'Flight Story Memory' }],
  },
  {
    name: 'Spatial ability',
    thai: 'มิติสัมพันธ์',
    stage: 'ข้อเขียน',
    task: 'พับรูป 3 มิติในใจตามแบบคลี่ 2 มิติ แล้วเลือกคำตอบจาก 4 ตัวเลือก',
    measures: 'การมองภาพและหมุนภาพในใจ (mental rotation)',
    practice: [
      { id: 'net-folding', label: 'Net Folding' },
      { id: 'rotated-block', label: 'Rotated Blocks' },
    ],
  },
  {
    name: 'Logical ability',
    thai: 'ตรรกะเชิงนามธรรม',
    stage: 'ข้อเขียน',
    task: 'หารูปที่ขาดไปในตารางเมทริกซ์ของภาพนามธรรม',
    measures: 'การหากฎและแก้ปัญหาเชิงนามธรรม',
    practice: [{ id: 'abstract-matrices', label: 'Abstract Matrices' }],
  },
  {
    name: 'Multitask (MU) · 330 วินาที',
    thai: 'ทำหลายงานพร้อมกัน',
    stage: 'คอมพิวเตอร์',
    task:
      'ทำ 5 งานพร้อมกัน: พล็อตพิกัดเมื่อไฟเปลี่ยนเป็นสีเขียว · เขียนตัวเลขบนลูกศรที่เลื่อนขึ้นลง · คิดเลขในกระดาษ · รายงานตำแหน่งเข็มด้วยเสียงแล้วกดปุ่ม · ตอบคำถามที่ได้ยิน ผู้สอบถูกสั่งให้ทำทุกงานเท่า ๆ กัน ไม่ละเลยงานใด',
    measures: 'การแบ่งความสนใจ การทำหลายอย่างพร้อมกัน และความเร็วการรับรู้',
    practice: [
      { id: 'siap-multitask', label: 'SIAP Multitask' },
      { id: 'dot-walking', label: 'Dot Walking' },
    ],
  },
  {
    name: 'Joystick test (MSA) · 300 วินาที',
    thai: 'บังคับจอยสติ๊ก',
    stage: 'คอมพิวเตอร์',
    task: 'ใช้จอยสติ๊กบังคับเข้าหาเป้าสีแดงหรือเขียว หลบสิ่งกีดขวางที่เคลื่อนที่ 3 ชิ้น และตอบคำถามที่ได้ยินไปพร้อมกัน',
    measures: 'มิติสัมพันธ์และการควบคุมด้วยมือ ขณะที่ความจำใช้งานถูกกดดันมากขึ้นเรื่อย ๆ',
    practice: [{ id: 'target-tracking', label: 'Target Tracking' }],
  },
];

// TG 2017 guide, step 6.1 — written-test areas beyond the research battery above.
const TG_WRITTEN_EXTRA: { area: string; thai: string; practice: Practice[] }[] = [
  { area: 'Instrument Reading', thai: 'อ่านเครื่องวัดการบิน', practice: [{ id: 'instrument-reading', label: 'Instrument Reading' }] },
  {
    area: 'Numerical Understanding',
    thai: 'ความเข้าใจตัวเลข',
    practice: [
      { id: 'number-series', label: 'Number Series' },
      { id: 'approximate-calculation', label: 'Approximate Calculation' },
    ],
  },
  { area: 'Technical Comprehension', thai: 'ความเข้าใจเชิงเทคนิค/กลไก', practice: [] },
];

const STUDENT_QUALIFICATIONS = [
  'สัญชาติไทย เพศชาย อายุไม่เกิน 30 ปี',
  'พ้นภาระทางทหาร',
  'จบปริญญาตรี',
  'TOEIC ตั้งแต่ 650 หรือ THAI TEP ตั้งแต่ 63',
  'สุขภาพแข็งแรง สายตาดี ส่วนสูงไม่ต่ำกว่า 165 ซม.',
  'ไม่มีประวัติอาชญากรรม',
];

const TG_STEPS: { title: string; detail: string }[] = [
  { title: 'สมัครออนไลน์และยืนยันตัวตน', detail: 'ได้เลขประจำตัวผู้สมัครใช้ตลอดกระบวนการ' },
  {
    title: 'Basic Knowledge Test',
    detail:
      'ข้อสอบความรู้ (คณิตศาสตร์ ตรรกะ วิทยาศาสตร์ เทคนิค ความรู้ทั่วไปและข้อมูลการบินไทย) และ Basic Aptitude Test (ความเร็วการรับรู้ มิติสัมพันธ์ ความจำ การคิดเชิงตรรกะ) ต้องผ่านจึงไปขั้นต่อไป',
  },
  { title: 'สัมภาษณ์', detail: 'โดยคณะกรรมการคัดเลือกนักบินของการบินไทย' },
  { title: 'ตรวจร่างกาย', detail: 'ที่สถาบันเวชศาสตร์การบิน กองทัพอากาศ' },
  { title: 'ยื่นเอกสาร', detail: 'ก่อนเข้าสอบ Pilot Aptitude Test' },
  {
    title: 'Pilot Aptitude Test โดย SIAP',
    detail: 'สอบ 3 ขั้น (ดูหัวข้อถัดไป) ผู้ที่ไม่ผ่านสมัครใหม่ได้เมื่อพ้น 3 ปี',
  },
  {
    title: 'Aviation Psychological Test',
    detail:
      'สอบจิตวิทยาการบินแบบกลุ่มและสัมภาษณ์โดยนักจิตวิทยาการแพทย์ ที่สถาบันเวชศาสตร์การบิน ตามข้อกำหนดของกรมการบินพลเรือนก่อนถือใบอนุญาตนักบินพาณิชย์',
  },
];

const SIAP_STAGES: { step: string; title: string; body: ReactNode }[] = [
  {
    step: '6.1',
    title: 'Written Test · สอบข้อเขียนแบบกลุ่ม',
    body: (
      <>
        <p>
          ใช้วัดทักษะพื้นฐานของงานนักบิน และใช้<strong className="font-medium text-text">คัดออก</strong> ครอบคลุม Technical
          Comprehension, Perceptual Speed and Accuracy, Instrument Reading, Logical Ability, Spatial Ability, Short Term Memory
          และ Numerical Understanding เป็นต้น
        </p>
        <p className="mt-2">ในตารางปี 2017 ขั้นนี้ใช้เวลาทั้งวัน (08:30–17:00)</p>
      </>
    ),
  },
  {
    step: '6.2',
    title: 'Teamwork Exercise · กิจกรรมกลุ่ม',
    body: (
      <p>
        กลุ่มละ 5–7 คน ได้รับโจทย์ให้แก้ร่วมกัน ผู้ประเมินดูความร่วมมือและทัศนคติต่อการทำงานเป็นทีม ความริเริ่ม ภาวะผู้นำ
        แรงจูงใจ การมุ่งสู่เป้าหมาย ความใส่ใจ การตัดสินใจ และการสื่อสาร
      </p>
    ),
  },
  {
    step: '6.3',
    title: 'Individual Examination · สอบรายบุคคล',
    body: (
      <>
        <p>
          <strong className="font-medium text-text">Computer Based Pilot Ability Test</strong> วัดทักษะเชิงปฏิบัติการ เช่น
          ความสามารถทำหลายอย่างพร้อมกัน (simultaneous capacity) ความทนต่อแรงกดดัน มิติสัมพันธ์ ความตื่นตัวและการเฝ้าระวัง
        </p>
        <p className="mt-2">
          <strong className="font-medium text-text">สัมภาษณ์กึ่งโครงสร้าง</strong> โดยนักจิตวิทยา 2 คน
          นักจิตวิทยารวบรวมประวัติและผลจากทุกขั้นไว้ก่อน แล้วใช้การสัมภาษณ์ประกอบเพื่อดูจุดแข็งและจุดอ่อนของผู้สมัครต่องานนักบิน
        </p>
      </>
    ),
  },
];

function Section({ id, title, kicker, children }: { id?: string; title: string; kicker?: string; children: ReactNode }) {
  return (
    <section id={id} className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-medium text-text">{title}</h2>
        {kicker && <p className="text-sm text-text-dim mt-1">{kicker}</p>}
      </div>
      {children}
    </section>
  );
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-bg-card border border-border p-5 md:p-6 ${className}`}>{children}</div>;
}

function PracticeLinks({ items, onSelect }: { items: Practice[]; onSelect: (id: TestId) => void }) {
  if (items.length === 0) return <span className="text-xs text-text-dim">ยังไม่มีในเว็บนี้</span>;
  return (
    <span className="flex flex-wrap gap-2">
      {items.map((p) => (
        <button
          key={p.id}
          onClick={() => onSelect(p.id)}
          className="rounded-full border border-border px-3 py-1 text-xs font-medium text-accent hover:border-accent transition-colors"
        >
          ฝึก {p.label} →
        </button>
      ))}
    </span>
  );
}

function SourceNote({ src }: { src: keyof typeof SOURCES }) {
  return (
    <a href={SOURCES[src].url} target="_blank" rel="noreferrer" className="text-xs text-text-dim underline underline-offset-4 hover:text-accent">
      ที่มา: {src === 'lager' ? 'Lager et al. 2024' : src === 'tg' ? 'คู่มือ TG 2017' : 'siap.se'}
    </a>
  );
}

const TOC: TocGroup[] = [
  {
    label: 'SIAP และการบินไทย',
    items: [
      { id: 'intro', label: 'SIAP คือใคร' },
      { id: 'tg-process', label: 'ขั้นตอนคัดเลือกของการบินไทย' },
      { id: 'three-steps', label: 'Pilot Aptitude Test 3 ขั้น' },
    ],
  },
  {
    label: 'ข้อสอบ',
    items: [
      { id: 'what-each', label: 'แต่ละแบบทดสอบวัดอะไร' },
      { id: 'pro1-review', label: 'Pro 1 จากรีวิวผู้สอบ' },
      { id: 'mock-files', label: 'รูปแบบจากไฟล์ข้อสอบเก่า' },
      { id: 'scores', label: 'คะแนนและเกณฑ์ผ่าน' },
    ],
  },
  {
    label: 'เตรียมตัว',
    items: [
      { id: 'research', label: 'งานวิจัยพบอะไร' },
      { id: 'prepare', label: 'ควรเตรียมตัวอย่างไร' },
      { id: 'refs', label: 'แหล่งอ้างอิง' },
    ],
  },
];

export function SiapPage({ onHome, onSelect, onNav }: { onHome: () => void; onSelect: (id: TestId) => void; onNav: (m: Mode) => void }) {
  return (
    <div className="min-h-full bg-bg">
      <AppHeader section="aptitude" onNav={onNav} subtitle="เกี่ยวกับ SIAP" />

      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-20">
        <button onClick={onHome} className="mb-6 text-sm text-text-dim hover:text-accent">
          ← แบบทดสอบความถนัด
        </button>
        <ReadingPage title="SIAP คือใคร และสอบอะไรบ้าง" toc={TOC} className="text-text-dim">
        {/* ── Intro ────────────────────────────────────────────────── */}
        <section id="intro" className="space-y-4">
          <p>
            <strong className="font-medium text-text">SIAP (Scandinavian Institute of Aviation Psychology)</strong>{' '}
            เป็นสถาบันจิตวิทยาการบินจากสวีเดน ทำงานประเมินและคัดเลือกบุคลากรการบิน มีทีมนักจิตวิทยาและที่ปรึกษาเฉพาะทางราว 12 คน
            ให้บริการคัดเลือกนักบินให้สายการบิน ทั้งนักบินที่มีใบอนุญาตแล้วและนักบินฝึกหัด (ab initio) และให้โรงเรียนการบิน
          </p>
          <p>
            ชุดแบบทดสอบของ SIAP ใช้คัดเลือกนักบินพาณิชย์ในสวีเดนมาตั้งแต่ทศวรรษ 1950 ตอนนั้น SIAP สร้างชุดแรกให้ Scandinavian
            Airlines (SAS) ปัจจุบัน Lund University School of Aviation ใช้ SIAP คัดเลือกนักเรียนการบินทุกปี
          </p>
          <p>
            การบินไทยว่าจ้างทีมนักวิทยาศาสตร์พฤติกรรมและนักจิตวิทยาจาก SIAP ประเมินความเหมาะสมของผู้สมัครนักบิน
            ตามข้อกำหนดสากลที่นักบินสายการบินต้องผ่านการทดสอบความถนัดและจิตวิทยาการบิน
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <SourceNote src="siap" />
            <SourceNote src="lager" />
            <SourceNote src="tg" />
          </div>
        </section>

        {/* ── TG process ───────────────────────────────────────────── */}
        <Section id="tg-process" title="ขั้นตอนคัดเลือกนักบินฝึกหัดของการบินไทย" kicker="ตามประกาศรับสมัคร Student Pilot ปี 2017">
          <Card className="border-accent-warm/40">
            <p className="text-sm">
              ข้อมูลส่วนนี้มาจากประกาศปี 2017 คุณสมบัติและขั้นตอนของรอบปัจจุบันอาจไม่เหมือนเดิม ให้ยึดประกาศล่าสุดของการบินไทยเป็นหลัก
            </p>
          </Card>

          <Card>
            <h3 className="font-medium text-text">คุณสมบัติผู้สมัคร (ปี 2017)</h3>
            <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm list-disc pl-5">
              {STUDENT_QUALIFICATIONS.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </Card>

          <ol className="space-y-3">
            {TG_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="shrink-0 w-8 h-8 rounded-full border border-border bg-bg-card flex items-center justify-center text-sm font-medium text-text tabular-nums">
                  {i + 1}
                </span>
                <div className="pt-1">
                  <div className="font-medium text-text">{s.title}</div>
                  <div className="text-sm">{s.detail}</div>
                </div>
              </li>
            ))}
          </ol>
          <p className="text-sm">
            ก่อนเริ่มฝึกบิน คณะกรรมการคัดเลือกพิจารณาผลทั้งหมดอีกครั้ง <SourceNote src="tg" />
          </p>
        </Section>

        {/* ── SIAP stages ──────────────────────────────────────────── */}
        <Section id="three-steps" title="Pilot Aptitude Test ของ SIAP: 3 ขั้น" kicker="ขั้นที่ 6 ของกระบวนการ">
          <div className="space-y-3">
            {SIAP_STAGES.map((s) => (
              <Card key={s.step}>
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-medium text-accent tabular-nums">ขั้น {s.step}</span>
                  <h3 className="font-medium text-text">{s.title}</h3>
                </div>
                <div className="mt-2 text-sm">{s.body}</div>
              </Card>
            ))}
          </div>
          <SourceNote src="tg" />
        </Section>

        {/* ── Battery ──────────────────────────────────────────────── */}
        <Section id="what-each"
          title="แต่ละแบบทดสอบวัดอะไร"
          kicker="จากงานวิจัยที่ใช้ข้อมูลผู้สมัครจริงของ SIAP 2,743 คน (สวีเดน ปี 2009–2019)"
        >
          <div className="space-y-3">
            {BATTERY.map((t) => (
              <Card key={t.name}>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-medium text-text">{t.name}</h3>
                  <span className="text-sm">{t.thai}</span>
                  <span className="ml-auto rounded-full border border-border px-2 py-px text-[11px]">{t.stage}</span>
                </div>
                <p className="mt-2 text-sm">
                  <span className="text-text">ทำอะไร:</span> {t.task}
                </p>
                <p className="mt-1 text-sm">
                  <span className="text-text">วัด:</span> {t.measures}
                </p>
                <div className="mt-3">
                  <PracticeLinks items={t.practice} onSelect={onSelect} />
                </div>
              </Card>
            ))}
          </div>
          <SourceNote src="lager" />

          <Card>
            <h3 className="font-medium text-text">ข้อเขียนของการบินไทยยังมีหัวข้อเหล่านี้ด้วย</h3>
            <ul className="mt-3 space-y-3">
              {TG_WRITTEN_EXTRA.map((x) => (
                <li key={x.area} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                  <span className="text-text">{x.area}</span>
                  <span>{x.thai}</span>
                  <span className="ml-auto">
                    <PracticeLinks items={x.practice} onSelect={onSelect} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs">
              แบบทดสอบอื่นในเว็บนี้ (เช่น Rotation, Hidden Figures, Block Counting) ฝึกทักษะพื้นฐานกลุ่มเดียวกัน
              แต่ไม่มีแหล่งข้อมูลยืนยันว่ารูปแบบตรงกับข้อสอบจริง
            </p>
          </Card>
        </Section>

        {/* ── Pro 1 from a candidate ──────────────────────────────── */}
        <Section id="pro1-review"
          title="Pro 1 จากรีวิวผู้สอบจริง"
          kicker="ผู้สอบที่ผ่านเป็นนักบินแล้วเล่าโครงสร้างข้อสอบรอบล่าสุด (สอบบนคอมพิวเตอร์ มีผู้คุมสอบ)"
        >
          <Card>
            <p className="text-sm">
              ข้อสอบมี 7 พาร์ท บวกช่วงพูดคั่น ทำทีละพาร์ท แต่ละพาร์ทจับเวลาของตัวเอง สอบบนคอมพิวเตอร์จึงไม่ต้องฝนกระดาษคำตอบ
              ผู้สอบบอกว่าส่วนใหญ่ทำทัน ยกเว้น Shape Scanning กับ Deviation และพาร์ทที่ยากที่สุดคือ Shape Scanning กับ 3D Cube
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-text-dim">
                  <tr className="border-b border-border">
                    <th className="py-2 pr-3 font-normal">#</th>
                    <th className="py-2 pr-3 font-normal">พาร์ท</th>
                    <th className="py-2 pr-3 font-normal">ข้อ · เวลา</th>
                    <th className="py-2 pr-3 font-normal">ผู้สอบเล่าว่า</th>
                    <th className="py-2 font-normal">หมวดของ SIAP</th>
                  </tr>
                </thead>
                <tbody>
                  {PRO1_PARTS.map((p) => (
                    <tr key={p.id} className="border-b border-border last:border-0 align-top">
                      <td className="py-2.5 pr-3 tabular-nums text-text-dim">{p.order}</td>
                      <td className="py-2.5 pr-3">
                        <div className="text-text">{p.title}</div>
                        <div className="text-xs">{p.thai}</div>
                        <button onClick={() => onSelect(p.testId)} className="mt-1 text-xs font-medium text-accent hover:underline">
                          ฝึก →
                        </button>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                        {p.id === 'memory-passage' ? `อ่าน 3:30 · ตอบ ${p.items} ข้อ` : pro1Line(p)}
                      </td>
                      <td className="py-2.5 pr-3">{p.review}</td>
                      <td className="py-2.5 text-xs">{p.siap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm">
              ระหว่างพาร์ทความจำ ผู้คุมสอบพูดคั่นค่อนข้างนาน แล้วแจกกระดาษประมาณค่า {PRO1_MEMORY.approxItems} ข้อ (เวลาเหลือเยอะ)
              และมีคำถามไม่คิดคะแนนว่าเวลาอ่านพอหรือไม่
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => onSelect('pro1-sim')}
                className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white hover:opacity-90"
              >
                จำลองสอบ Pro 1 ทั้งชุด →
              </button>
              <button
                onClick={() => onSelect('pro1-approximation')}
                className="rounded-full border border-border px-3 py-1 text-xs font-medium text-accent hover:border-accent"
              >
                ฝึก Approximation →
              </button>
            </div>
          </Card>
          <Card>
            <h3 className="font-medium text-text">เทียบกับแบตเตอรี SIAP</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>• <span className="text-text">Box Folding</span> ตรงกับแบบทดสอบมิติสัมพันธ์ของ SIAP ที่ให้พับแบบคลี่ 2 มิติเป็น 3 มิติ และมี 4 ตัวเลือก</li>
              <li>• <span className="text-text">Memory Passage</span> ตรงกับ Memory retention ของ SIAP: อ่าน แล้วทำงานคั่น แล้วตอบปรนัย</li>
              <li>• <span className="text-text">Shape Scanning และ Deviation</span> อยู่ในกลุ่ม Perceptual speed: หาและเทียบรายละเอียดภายใต้เวลาบีบ</li>
              <li>• <span className="text-text">Series Picture</span> อยู่ในกลุ่มเหตุผลเชิงนามธรรม เช่นเดียวกับ matrices</li>
              <li>• <span className="text-text">Number Series และประมาณค่า</span> ตรงกับหัวข้อ Numerical understanding ในคู่มือ TG</li>
              <li>• <span className="text-text">3D Spatial</span> รีวิวไม่ได้บอกรูปแบบละเอียด แต่ไฟล์ข้อสอบเก่ามีพาร์ทลูกบาศก์ 3×3×3 แบ่ง 3 ชิ้น 14 ข้อ เท่ากันพอดี และตรงกับคำว่า &ldquo;รูปหมุนเยอะ ไม่เหมือนที่ฝึก&rdquo; จำลองสอบจึงใช้รูปแบบนี้ (แบบเทียบลูกเต๋าเดิมยังฝึกได้ในชื่อ &ldquo;· ชุดเดิม&rdquo;)</li>
              <li>• <span className="text-text">Shape Scanning</span> ทำเป็นภาพรูปทรงตามตัวอย่างหน้ากระดาษจริง 50 ข้อใน 6 นาที (รีวิวบอก 40 ข้อ แบบฝึกจึงบีบกว่าเล็กน้อย) พิมพ์ตัวอักษรตอบ เลือกฝึกได้ 3 แบบ: แถบภาพละ 10 ข้อ, แผ่นเต็ม 50 ข้อ หรือเลือก 1 ใน 5</li>
              <li>• <span className="text-text">Deviation</span> ตอบเป็นสเกล A–E ตามแบบสอบบนคอมพิวเตอร์ (A = ไม่มีจุดผิด … E = ผิด 4 จุดขึ้นไป) หรือสเกลกระดาษ A–F ห้ามข้าม ห้ามย้อน ห้ามทด</li>
            </ul>
            <p className="mt-4 text-xs">
              {PRO1_SOURCE} รอบอื่นอาจต่างออกไป ผู้สอบคนเดียวกันบอกว่าบางพาร์ทง่ายกว่าที่ฝึกมา จึงไม่ควรจำโจทย์
              แต่ให้คุ้นกับรูปแบบและจังหวะเวลา
            </p>
          </Card>
        </Section>

        {/* ── Past mock-file formats ─────────────────────────────── */}
        <Section id="mock-files"
          title="รูปแบบจากไฟล์ข้อสอบเก่า"
          kicker="ไฟล์ Mock ที่ผู้สอบเคยใช้เตรียมตัว มี 4 พาร์ทที่รูปแบบต่างจากแบบฝึกเดิมในเว็บนี้"
        >
          <Card>
            <p className="text-sm">
              เว็บนี้เลียนแบบเฉพาะรูปแบบ จำนวนข้อ และเวลา ทุกข้อสร้างใหม่ด้วยโปรแกรม ไม่ได้คัดลอกโจทย์หรือรูปจากไฟล์
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-text-dim">
                  <tr className="border-b border-border">
                    <th className="py-2 pr-3 font-normal">พาร์ท</th>
                    <th className="py-2 pr-3 font-normal">ข้อ · เวลา</th>
                    <th className="py-2 pr-3 font-normal">รูปแบบ</th>
                    <th className="py-2 font-normal">หมวดของ SIAP</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_PARTS.map((p) => (
                    <tr key={p.id} className="border-b border-border last:border-0 align-top">
                      <td className="py-2.5 pr-3">
                        <div className="text-text">{p.title}</div>
                        <div className="text-xs">{p.thai}</div>
                        <button onClick={() => onSelect(p.testId)} className="mt-1 text-xs font-medium text-accent hover:underline">
                          ฝึก →
                        </button>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">{pro1Line(p)}</td>
                      <td className="py-2.5 pr-3">{p.format}</td>
                      <td className="py-2.5 text-xs">{p.siap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card>
            <h3 className="font-medium text-text">เทียบกับแบตเตอรี SIAP</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>• <span className="text-text">Solid Nets</span> คือการพับ 2 มิติเป็น 3 มิติแบบเดียวกับ SIAP แต่มีทรงหลายแบบ ไม่ใช่แค่ลูกบาศก์</li>
              <li>• <span className="text-text">3D Spatial</span> รวมการหมุนในใจกับการประกอบชิ้นส่วน 3 มิติ สีตามชั้นช่วยตรวจคำตอบ (นับสีแต่ละชั้นให้ได้ 9)</li>
              <li>• <span className="text-text">Jigsaw</span> ใกล้กับแบบทดสอบประกอบรูป 2 มิติของ SIAP ต่างตรงที่ชิ้นส่วนพลิกได้และมีเส้นโค้ง</li>
              <li>• <span className="text-text">Similarity</span> อยู่ในกลุ่ม Perceptual speed: เทียบรายละเอียดเล็ก ๆ ให้เร็ว ประมาณ 5 วินาทีต่อข้อ</li>
            </ul>
          </Card>
          <Card>
            <h3 className="font-medium text-text">แบบฝึกเพิ่มจากตัวอย่างแบบฝึกออนไลน์</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>• <span className="text-text">Scan Similarity Matching</span> หาคู่รูปที่เหมือนกันระหว่างสองกลุ่ม 20 คู่ใน 3 นาที อยู่ในกลุ่ม Perceptual speed</li>
              <li>• <span className="text-text">Cube Assembly · Painted</span> ลูกบาศก์ทาสีผิวนอกแล้วตัด 3 ชิ้น ภาพหมุนได้ทุกมุม อยู่ในกลุ่ม Spatial ability (หมุนในใจ + ประกอบ)</li>
            </ul>
            <p className="mt-4 text-xs">รูปแบบจากแบบฝึกออนไลน์ที่ส่งมาเป็นตัวอย่าง ทุกข้อสร้างใหม่ ไม่ใช่ข้อมูลทางการ</p>
            <p className="mt-4 text-xs">{MOCK_SOURCE} ไฟล์ Mock เป็นการคาดเดาของผู้ทำแบบฝึก ข้อสอบจริงอาจต่างออกไป</p>
          </Card>
        </Section>

        {/* ── Scoring ──────────────────────────────────────────────── */}
        <Section id="scores" title="คะแนนและเกณฑ์ผ่าน" kicker="สิ่งที่แหล่งข้อมูลบอก และสิ่งที่ไม่มีใครเปิดเผย">
          <Card>
            <ul className="space-y-2.5 text-sm list-disc pl-5">
              <li>
                ข้อเขียนเป็นด่าน<strong className="font-medium text-text">คัดออก</strong> ต้องผ่านจึงไปขั้นต่อไป{' '}
                <SourceNote src="tg" />
              </li>
              <li>
                ในงานวิจัย คะแนนแต่ละแบบทดสอบถูกแปลงเป็นคะแนนมาตรฐาน (ค่าเฉลี่ย 0, SD 1) ภายในข้อสอบแต่ละเวอร์ชัน คือเทียบกับผู้สอบคนอื่น
                ไม่ได้ใช้คะแนนดิบตายตัว <SourceNote src="lager" />
              </li>
              <li>
                การตัดสินสุดท้ายรวมทุกอย่าง: ผลสอบทุกขั้น ประวัติ และการสัมภาษณ์ โดยนักจิตวิทยา <SourceNote src="tg" />
              </li>
              <li>
                <strong className="font-medium text-text">ไม่มีแหล่งใดเปิดเผยคะแนนตัดผ่าน น้ำหนักคะแนน หรือเวลาสอบของแต่ละชุด</strong>{' '}
                เว็บนี้จึงไม่อ้างเกณฑ์ผ่านใด ๆ เวลาในโหมดจำลองสอบเป็นค่าประมาณสำหรับฝึก ส่วนการหักคะแนนเมื่อตอบผิดมีไว้ฝึกตัดสินใจว่าจะเดาหรือเว้น
                ไม่ได้ยืนยันว่าข้อสอบจริงคิดคะแนนแบบนี้
              </li>
            </ul>
          </Card>
        </Section>

        {/* ── Research findings ────────────────────────────────────── */}
        <Section id="research" title="งานวิจัยพบอะไร" kicker="Lager, Sorjonen & Melin (2024)">
          <Card>
            <ul className="space-y-2.5 text-sm list-disc pl-5">
              <li>ผู้สมัคร 2,743 คน อายุ 18–48 ปี ชาย 84.8% หญิง 15.2%</li>
              <li>
                ค่าเฉลี่ยของผู้ชายสูงกว่าในมิติสัมพันธ์ ความจำ เมทริกซ์ multitask และจอยสติ๊ก ส่วนผู้หญิงสูงกว่าใน perceptual speed
              </li>
              <li>
                ความต่างส่วนใหญ่<strong className="font-medium text-text">เล็กมาก</strong> (Cohen&apos;s d ราว 0.1–0.3) ยกเว้นจอยสติ๊กที่ต่างมาก (d ≈ 1.3)
                ค่าเฉลี่ยของกลุ่มบอกอะไรเกี่ยวกับคนคนหนึ่งได้น้อย
              </li>
              <li>คะแนนของทุกแบบทดสอบมีความสัมพันธ์กันอย่างมีนัยสำคัญ</li>
            </ul>
          </Card>
        </Section>

        {/* ── Advice ───────────────────────────────────────────────── */}
        <Section id="prepare" title="ควรเตรียมตัวอย่างไร">
          <Card>
            <p className="text-sm">คู่มือการบินไทยปี 2017 เขียนไว้ว่า:</p>
            <blockquote className="mt-3 border-l-2 border-accent pl-4 text-sm text-text">
              ไม่จำเป็นและไม่แนะนำให้เตรียมตัวหรือฝึกข้อสอบความถนัดอย่างหนัก เพราะข้อสอบจะไม่ออกซ้ำในแบบเดิมหรือคล้ายเดิม
              การเตรียมตัวอาจทำให้ผลแย่ลงด้วยซ้ำ การเตรียมตัวที่ดีที่สุดคือฝึกภาษาอังกฤษให้ดี และเข้าสอบด้วยทัศนคติที่ดี
            </blockquote>
            <p className="mt-2 text-xs">(ถอดความจากหัวข้อ Recommendation) <SourceNote src="tg" /></p>
          </Card>
          <Card>
            <h3 className="font-medium text-text">ใช้เว็บนี้ให้ได้ประโยชน์</h3>
            <ul className="mt-3 space-y-2 text-sm list-disc pl-5">
              <li>ใช้ทำความคุ้นกับรูปแบบและคำสั่ง จะได้ไม่เสียเวลาหรือตื่นเต้นในห้องสอบ ไม่ต้องท่องโจทย์ เพราะโจทย์สุ่มใหม่ทุกครั้งอยู่แล้ว</li>
              <li>ฝึกสั้น ๆ แต่สม่ำเสมอ ดีกว่าฝึกหนักครั้งเดียว</li>
              <li>ลองโหมดจำลองสอบเพื่อฝึกคุมเวลาและตัดสินใจว่าจะเว้นข้อไหน</li>
              <li>สำหรับงานพร้อมกันหลายอย่าง ฝึกกระจายความสนใจให้ทุกงาน อย่าทุ่มให้งานเดียว</li>
              <li>ฝึกภาษาอังกฤษ พักผ่อนให้พอ และไปสอบด้วยใจที่พร้อม</li>
            </ul>
          </Card>
        </Section>

        {/* ── Sources ──────────────────────────────────────────────── */}
        <Section id="refs" title="แหล่งอ้างอิง">
          <ul className="space-y-2 text-sm">
            {Object.values(SOURCES).map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-4 break-words">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <div>
          <button
            onClick={onHome}
            className="rounded-xl bg-accent px-5 py-2.5 font-medium text-white hover:bg-[#0b4fbf] transition-colors"
          >
            ← กลับไปฝึก
          </button>
        </div>
        </ReadingPage>
      </main>
    </div>
  );
}
