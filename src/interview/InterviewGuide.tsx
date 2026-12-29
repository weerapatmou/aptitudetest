import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Mascot } from '@/shared/brand/Mascot';
import { InPageLink } from '@/shared/inPage';
import { COMPETENCIES } from './data/competencies';
import { GROUP_DONTS, GROUP_DOS, GROUP_FORMATS, PHRASES } from './data/groupExercise';
import { RESEARCH_SOURCES, SOURCE_KIND_LABEL, type ResearchSourceId, type SourceKind } from './data/sources';
import { AIRBUS_BOEING, CHECK_BEFORE_EXAM, HAZARDOUS_ATTITUDES, TG_FACTS } from './data/tgFacts';
import { InterviewShell, Card, Chip, Section, btnSecondary, type Nav } from './ui';

// The research page: what SIAP and the captains assess, and which answers
// pass or fail. Every claim carries a source chip; candidate accounts are
// labelled as such. SIAP publishes no rubric or pass mark.

const SHORT: Record<ResearchSourceId, string> = {
  tg2017: 'TG 2017',
  tg2026: 'TG 2026',
  siapSe: 'siap.se',
  siapNo: 'siap.no',
  easa: 'EASA',
  iata: 'IATA',
  faa: 'FAA',
  gordon: 'Gordon',
  lager2024: 'Lager 2024',
  lager2026: 'Lager 2026',
  eaap: 'EAAP',
  dlr: 'DLR',
  gap: 'GAP',
  wingestad: 'Wingestad',
  neo: 'NEO-PI-R',
  bloggang2011: 'บล็อก 2011',
  bloggang2007: 'บล็อก 2007',
  pantip: 'Pantip',
  friends: 'ผู้สอบผ่าน 2 คน',
  form: 'ฟอร์มจริง',
  sheet: 'ชีทผู้สอบ',
  tutorferry: 'Tutor Ferry',
  lemon8: 'Lemon8',
  pilotest: 'Pilotest',
};

function Src({ ids }: { ids: ResearchSourceId[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1 align-middle ml-1">
      {ids.map((id) => (
        <InPageLink key={id} to={`src-${id}`} className="text-[11px] leading-5 rounded-full border border-border px-1.5 text-text-dim hover:text-accent hover:border-accent/40">
          {SHORT[id]}
        </InPageLink>
      ))}
    </span>
  );
}

const TOC: { id: string; label: string }[] = [
  { id: 'summary', label: 'สรุป 8 ข้อ' },
  { id: 'process', label: 'ขั้นตอนสัมภาษณ์' },
  { id: 'siap', label: 'SIAP บอกว่าวัดอะไร' },
  { id: 'competencies', label: '10 มิติที่ถูกประเมิน' },
  { id: 'patterns', label: 'คำตอบแบบผ่าน / ไม่ผ่าน' },
  { id: 'group', label: 'กิจกรรมกลุ่ม Pro 2' },
  { id: 'reflection', label: 'ถามความรู้สึกหลังทำข้อสอบ' },
  { id: 'safety', label: 'ทัศนคติอันตราย + PACE' },
  { id: 'form', label: 'ฟอร์มกับความสอดคล้อง' },
  { id: 'captain', label: 'รอบกัปตัน' },
  { id: 'tg', label: 'ข้อมูลการบินไทย' },
  { id: 'limits', label: 'สิ่งที่ไม่มีใครรู้' },
  { id: 'sources', label: 'แหล่งที่มา' },
];

const SUMMARY: { text: string; src: ResearchSourceId[] }[] = [
  { text: 'ตอบตามจริง SIAP บอกเองว่าการ “faking good” หรือตอบตามภาพนักบินในอุดมคติ “ไม่ใช่การเริ่มต้นที่ดี” โปรไฟล์ที่ดีเกินจริงคือสัญญาณเตือน', src: ['siapNo'] },
  { text: 'นักจิตอ่านผลทุกขั้นก่อนหน้า (Pro 1, Pro 2, ฟอร์ม, บุคลิกภาพ) ก่อนคุยกับคุณ สัมภาษณ์คือการหา “ชิ้นส่วนที่ขาด” และดูว่าทุกอย่างสอดคล้องกันไหม', src: ['tg2017', 'siapNo'] },
  { text: 'เขามองทั้งตัวคน: คุณผ่านประสบการณ์ในอดีตมาอย่างไร เรียนรู้อะไร และรูปแบบเดิมจะซ้ำในการฝึกบินไหม', src: ['gordon'] },
  { text: 'ในกิจกรรมกลุ่ม การร่วมมือสำคัญกว่าการนำ งานวิจัย DLR พบว่ามิติ cooperation เป็นตัวเดียวที่ทำนายผลการฝึกได้', src: ['dlr', 'tg2017'] },
  { text: 'เรื่องที่เล่าต้องเป็นเรื่องจริงที่เฉพาะเจาะจง: สถานการณ์ → คุณทำอะไร → ผล → เรียนรู้อะไร → ใช้กับงานนักบินอย่างไร', src: ['iata', 'easa'] },
  { text: 'จุดอ่อนและความล้มเหลวต้องจริง ยอมรับส่วนของตัวเอง ไม่โทษคนอื่น และมีสิ่งที่ทำต่อหลังจากนั้น', src: ['siapNo', 'gordon'] },
  { text: 'โจทย์ความปลอดภัย: ตอบตาม SOP/กฎก่อนเสมอ แล้วสื่อสารเป็นขั้น (PACE) ไม่เงียบ ไม่ทำเกินหน้าที่', src: ['faa', 'iata'] },
  { text: 'รอบกัปตันมีทั้งคำถามจิตใจ บุคลิก และโจทย์คิดเลข/ความจำแบบปากเปล่า บางคนเจอการกดดันโดยตั้งใจ ให้นิ่ง สุภาพ และขอ recheck ได้', src: ['bloggang2011', 'pantip', 'sheet'] },
];

const PATTERNS: { type: string; pass: string[]; fail: string[] }[] = [
  {
    type: 'ทำไมอยากเป็นนักบิน / ทำไมการบินไทย',
    pass: ['เหตุการณ์จริงที่เป็นจุดเริ่ม + สิ่งที่ทำไปแล้วเพื่อเตรียมตัว', 'รู้ข้อเสียของอาชีพและบอกได้ว่ารับมืออย่างไร', 'เหตุผลเลือก TG ที่เฉพาะ เช่น เส้นทาง ฝูงบิน การฝึก ไม่ใช่แค่ “สายการบินแห่งชาติ”'],
    fail: ['เงิน สวัสดิการ ความเท่', '“ชอบมาตั้งแต่เด็ก” โดยไม่มีอะไรต่อ', 'ท่องมาและยาวเกิน'],
  },
  {
    type: 'จุดอ่อน / ความล้มเหลว',
    pass: ['จุดอ่อนจริงที่มีผลจริง แต่ไม่ใช่สิ่งที่ขัดกับงานนักบินโดยไม่มีวิธีแก้', 'ยอมรับส่วนของตัวเองตรง ๆ', 'บอกสิ่งที่เปลี่ยนไปแล้ว พร้อมตัวอย่างหลังจากนั้น'],
    fail: ['“เป็นคน perfectionist” แบบจุดแข็งปลอมตัว', 'โทษอาจารย์ หัวหน้า เพื่อน หรือโชค', '“ไม่เคยล้มเหลว”'],
  },
  {
    type: 'ความขัดแย้ง / คนที่ไม่ชอบ / คนที่ค้านคุณ',
    pass: ['แยกพฤติกรรมออกจากตัวคน และพูดถึงเขาอย่างให้เกียรติ', 'เข้าใจมุมของอีกฝ่าย', 'ลงมือแก้: คุยตรง ฟัง หาข้อตกลง และผลที่เกิด'],
    fail: ['ด่าหรือดูถูกคนอื่น', 'หนีปัญหาหรือรอให้คนอื่นแก้', '“ไม่เคยขัดแย้งกับใคร”'],
  },
  {
    type: 'ความเครียด / ความกดดัน',
    pass: ['ยอมรับว่าเครียดได้ พร้อมสัญญาณที่รู้ตัว', 'วิธีรับมือที่ใช้ได้จริงทั้งระยะสั้นและยาว', 'ตัวอย่างที่ยังทำงานได้ดีภายใต้ความกดดัน'],
    fail: ['“ไม่เคยเครียด”', 'วิธีรับมือที่เสี่ยง เช่น ดื่ม', 'อารมณ์ขึ้นเมื่อถูกถามจี้'],
  },
  {
    type: 'โจทย์สถานการณ์ (กัปตันเมา, ครอบครัวป่วยก่อนบิน, คำสั่งผิดกฎ)',
    pass: ['ความปลอดภัยและกฎมาก่อน', 'สื่อสารเป็นขั้น: ถาม → เตือน → ท้วง → หยุด (PACE)', 'รายงานตามช่องทาง และประกาศตัวว่าไม่พร้อมบินเมื่อไม่ fit'],
    fail: ['เงียบเพราะเกรงใจ', 'ทำเกินหน้าที่หรือฮีโร่', 'ยอมละเมิดกฎเพื่อตรงเวลา'],
  },
  {
    type: 'คำถามกดดัน / ดูถูก (“ภาษาอังกฤษคุณแย่”, “เด็กเส้นหรือเปล่า”)',
    pass: ['นิ่ง สุภาพ ยอมรับส่วนที่จริง', 'บอกสิ่งที่กำลังทำเพื่อพัฒนา', 'ไม่เอาเรื่องส่วนตัว'],
    fail: ['เถียง ป้องกันตัว ประชด', 'เสียความมั่นใจจนตอบข้อต่อไปไม่ได้', 'ยอมรับทุกอย่างจนดูไม่มีจุดยืน'],
  },
];

export function InterviewGuide({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const byKind = (k: SourceKind) => (Object.entries(RESEARCH_SOURCES) as [ResearchSourceId, (typeof RESEARCH_SOURCES)[ResearchSourceId]][]).filter(([, s]) => s.kind === k);

  return (
    <InterviewShell current="interview-guide" title="คู่มือ: เขาวัดอะไร" onHome={onHome} onNav={onNav} wide>
      <div className="grid lg:grid-cols-[200px_1fr] gap-10">
        <nav className="hidden lg:block" aria-label="สารบัญ">
          <ol className="sticky top-32 space-y-1.5 text-sm">
            {TOC.map((t) => (
              <li key={t.id}>
                <InPageLink to={t.id} className="text-text-dim hover:text-accent">
                  {t.label}
                </InPageLink>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 max-w-3xl space-y-14">
          <div className="flex items-start gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight">สัมภาษณ์นักบินฝึกหัด: เขาวัดอะไร และตอบแบบไหนผ่าน</h1>
              <p className="mt-3 text-text-dim leading-relaxed">
                รวบรวมจากเอกสารของการบินไทยและ SIAP, กฎ EASA/IATA, งานวิจัยการคัดเลือกนักบิน และประสบการณ์ผู้สอบ แต่ละข้อมีป้ายบอกที่มา กดเพื่อไปดูลิงก์ท้ายหน้า
                ข้อที่มาจากผู้สอบเล่าเองคือประสบการณ์ของคนหนึ่งคนในปีหนึ่ง ไม่ใช่กฎ
              </p>
            </div>
            <div className="hidden sm:block shrink-0">
              <Mascot pose="think" size={96} />
            </div>
          </div>

          <Section id="summary" title="สรุป 8 ข้อที่ควรจำ">
            <ol className="space-y-3">
              {SUMMARY.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-display text-accent tabular-nums w-5 shrink-0">{i + 1}</span>
                  <span className="leading-relaxed">
                    {s.text}
                    <Src ids={s.src} />
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="process" title="ขั้นตอนสัมภาษณ์" kicker="ลำดับและรูปแบบจากเอกสาร TG และผู้สอบ อาจต่างกันในแต่ละปี">
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <div className="font-medium">รอบกัปตัน</div>
                <p className="mt-2 text-sm text-text-dim leading-relaxed">
                  กัปตันการบินไทย 2–3 คน ภาษาไทยปนอังกฤษ ถามประวัติ แรงจูงใจ และสถานการณ์ มีโจทย์คิดเลข/ความจำปากเปล่า บรรยายภาพเป็นภาษาอังกฤษ และบางครั้งกดดันโดยตั้งใจ
                  <Src ids={['bloggang2011', 'pantip', 'sheet', 'tutorferry']} />
                </p>
              </Card>
              <Card>
                <div className="font-medium">Pro 2 · กิจกรรมกลุ่ม</div>
                <p className="mt-2 text-sm text-text-dim leading-relaxed">
                  กลุ่ม 4–6 คนแก้โจทย์ร่วมกันเป็นภาษาอังกฤษ นักจิตสังเกต แล้วถามสั้น ๆ หลังจบ (ใครช่วยมากที่สุด คุณมีบทบาทอะไร ทำใหม่จะทำอะไรต่าง) จากนั้นเขียนฟอร์มประวัติ
                  <Src ids={['tg2017', 'bloggang2011', 'form', 'friends']} />
                </p>
              </Card>
              <Card>
                <div className="font-medium">Pro 3 · นักจิตวิทยา</div>
                <p className="mt-2 text-sm text-text-dim leading-relaxed">
                  ทำ multitask / joystick แล้วถามความรู้สึก จากนั้นสัมภาษณ์กึ่งโครงสร้างเป็นภาษาอังกฤษกับนักจิต SIAP ซักทุกข้อในฟอร์ม ผู้สอบผ่าน 2 คนเล่าว่าบรรยากาศเป็นกันเองแต่ถามลึก
                  <Src ids={['tg2017', 'friends', 'siapNo']} />
                </p>
              </Card>
            </div>
            <p className="text-sm text-text-dim">
              ไม่ผ่านขั้น SIAP แล้วต้องเว้น 3 ปีก่อนสมัครใหม่ (TG 2017) และประกาศปี 2026 ระบุว่าผู้ไม่ผ่าน Pro 3 ปี 2025 สมัครปี 2026 ไม่ได้ ตรวจเงื่อนไขปีของคุณในประกาศรับสมัคร
              <Src ids={['tg2017', 'tg2026']} />
            </p>
          </Section>

          <Section id="siap" title="SIAP บอกว่าวัดอะไร">
            <Card className="space-y-4">
              <Quote src={['tg2017', 'siapSe']}>
                Pro 2 ประเมิน Cooperation/Teamwork, Initiative, Leadership, Drive/Motivation, Goal orientation, Attentiveness, Decision making และ Communication
              </Quote>
              <Quote src={['tg2017']}>
                Pro 3 เป็นสัมภาษณ์กึ่งโครงสร้างโดยนักจิตวิทยา ซึ่ง “has collected all biographical information and results from all the previous steps” ก่อนเริ่ม
              </Quote>
              <Quote src={['siapNo']}>
                “Be honest… Faking good or answering according to some image of an ideal pilot is not a promising start.” ผู้สมัครเป็นคนเติม “the missing pieces and the glue”
              </Quote>
              <Quote src={['siapNo']}>
                หัวข้อสัมภาษณ์: ประวัติชีวิตและการตัดสินใจสำคัญ แรงจูงใจ พฤติกรรมเมื่อเครียด การทำงานเป็นทีม ค่านิยม ภาวะผู้นำ ความสนใจนอกงาน แอลกอฮอล์ ยาเสพติด และประวัติอาชญากรรม
              </Quote>
              <Quote src={['easa']}>
                EASA กำหนดให้ประเมินนักบินก่อนจ้างครอบคลุมความสามารถทางความคิด บุคลิกภาพ การทำงานร่วมกับผู้อื่น และการรับมือความกดดัน
              </Quote>
            </Card>
            <p className="text-sm text-text-dim leading-relaxed">
              หลักฐานว่าสัมภาษณ์มีน้ำหนัก: คะแนนประเมินของนักจิตสัมพันธ์กับความสำเร็จในการฝึกพอ ๆ กับชุดแบบทดสอบ (r = .54 ใน Wingestad) และงานของ SIAP สวีเดนเองก็พบผลคล้ายกัน
              <Src ids={['wingestad', 'lager2024', 'lager2026']} />
            </p>
          </Section>

          <Section id="competencies" title="10 มิติที่น่าจะถูกประเมิน" kicker="SIAP ไม่เผยแพร่เกณฑ์ให้คะแนน มิติเหล่านี้สรุปจากคำอธิบายของ SIAP, EASA, IATA/ICAO และงานวิจัย">
            <div className="space-y-3">
              {COMPETENCIES.map((c) => (
                <details key={c.id} className="group rounded-2xl bg-bg-card border border-border p-5">
                  <summary className="cursor-pointer list-none flex items-baseline justify-between gap-3">
                    <span>
                      <span className="font-medium">{c.name}</span>
                      <span className="ml-2 text-sm text-text-dim">{c.en}</span>
                    </span>
                    <span className="text-text-dim text-sm group-open:rotate-90 transition-transform">›</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed">{c.looksFor}</p>
                  <div className="mt-3 grid sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium text-correct">สัญญาณดี</div>
                      <ul className="mt-1 space-y-1">
                        {c.positive.map((p) => (
                          <li key={p}>+ {p}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-medium text-wrong">Red flag</div>
                      <ul className="mt-1 space-y-1">
                        {c.redFlags.map((p) => (
                          <li key={p}>− {p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-text-dim">
                    {c.anchor}
                    <Src ids={c.sources as ResearchSourceId[]} />
                  </p>
                </details>
              ))}
            </div>
          </Section>

          <Section id="patterns" title="คำตอบแบบผ่าน / ไม่ผ่าน" kicker="สรุปจากสัญญาณข้างบน ใช้เช็กคำตอบของตัวเองในคลังคำถาม">
            <div className="space-y-3">
              {PATTERNS.map((p) => (
                <Card key={p.type}>
                  <div className="font-medium">{p.type}</div>
                  <div className="mt-3 grid sm:grid-cols-2 gap-4 text-sm">
                    <ul className="space-y-1">
                      {p.pass.map((x) => (
                        <li key={x} className="flex gap-2">
                          <span className="text-correct">✓</span>
                          {x}
                        </li>
                      ))}
                    </ul>
                    <ul className="space-y-1">
                      {p.fail.map((x) => (
                        <li key={x} className="flex gap-2">
                          <span className="text-wrong">✗</span>
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              ))}
            </div>
          </Section>

          <Section id="group" title="กิจกรรมกลุ่ม Pro 2" kicker="ผู้สอบผ่านปี 2011: “คำตอบสุดท้ายถูกหรือผิดไม่สำคัญเท่าวิธีที่กลุ่มไปถึง”">
            <div className="grid sm:grid-cols-2 gap-4">
              <Card>
                <div className="font-medium text-correct">ควรทำ</div>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                  {GROUP_DOS.map((d) => (
                    <li key={d}>+ {d}</li>
                  ))}
                </ul>
              </Card>
              <Card>
                <div className="font-medium text-wrong">ไม่ควรทำ</div>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                  {GROUP_DONTS.map((d) => (
                    <li key={d}>− {d}</li>
                  ))}
                </ul>
              </Card>
            </div>
            <p className="text-sm text-text-dim">
              <Src ids={['dlr', 'tg2017', 'bloggang2011', 'pantip', 'sheet']} />
            </p>
            <div>
              <div className="font-medium">รูปแบบโจทย์ที่เคยมีรายงาน</div>
              <ul className="mt-2 space-y-2 text-sm">
                {GROUP_FORMATS.map((f) => (
                  <li key={f.name}>
                    <span className="font-medium">{f.name}</span> — {f.note} <Chip>{f.src}</Chip>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-medium">ประโยคใช้ในกลุ่ม</div>
              <div className="mt-2 grid sm:grid-cols-2 gap-3">
                {PHRASES.map((p) => (
                  <Card key={p.phase} className="!p-4">
                    <div className="text-sm font-medium">
                      {p.phase} <span className="text-text-dim font-normal">· {p.thai}</span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-sm text-text-dim">
                      {p.lines.map((l) => (
                        <li key={l}>“{l}”</li>
                      ))}
                    </ul>
                  </Card>
                ))}
              </div>
            </div>
          </Section>

          <Section id="reflection" title="ถามความรู้สึกหลังทำข้อสอบ" kicker="ผู้สอบผ่าน 2 คนถูกถามหลัง multitask และหลัง joystick ว่าทำได้อย่างไร">
            <Card className="space-y-3 text-sm leading-relaxed">
              <p>
                เขาดูว่าคุณ <b>ประเมินตัวเองได้ตรง</b> กับผลจริงไหม (ผลอยู่ในมือเขาแล้ว) มีกลยุทธ์อะไร และรับมือกับความผิดพลาดอย่างไร
                <Src ids={['friends', 'tg2017']} />
              </p>
              <ul className="space-y-1">
                <li>✓ บอกตรง ๆ ว่าส่วนไหนทำได้ ส่วนไหนพลาด เช่น “I lost the tracking when the audio questions came, then I prioritised the stick again.”</li>
                <li>✓ บอกกลยุทธ์ เช่น ใช้ joystick เป็นงานหลัก ฟังคำถามเสียงเป็นงานรอง</li>
                <li>✓ บอกสิ่งที่จะทำต่างถ้าได้ทำอีก</li>
                <li>✗ “ทำได้ดีมาก” ทั้งที่พลาดเยอะ หรือ “แย่มาก” จนดูขาดความมั่นใจ</li>
                <li>✗ โทษอุปกรณ์ เสียง หรือคำอธิบาย</li>
              </ul>
              <p className="text-text-dim">ผู้สอบคนหนึ่งตอบคำถามปากเปล่าผิด 2 ข้อแล้วแก้ในรอบถัดไป ยังผ่าน: การรู้ตัวและแก้เร็วสำคัญกว่าการไม่พลาดเลย</p>
            </Card>
          </Section>

          <Section id="safety" title="ทัศนคติอันตราย 5 แบบ + PACE" kicker="กรอบที่ใช้ตอบโจทย์สถานการณ์และคำถามเรื่องกฎ">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm border-collapse">
                <thead>
                  <tr className="text-left text-text-dim border-b border-border">
                    <th className="py-2 pr-3 font-normal">ทัศนคติ</th>
                    <th className="py-2 pr-3 font-normal">ความคิด</th>
                    <th className="py-2 font-normal">ทางแก้</th>
                  </tr>
                </thead>
                <tbody>
                  {HAZARDOUS_ATTITUDES.map((h) => (
                    <tr key={h.name} className="border-b border-border">
                      <td className="py-2 pr-3 font-medium">{h.name}</td>
                      <td className="py-2 pr-3">{h.thought}</td>
                      <td className="py-2">{h.antidote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Card className="text-sm leading-relaxed">
              <div className="font-medium">PACE: ท้วงคนที่อาวุโสกว่าเป็นขั้น</div>
              <ol className="mt-2 space-y-1">
                <li><b>Probe</b> — ถามให้เข้าใจ: “Captain, could you confirm our altitude clearance?”</li>
                <li><b>Alert</b> — บอกสิ่งที่เห็น: “I think we are 500 feet above our cleared altitude.”</li>
                <li><b>Challenge</b> — ท้วงตรง ๆ: “Captain, we must descend now.”</li>
                <li><b>Emergency</b> — ลงมือ/ยกระดับตาม SOP เมื่อความปลอดภัยอยู่ในอันตราย</li>
              </ol>
              <p className="mt-2 text-text-dim">
                ใช้กับโจทย์อย่าง “กัปตันดื่มเหล้าก่อนบิน” “คำสั่งที่ผิดกฎ” “เพื่อนร่วมงานทำผิดขั้นตอน”
                <Src ids={['faa', 'iata']} />
              </p>
            </Card>
          </Section>

          <Section id="form" title="ฟอร์มกับความสอดคล้อง" kicker="นักจิตอ่านฟอร์ม ผลข้อสอบ และพฤติกรรมในกลุ่มก่อนคุยกับคุณ">
            <Card className="text-sm leading-relaxed space-y-2">
              <p>
                ความไม่สอดคล้องระหว่างฟอร์ม ใบสมัคร แบบทดสอบบุคลิกภาพ พฤติกรรมในกลุ่ม และคำตอบในห้อง คือสิ่งที่นักจิตจะซักต่อ เช่น เขียนว่าเป็น introvert แต่พูดมากที่สุดในกลุ่ม หรือบอกว่าทำงานเป็นทีมเก่งแต่ทุกเรื่องที่เล่าทำคนเดียว
                <Src ids={['siapNo', 'friends', 'gordon']} />
              </p>
              <p>
                เป็น introvert ไม่ใช่ข้อเสีย ความมั่นคงทางอารมณ์สำคัญกว่าการเป็นคนเปิดเผย สิ่งที่ต้องแสดงคือคุณพูดเมื่อจำเป็น และอธิบายได้ว่าทำอย่างไรให้ตัวเองพูด
                <Src ids={['neo', 'eaap']} />
              </p>
              <button className={clsx(btnSecondary, 'mt-2')} onClick={() => onNav('interview-form')}>
                ลองเขียนฟอร์มแล้วฝึกถูกซัก →
              </button>
            </Card>
          </Section>

          <Section id="captain" title="รอบกัปตัน" kicker="ทั้งหมดในส่วนนี้มาจากผู้สอบเล่า ไม่มีเอกสารทางการ">
            <Card className="text-sm leading-relaxed space-y-2">
              <ul className="space-y-1.5">
                <li>• คำถามสังเกต: ตึกนี้มีกี่ชั้น ลิฟต์กี่ตัว ห้องรอเบอร์อะไร เนกไทกัปตันสีอะไร <Src ids={['bloggang2011', 'sheet']} /></li>
                <li>• โจทย์ปากเปล่า: คูณเลข 2 หลัก, ลบเวลา, บวกลบเวลาต่อกันเป็นทอด, สะกดคำ/ชื่อถอยหลัง, ทวนตัวเลขถอยหลัง, ทวนคำ <Src ids={['sheet', 'pantip', 'tutorferry']} /></li>
                <li>• ตารางความจำ 4×4 หรือ 5×5 ดูแล้วถูกถามเรื่องอื่นก่อนให้ตอบ <Src ids={['sheet']} /></li>
                <li>• หันหน้าทิศไหน: เริ่มหันทิศเหนือ หันขวา 2 ครั้ง ซ้าย 3 ครั้ง กลับหลังหัน… <Src ids={['sheet']} /></li>
                <li>• บรรยายภาพเป็นภาษาอังกฤษ <Src ids={['sheet', 'lemon8']} /></li>
                <li>• การกดดัน: “คุณทำเครื่องบินตกแล้ว”, “เด็กเส้นหรือเปล่า”, วิจารณ์ภาษาหรือการแต่งตัว <Src ids={['bloggang2007', 'pantip', 'sheet']} /></li>
                <li>• ตอบผิดแล้วขอโจทย์ใหม่เพื่อ recheck ได้ในบางรอบ <Src ids={['sheet']} /></li>
              </ul>
              <p className="text-text-dim">
                วิธีรับมือการกดดัน: หายใจ ตอบสุภาพ ยอมรับส่วนที่จริง และไม่เถียง เขาดูว่าคุณยังคิดได้ชัดเมื่อถูกกดดัน
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button className={btnSecondary} onClick={() => onNav('captain-drill')}>
                  ฝึก Drill กัปตัน →
                </button>
                <button className={btnSecondary} onClick={() => onNav('dot-walking')}>
                  ฝึก Dot walking →
                </button>
              </div>
            </Card>
          </Section>

          <Section id="tg" title="ข้อมูลการบินไทยพื้นฐาน" kicker="ข้อมูลที่ไม่ค่อยเปลี่ยน ตรวจกับเว็บการบินไทยอีกครั้งก่อนสอบ">
            <Card>
              <dl className="grid sm:grid-cols-[120px_1fr] gap-x-4 gap-y-2 text-sm">
                {TG_FACTS.map((f) => (
                  <div key={f.label} className="contents">
                    <dt className="text-text-dim">{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
            <Card className="text-sm">
              <div className="font-medium">ข้อมูลที่เปลี่ยนบ่อย ต้องหาล่าสุดเอง</div>
              <ul className="mt-2 space-y-1">
                {CHECK_BEFORE_EXAM.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </Card>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm border-collapse">
                <thead>
                  <tr className="text-left text-text-dim border-b border-border">
                    <th className="py-2 pr-3 font-normal" />
                    <th className="py-2 pr-3 font-normal">Airbus</th>
                    <th className="py-2 font-normal">Boeing</th>
                  </tr>
                </thead>
                <tbody>
                  {AIRBUS_BOEING.map((r) => (
                    <tr key={r.topic} className="border-b border-border">
                      <td className="py-2 pr-3 text-text-dim">{r.topic}</td>
                      <td className="py-2 pr-3">{r.airbus}</td>
                      <td className="py-2">{r.boeing}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="limits" title="สิ่งที่ไม่มีใครรู้">
            <Card className="text-sm leading-relaxed space-y-2">
              <p>SIAP และการบินไทยไม่เผยแพร่เกณฑ์ให้คะแนน สเกล หรือคะแนนผ่านของการสัมภาษณ์ ทุกอย่างในหน้านี้คือสิ่งที่ SIAP บอกว่าดู บวกกับงานวิจัยและประสบการณ์ผู้สอบ</p>
              <p>ไม่มีคำตอบที่ “ถูก” สำหรับทุกคน คำตอบที่ดีคือของคุณเองที่จริง เฉพาะเจาะจง และสอดคล้องกับทุกอย่างที่เขารู้เกี่ยวกับคุณ</p>
            </Card>
          </Section>

          <Section id="sources" title="แหล่งที่มา">
            <div className="space-y-5">
              {(['official', 'academic', 'firsthand', 'secondhand'] as const).map((k) => (
                <div key={k}>
                  <div className="text-sm font-medium">{SOURCE_KIND_LABEL[k]}</div>
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {byKind(k).map(([id, s]) => (
                      <li key={id} id={`src-${id}`} className="scroll-mt-32">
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
          </Section>
        </div>
      </div>
    </InterviewShell>
  );
}

function Quote({ children, src }: { children: ReactNode; src: ResearchSourceId[] }) {
  return (
    <blockquote className="border-l-2 border-accent pl-4 text-sm leading-relaxed">
      {children}
      <Src ids={src} />
    </blockquote>
  );
}
