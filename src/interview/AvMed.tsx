import { Mascot } from '@/shared/brand/Mascot';
import { avmedFigures } from '@/basic-knowledge/figures/avmed';
import {
  AVMED_CHECK_BEFORE,
  CAAT_CLASS1,
  CAAT_CLASSES,
  DISORIENTATION,
  DISORIENTATION_RULE,
  G_FACTS,
  GAS,
  HYPOXIA_ACTIONS,
  HYPOXIA_SYMPTOMS,
  HYPOXIA_TYPES,
  IMSAFE,
  PRE_MEDICAL,
  TUC,
  VISION,
  type Row,
} from './data/avmed';
import { useAvmedChecks } from './store';
import { InterviewShell, Card, Section, type Nav } from './ui';

// Aviation medicine: what captains and the written round ask about, and how
// to get ready for the CAAT medical. Figures come from the Basic Knowledge
// figure library so the two parts stay in step.

const HypoxiaFig = avmedFigures['avmed-hypoxia']!;
const GForceFig = avmedFigures['avmed-gforce']!;

const NAV_ITEMS = [
  ['hypoxia', 'ภาวะขาดออกซิเจน'],
  ['g', 'แรง G'],
  ['disorientation', 'การหลงทิศทาง'],
  ['gas', 'ก๊าซขยายตัว'],
  ['imsafe', 'IMSAFE'],
  ['vision', 'การมองเห็น'],
  ['caat', 'ใบสำคัญแพทย์ กพท.'],
  ['premed', 'เตรียมตรวจร่างกาย'],
] as const;

export function AvMed({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [checked, setChecked] = useAvmedChecks();
  const toggle = (id: string) => setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return (
    <InterviewShell current="interview-avmed" title="เวชศาสตร์การบิน" onHome={onHome} onNav={onNav} wide>
      <div className="grid lg:grid-cols-[1fr_220px] gap-8">
        <div className="space-y-12 min-w-0">
          <div className="flex items-start gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight">เวชศาสตร์การบิน (Aviation medicine)</h1>
              <p className="mt-2 text-text-dim leading-relaxed max-w-2xl">
                ร่างกายเปลี่ยนอย่างไรเมื่อขึ้นสูง เลี้ยวแรง หรือบินในเมฆ หัวข้อที่ออกในข้อเขียน GK (hypoxia, G-force) และกัปตันชอบถาม พร้อมสรุปมาตรฐานใบสำคัญแพทย์ของ กพท. และรายการเตรียมตัวก่อนตรวจร่างกาย
              </p>
            </div>
            <Mascot pose="think" size={84} className="hidden md:inline-block shrink-0 ml-auto" />
          </div>

          <Section id="hypoxia" title="ภาวะขาดออกซิเจน (Hypoxia)" kicker="ข้อสอบ 2025 ถามอาการที่พบบ่อยที่สุด คำตอบคือครึ้มใจและตัดสินใจแย่ลง (euphoria, impaired judgement)">
            <HypoxiaFig lang="th" />
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="space-y-2">
                <h3 className="font-medium">4 ประเภท</h3>
                <RowList rows={HYPOXIA_TYPES} />
              </Card>
              <Card className="space-y-2">
                <h3 className="font-medium">อาการ</h3>
                <ul className="space-y-1 text-sm text-text-dim list-disc pl-5">
                  {HYPOXIA_SYMPTOMS.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p className="text-xs text-text-dim pt-1">
                  ร่างกายคุมการหายใจจากระดับ <span className="text-text">คาร์บอนไดออกไซด์</span> ในเลือดเป็นหลัก ไม่ใช่ออกซิเจน จึงไม่รู้สึกหอบเมื่อขาดออกซิเจน
                </p>
              </Card>
              <Card className="space-y-2">
                <h3 className="font-medium">Time of useful consciousness</h3>
                <p className="text-xs text-text-dim">เวลาที่ยังทำงานได้หลังสูญเสียความดันทันที (นั่งนิ่ง ค่าทั่วไป)</p>
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-border">
                    {TUC.map((r) => (
                      <tr key={r.label}>
                        <td className="py-1 font-medium tabular-nums">{r.label}</td>
                        <td className="py-1 text-text-dim text-right">{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
              <Card className="space-y-2">
                <h3 className="font-medium">ถ้าเกิดขึ้นต้องทำอะไร</h3>
                <ol className="space-y-1 text-sm text-text-dim list-decimal pl-5">
                  {HYPOXIA_ACTIONS.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </Card>
            </div>
          </Section>

          <Section id="g" title="แรง G (G-force)" kicker="ข้อสอบ 2025: เมื่อเจอ +Gz ความดันเลือดที่สมองลดลง">
            <GForceFig lang="th" />
            <Card>
              <RowList rows={G_FACTS} />
            </Card>
          </Section>

          <Section id="disorientation" title="การหลงทิศทาง (Spatial disorientation)" kicker="หูชั้นใน (vestibular) หลอกได้เมื่อมองไม่เห็นขอบฟ้า">
            <Card className="space-y-3">
              <RowList rows={DISORIENTATION} />
              <p className="rounded-xl bg-bg-card-hover px-3 py-2 text-sm text-text">{DISORIENTATION_RULE}</p>
            </Card>
          </Section>

          <Section id="gas" title="ก๊าซขยายตัวและการดำน้ำ" kicker="ความดันลดเมื่อขึ้นสูง ก๊าซในร่างกายขยายตัว (กฎของบอยล์)">
            <Card>
              <RowList rows={GAS} />
            </Card>
          </Section>

          <Section id="imsafe" title="IMSAFE: เช็กตัวเองก่อนบิน" kicker="คำถามสถานการณ์เรื่องป่วย ง่วง หรือดื่ม ตอบด้วยกรอบนี้">
            <Card>
              <RowList rows={IMSAFE} />
            </Card>
          </Section>

          <Section id="vision" title="การมองเห็น" kicker="ตาเห็นภัยได้ช้ากว่าที่คิด">
            <Card>
              <RowList rows={VISION} />
            </Card>
          </Section>

          <Section id="caat" title="ใบสำคัญแพทย์ของ กพท." kicker="สรุปด้วยภาษาของเราจากประกาศ กพท. เรื่องมาตรฐานในการออกใบสำคัญแพทย์แต่ละชั้น ไม่ใช่ข้อความทางการ">
            <Card className="space-y-2">
              <h3 className="font-medium">ใบสำคัญแพทย์ 4 ชั้น</h3>
              <RowList rows={CAAT_CLASSES.map((c) => ({ label: c.cls, value: c.who }))} />
            </Card>
            <Card className="space-y-2">
              <h3 className="font-medium">จุดสำคัญของชั้น 1</h3>
              <RowList rows={CAAT_CLASS1} />
            </Card>
            <Card className="border-dashed !border-accent-warm/50 space-y-1">
              <div className="text-xs font-medium text-accent-warm">ตรวจสอบอีกครั้งก่อนตรวจจริง</div>
              <ul className="space-y-1 text-sm list-disc pl-5">
                {AVMED_CHECK_BEFORE.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Card>
          </Section>

          <Section id="premed" title="เตรียมตัวก่อนตรวจร่างกาย" kicker="ติ๊กได้ บันทึกในเบราว์เซอร์นี้">
            <Card>
              <ul className="space-y-2">
                {PRE_MEDICAL.map((it) => (
                  <li key={it.id}>
                    <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked.includes(it.id)}
                        onChange={() => toggle(it.id)}
                        className="mt-0.5 w-4 h-4 accent-[var(--accent)] shrink-0"
                      />
                      <span className={checked.includes(it.id) ? 'text-text-dim line-through' : 'text-text'}>{it.text}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-text-dim tabular-nums">
                เตรียมแล้ว {PRE_MEDICAL.filter((p) => checked.includes(p.id)).length}/{PRE_MEDICAL.length}
              </p>
            </Card>
          </Section>
        </div>

        <aside className="hidden lg:block">
          <nav className="sticky top-32 space-y-1 text-sm" aria-label="หัวข้อ">
            {NAV_ITEMS.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={(e) => {
                e.preventDefault();
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }} className="block rounded-lg px-2 py-1 text-text-dim hover:text-text hover:bg-bg-card-hover">
                {label}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </InterviewShell>
  );
}

function RowList({ rows }: { rows: Row[] }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map((r) => (
        <div key={r.label} className="grid sm:grid-cols-[minmax(9rem,auto)_1fr] gap-x-4 gap-y-0.5 py-2 text-sm">
          <dt className="font-medium text-text">{r.label}</dt>
          <dd className="text-text-dim">
            {r.value}
            {r.note && <span className="block text-xs text-accent mt-0.5">{r.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
