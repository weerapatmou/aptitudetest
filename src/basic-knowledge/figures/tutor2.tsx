import { useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { C, FigureFrame, Label, Readout, Slider, Stage, Toggle, fmt, useAnim } from './kit';

// Tutor course, part 2 figures: general knowledge, English, Thai Airways and
// aptitude drills. Every figure works with no params (defaults) in th and en.

const T = (th: boolean, a: string, b: string) => (th ? a : b);

/** Small deterministic PRNG so generated grids are the same on every render. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Top-view aircraft pointing up, about 40 px long, centred on (0, 0). */
const PLANE =
  'M0,-20 C3,-20 3,-14 3,-10 L3,-4 L20,4 L20,8 L3,4 L3,12 L8,16 L8,19 L0,17 L-8,19 L-8,16 L-3,12 L-3,4 L-20,8 L-20,4 L-3,-4 L-3,-10 C-3,-14 -3,-20 0,-20 Z';

// ─── 1. Royal names: registration → aircraft type ───────────────────────────

type Named = { th: string; en: string; reg: string };
/** THAI aircraft names by type, from the tutor fleet sheet (status as of 8 Dec 2026). */
export const FLEET_NAMES: { type: string; prefix: string; names: Named[] }[] = [
  {
    type: 'A321neo',
    prefix: 'HS-TO',
    names: [
      { th: 'บวรรังษี', en: 'Bowonrangsi', reg: 'HS-TOA' },
      { th: 'เทพประสิทธิ์', en: 'Thepprasit', reg: 'HS-TOB' },
      { th: 'ยโสธร', en: 'Yasothon', reg: 'HS-TOG' },
    ],
  },
  {
    type: 'A350-900',
    prefix: 'HS-TH',
    names: [
      { th: 'วิเชียรบุรี', en: 'Wichian Buri', reg: 'HS-THB' },
      { th: 'ยานนาวา', en: 'Yan Nawa', reg: 'HS-THF' },
      { th: 'ชุมพลบุรี', en: 'Chumphon Buri', reg: 'HS-THM' },
      { th: 'ภูเก็ต', en: 'Phuket', reg: 'HS-THO' },
      { th: 'เพชรบุรี', en: 'Phetchaburi', reg: 'HS-THP' },
      { th: 'สกลนคร', en: 'Sakon Nakhon', reg: 'HS-THU' },
      { th: 'อำนาจเจริญ', en: 'Amnat Charoen', reg: 'HS-THV' },
      { th: 'แพร่', en: 'Phrae', reg: 'HS-THX' },
    ],
  },
  { type: '777-200ER', prefix: 'HS-TJ', names: [{ th: 'นครปฐม', en: 'Nakhon Pathom', reg: 'HS-TJV' }] },
  {
    type: '777-300ER',
    prefix: 'HS-TK / HS-TT',
    names: [
      { th: 'พิลาวัณย์', en: 'Philavan', reg: 'HS-TKK' },
      { th: 'สุนันทา', en: 'Sunanda', reg: 'HS-TKL' },
      { th: 'ศรีอัมพร', en: 'Sri Amphorn', reg: 'HS-TKP' },
      { th: 'เขมราฐ', en: 'Khemarat', reg: 'HS-TKQ' },
      { th: 'หาดใหญ่', en: 'Hat Yai', reg: 'HS-TKR' },
      { th: 'อัจฉราโสภิต', en: 'Acharasobhit', reg: 'HS-TKU' },
      { th: 'สุธรรมา', en: 'Sudharma', reg: 'HS-TKX' },
      { th: 'ยุพาผกา', en: 'Yubhaphaka', reg: 'HS-TKY' },
      { th: 'อลงกรณ์', en: 'Alongkorn', reg: 'HS-TTA' },
      { th: 'เทพราช', en: 'Theparat', reg: 'HS-TTB' },
      { th: 'ศรีมงคล', en: 'Simongkhon', reg: 'HS-TTC' },
    ],
  },
  {
    type: '787-8',
    prefix: 'HS-TQ',
    names: [
      { th: 'องครักษ์', en: 'Ongkharak', reg: 'HS-TQA' },
      { th: 'จตุรพักตรพิมาน', en: 'Chaturaphak Phiman', reg: 'HS-TQB' },
      { th: 'โกสุมพิสัย', en: 'Kosum Phisai', reg: 'HS-TQE' },
      { th: 'กงไกรลาศ', en: 'Kong Krailat', reg: 'HS-TQF' },
      { th: 'ศรีสัชนาลัย', en: 'Si Satchanalai', reg: 'HS-TQH' },
      { th: 'ศิริโสภาคย์', en: 'Sirisobhakya', reg: 'HS-TQM' },
      { th: 'พิมรา', en: 'Phimara', reg: 'HS-TQO' },
    ],
  },
  {
    type: '787-9',
    prefix: 'HS-TW',
    names: [
      { th: 'พัฒนานิคม', en: 'Phatthana Nikhom', reg: 'HS-TWA' },
      { th: 'พรหมบุรี', en: 'Phrom Buri', reg: 'HS-TWB' },
      { th: 'ศรีอุบล', en: 'Sri Ubon', reg: 'HS-TWF' },
    ],
  },
];

function Fuselage({ x, y, reg, name, color = C.accent }: { x: number; y: number; reg: string; name: string; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -210 -22 L 170 -22 C 205 -22 225 -10 232 0 C 225 10 205 22 170 22 L -210 22 L -235 -40 L -200 -40 L -175 -22" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
      <path d="M -40 22 L -80 70 L -50 70 L 20 22 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
      <rect x={-210} y={6} width={380} height={5} fill={color} opacity={0.7} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={-150 + i * 22} y={-10} width={9} height={7} rx={2} fill={C.faint} />
      ))}
      <path d="M 196 -8 L 214 -8 L 222 0 L 196 0 Z" fill={C.ink} opacity={0.7} />
      <Label x={-30} y={-30} anchor="middle" size={17} weight={600} color={C.ink}>
        {name}
      </Label>
      <Label x={-190} y={18} size={12} weight={600} color={C.dim}>
        {reg}
      </Label>
    </g>
  );
}

function NamesFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');
  const [type, setType] = useState(1);
  const [q, setQ] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, n: 0 });
  const anim = useAnim({ loop: true, duration: 1e6 });
  const group = FLEET_NAMES[type]!;
  const shown = group.names[Math.floor(anim.t / 1.8) % group.names.length]!;

  // Quiz: walk through every name in a fixed shuffled order.
  const all = useMemo(() => {
    const out = FLEET_NAMES.flatMap((g, gi) => g.names.map((n) => ({ ...n, gi })));
    const r = rng(7);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  }, []);
  const cur = all[q % all.length]!;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'นามพระราชทาน: ดูทะเบียนแล้วรู้รุ่น', en: 'Royal names: read the type from the registration' }}
      anim={mode === 'learn' ? anim : undefined}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={(m) => {
              setMode(m);
              setPick(null);
            }}
            options={[
              { value: 'learn', label: T(th, 'ดูทีละรุ่น', 'Learn by type') },
              { value: 'quiz', label: T(th, 'ทายรุ่น', 'Quiz') },
            ]}
          />
          {mode === 'learn' ? (
            <div className="flex flex-wrap gap-1 sm:col-span-2">
              {FLEET_NAMES.map((g, i) => (
                <button
                  key={g.type}
                  onClick={() => setType(i)}
                  aria-pressed={i === type}
                  className={`rounded-md border px-2 py-1 text-xs ${i === type ? 'bg-accent text-white border-accent' : 'border-border text-text-dim'}`}
                >
                  {g.type}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1 sm:col-span-2">
              {FLEET_NAMES.map((g, i) => (
                <button
                  key={g.type}
                  disabled={pick !== null}
                  onClick={() => {
                    setPick(i);
                    setScore((s) => ({ right: s.right + (i === cur.gi ? 1 : 0), n: s.n + 1 }));
                  }}
                  className={`rounded-md border px-2 py-1 text-xs ${
                    pick === null ? 'border-border text-text hover:border-accent' : i === cur.gi ? 'bg-correct text-white border-correct' : i === pick ? 'bg-wrong text-white border-wrong' : 'border-border text-text-dim'
                  }`}
                >
                  {g.type}
                </button>
              ))}
              {pick !== null && (
                <button
                  onClick={() => {
                    setPick(null);
                    setQ((n) => n + 1);
                  }}
                  className="rounded-md bg-accent text-white px-2 py-1 text-xs"
                >
                  {T(th, 'ข้อต่อไป →', 'Next →')}
                </button>
              )}
            </div>
          )}
        </>
      }
      readout={
        mode === 'learn' ? (
          <Readout
            rows={[
              { label: T(th, 'รุ่น', 'Type'), value: group.type, strong: true },
              { label: T(th, 'ทะเบียนขึ้นต้น', 'Registration'), value: group.prefix },
              { label: T(th, 'จำนวนนาม', 'Names'), value: group.names.length },
            ]}
          />
        ) : (
          <Readout
            rows={[
              { label: T(th, 'ถูก', 'Right'), value: `${score.right}/${score.n}`, strong: true },
              { label: T(th, 'ข้อที่', 'Question'), value: `${(q % all.length) + 1}/${all.length}` },
            ]}
          />
        )
      }
    >
      <Stage w={560} h={250} label={T(th, 'ลำตัวเครื่องบินพร้อมนามและทะเบียน', 'Fuselage with name and registration')}>
        {mode === 'learn' ? (
          <>
            <Fuselage x={300} y={110} reg={shown.reg} name={th ? shown.th : shown.en} />
            <Label x={24} y={210} size={13} color={C.dim}>
              {T(th, `${group.type}: ทะเบียน ${group.prefix}… ทุกลำ`, `${group.type}: every one is ${group.prefix}…`)}
            </Label>
            <Label x={24} y={232} size={12} color={C.dim}>
              {th ? shown.en : shown.th}
            </Label>
          </>
        ) : (
          <>
            <Fuselage x={300} y={110} reg={cur.reg} name={th ? cur.th : cur.en} color={pick === null ? C.accent : pick === cur.gi ? C.green : C.red} />
            <Label x={24} y={210} size={13} color={C.dim}>
              {pick === null ? T(th, 'นามนี้อยู่บนเครื่องรุ่นใด? ดูอักษรตัวที่ 4 ของทะเบียน', 'Which type carries this name? Look at the registration letters') : `${cur.reg} → ${FLEET_NAMES[cur.gi]!.type}`}
            </Label>
          </>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── 2. Airline costs: exchange rate and fuel ──────────────────────────────

function CostFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'fx' | 'fuel'>('fx');
  const [usd, setUsd] = useState(2);
  const [rate, setRate] = useState(36);
  const [price, setPrice] = useState(10);
  const [qty, setQty] = useState(-8);
  const anim = useAnim({ duration: 1.2 });
  const { reset } = anim;
  useEffect(() => reset(), [mode, usd, rate, price, qty, reset]);
  const k = Math.min(1, anim.t / 1.2);

  const base = mode === 'fx' ? usd * 34 : 100000;
  const now = mode === 'fx' ? usd * rate : 100000 * (1 + price / 100) * (1 + qty / 100);
  const max = Math.max(base, now) * 1.15;
  const H = 170;
  const bar = (v: number) => (v / max) * H * k;
  const unit = mode === 'fx' ? T(th, 'ล้านบาท', 'M THB') : 'USD';

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ต้นทุนสายการบิน: ค่าเงินและน้ำมัน', en: 'Airline costs: exchange rate and fuel' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'fx', label: T(th, 'ค่าเช่าเป็น USD', 'USD lease') },
              { value: 'fuel', label: T(th, 'งบน้ำมัน', 'Fuel budget') },
            ]}
          />
          <div />
          {mode === 'fx' ? (
            <>
              <Slider label={T(th, 'ค่าเช่า (ล้าน USD)', 'Lease (M USD)')} value={usd} min={1} max={5} step={0.5} onChange={setUsd} digits={1} />
              <Slider label={T(th, 'อัตราแลกเปลี่ยน (บาท/USD) เดิม 34', 'THB per USD (was 34)')} value={rate} min={30} max={40} step={0.5} onChange={setRate} digits={1} />
            </>
          ) : (
            <>
              <Slider label={T(th, 'ราคาน้ำมันเปลี่ยน', 'Fuel price change')} value={price} min={-20} max={20} unit="%" onChange={setPrice} />
              <Slider label={T(th, 'ปริมาณที่ใช้เปลี่ยน', 'Fuel burned change')} value={qty} min={-20} max={20} unit="%" onChange={setQty} />
            </>
          )}
        </>
      }
      readout={
        <Readout
          rows={
            mode === 'fx'
              ? [
                  { label: 'USD × 34', value: `${fmt(base, 1)} ${unit}` },
                  { label: `USD × ${rate}`, value: `${fmt(now, 1)} ${unit}` },
                  { label: 'Δ', value: `${now >= base ? '+' : ''}${fmt(now - base, 1)} ${unit}`, strong: true, color: now > base ? C.red : C.green },
                ]
              : [
                  { label: T(th, 'เดิม', 'Before'), value: '100,000 USD' },
                  { label: `× ${fmt(1 + price / 100, 2)} × ${fmt(1 + qty / 100, 2)}`, value: `${fmt(now, 0)} USD`, strong: true },
                  { label: T(th, 'ไม่ใช่', 'Not'), value: `${fmt(100000 * (1 + (price + qty) / 100), 0)}`, color: C.dim },
                ]
          }
        />
      }
    >
      <Stage w={560} h={250} label={T(th, 'กราฟแท่งเทียบต้นทุนก่อนและหลัง', 'Bars comparing cost before and after')}>
        <line x1={60} y1={215} x2={520} y2={215} stroke={C.dim} strokeWidth={1.5} />
        {[
          { x: 150, v: base, c: C.faint, l: T(th, 'ก่อน', 'Before') },
          { x: 330, v: now, c: now > base ? C.warm : C.green, l: T(th, 'หลัง', 'After') },
        ].map((b) => (
          <g key={b.x}>
            <rect x={b.x} y={215 - bar(b.v)} width={90} height={bar(b.v)} rx={6} fill={b.c} />
            <Label x={b.x + 45} y={208 - bar(b.v)} anchor="middle" size={13} weight={600}>
              {fmt(b.v * k, mode === 'fx' ? 1 : 0)}
            </Label>
            <Label x={b.x + 45} y={235} anchor="middle" size={12} color={C.dim}>
              {b.l}
            </Label>
          </g>
        ))}
        <Label x={540} y={26} anchor="end" size={12} color={C.dim}>
          {mode === 'fx'
            ? T(th, 'บาทอ่อน = จ่าย USD แพงขึ้น', 'Weaker baht = {USD} bills cost more')
            : T(th, 'สองการเปลี่ยนแปลงคูณกัน ไม่ใช่บวกกัน', 'Two changes multiply, they do not add')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 3. Who does what in aviation ───────────────────────────────────────────

const ORGS: { id: string; x: number; y: number; th: string; en: string }[] = [
  { id: 'ICAO', x: 140, y: 50, th: 'หน่วยงานของ UN ออกมาตรฐานการบินพลเรือนระหว่างประเทศ (อนุสัญญาชิคาโก 1944) สำนักงานใหญ่ Montreal', en: 'UN agency that sets international civil aviation standards (Chicago Convention, 1944). HQ in Montreal.' },
  { id: 'IATA', x: 420, y: 50, th: 'สมาคมการค้าของสายการบิน ดูแลรหัส 2 ตัวอักษร (TG) ตั๋ว และผลประโยชน์ทางการค้า', en: 'Airlines’ trade association: two-letter codes (TG), ticketing and commercial interests.' },
  { id: 'CAAT', x: 140, y: 140, th: 'สำนักงานการบินพลเรือนแห่งประเทศไทย: ผู้กำกับดูแล ออกใบอนุญาตนักบิน ใบรับรองผู้ดำเนินการเดินอากาศ (AOC) และใบสำคัญแพทย์', en: 'Civil Aviation Authority of Thailand: the regulator. Issues pilot licences, air operator certificates (AOC) and medical certificates.' },
  { id: 'AEROTHAI', x: 280, y: 140, th: 'บริษัท วิทยุการบินแห่งประเทศไทย: บริการจราจรทางอากาศ (ATC) และการเดินอากาศ', en: 'Aeronautical Radio of Thailand: air traffic control and air navigation services.' },
  { id: 'AOT', x: 420, y: 140, th: 'บริษัท ท่าอากาศยานไทย: บริหารสุวรรณภูมิ ดอนเมือง ภูเก็ต เชียงใหม่ หาดใหญ่ แม่ฟ้าหลวง เชียงราย', en: 'Airports of Thailand: runs Suvarnabhumi, Don Mueang, Phuket, Chiang Mai, Hat Yai and Mae Fah Luang–Chiang Rai.' },
  { id: 'DOA', x: 210, y: 225, th: 'กรมท่าอากาศยาน: ดูแลสนามบินภูมิภาคที่ไม่ใช่ของ AOT', en: 'Department of Airports: regional airports not run by AOT.' },
  { id: 'TG', x: 360, y: 225, th: 'การบินไทย: สายการบินแห่งชาติ ผู้ดำเนินการเดินอากาศที่ต้องได้ AOC จาก CAAT', en: 'Thai Airways: the national airline, an operator that needs an AOC from CAAT.' },
];

function OrgsFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [sel, setSel] = useState<string | null>(null);
  const anim = useAnim({ loop: true, duration: ORGS.length * 2.2 });
  const auto = ORGS[Math.floor(anim.t / 2.2) % ORGS.length]!.id;
  const active = sel ?? auto;
  const info = ORGS.find((o) => o.id === active)!;
  return (
    <FigureFrame lang={lang} title={{ th: 'ใครทำอะไรในวงการบิน (แตะที่ชื่อ)', en: 'Who does what in aviation (tap a name)' }} anim={anim}>
      <Stage w={560} h={330} label={T(th, 'แผนผังหน่วยงานการบิน', 'Map of aviation organisations')}>
        {[
          ['ICAO', 'CAAT'],
          ['CAAT', 'TG'],
          ['CAAT', 'AEROTHAI'],
          ['CAAT', 'AOT'],
          ['CAAT', 'DOA'],
          ['IATA', 'TG'],
        ].map(([a, b]) => {
          const A = ORGS.find((o) => o.id === a)!;
          const B = ORGS.find((o) => o.id === b)!;
          return <line key={`${a}-${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C.faint} strokeWidth={1.5} strokeDasharray="4 4" />;
        })}
        {ORGS.map((o) => (
          <g key={o.id} onClick={() => setSel(o.id === sel ? null : o.id)} style={{ cursor: 'pointer' }}>
            <rect x={o.x - 52} y={o.y - 18} width={104} height={36} rx={10} fill={o.id === active ? C.accent : C.paper} stroke={o.id === active ? C.accent : C.faint} strokeWidth={1.5} />
            <Label x={o.x} y={o.y + 5} anchor="middle" size={14} weight={600} color={o.id === active ? C.paper : C.ink}>
              {o.id}
            </Label>
          </g>
        ))}
        <foreignObject x={20} y={262} width={520} height={62}>
          <div style={{ fontFamily: 'Nunito, Anuphan, sans-serif', fontSize: 13, color: C.ink, lineHeight: 1.45 }}>
            <b>{info.id}</b>: {th ? info.th : info.en}
          </div>
        </foreignObject>
      </Stage>
    </FigureFrame>
  );
}

// ─── 4. Lapse rate, dew point and cloud base ───────────────────────────────

function LapseFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [temp, setTemp] = useState(params?.temp ?? 30);
  const [dew, setDew] = useState(params?.dew ?? 20);
  const d = Math.min(dew, temp);
  const base = ((temp - d) / 2.5) * 1000; // ft
  const anim = useAnim({ duration: 4, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [temp, dew, reset]);

  const top = 12000;
  const x0 = 80;
  const y0 = 270;
  const yOf = (ft: number) => y0 - (ft / top) * 230;
  const xOf = (c: number) => x0 + ((c + 10) / 55) * 400;
  const parcelFt = Math.min(base, top, (anim.t / 3) * Math.max(base, 1000));
  const tAt = (ft: number) => temp - 3 * (ft / 1000);
  const dAt = (ft: number) => d - 0.5 * (ft / 1000);

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อากาศยกตัว: อุณหภูมิลดเร็วกว่าจุดน้ำค้าง จนเกิดเมฆ', en: 'Rising air cools faster than its dew point until cloud forms' }}
      anim={anim}
      controls={
        <>
          <Slider label={T(th, 'อุณหภูมิที่พื้น', 'Surface temperature')} value={temp} min={10} max={40} unit="°C" onChange={setTemp} />
          <Slider label={T(th, 'จุดน้ำค้าง (Dew point)', 'Dew point')} value={dew} min={0} max={40} unit="°C" onChange={setDew} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T − Td', value: `${fmt(temp - d, 1)} °C` },
            { label: T(th, 'ฐานเมฆ ≈ (T−Td)/2.5 × 1000', 'Cloud base ≈ (T−Td)/2.5 × 1000'), value: `${fmt(base, 0)} ft`, strong: true },
            { label: T(th, 'อากาศแห้ง', 'Dry air'), value: '3 °C / 1000 ft' },
            { label: T(th, 'จุดน้ำค้าง', 'Dew point'), value: '0.5 °C / 1000 ft' },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={T(th, 'กราฟอุณหภูมิกับความสูง', 'Temperature against height')}>
        <rect x={x0} y={yOf(top)} width={400} height={230} fill={C.paper} stroke={C.grid} />
        {[0, 3000, 6000, 9000, 12000].map((ft) => (
          <g key={ft}>
            <line x1={x0} y1={yOf(ft)} x2={x0 + 400} y2={yOf(ft)} stroke={C.grid} />
            <Label x={x0 - 6} y={yOf(ft) + 4} anchor="end" size={11} color={C.dim}>
              {ft.toLocaleString()} ft
            </Label>
          </g>
        ))}
        {[-10, 0, 10, 20, 30, 40].map((c) => (
          <Label key={c} x={xOf(c)} y={y0 + 16} anchor="middle" size={11} color={C.dim}>
            {c}°
          </Label>
        ))}
        <line x1={xOf(temp)} y1={yOf(0)} x2={xOf(tAt(top))} y2={yOf(top)} stroke={C.red} strokeWidth={2.5} />
        <line x1={xOf(d)} y1={yOf(0)} x2={xOf(dAt(top))} y2={yOf(top)} stroke={C.accent} strokeWidth={2.5} />
        <Label x={xOf(tAt(top)) + 4} y={yOf(top) + 14} size={12} color={C.red} weight={600}>
          T
        </Label>
        <Label x={xOf(dAt(top)) + 4} y={yOf(top) + 14} size={12} color={C.accent} weight={600}>
          T_d
        </Label>
        {base <= top && (
          <g>
            <line x1={x0} y1={yOf(base)} x2={x0 + 400} y2={yOf(base)} stroke={C.dim} strokeDasharray="5 4" />
            <g transform={`translate(${xOf(tAt(base))} ${yOf(base) - 14})`} opacity={parcelFt >= base - 1 ? 1 : 0.25}>
              <ellipse cx={-16} cy={4} rx={16} ry={10} fill={C.paper} stroke={C.faint} />
              <ellipse cx={4} cy={-2} rx={18} ry={13} fill={C.paper} stroke={C.faint} />
              <ellipse cx={22} cy={5} rx={14} ry={9} fill={C.paper} stroke={C.faint} />
            </g>
          </g>
        )}
        <circle cx={xOf(tAt(parcelFt))} cy={yOf(parcelFt)} r={7} fill={C.warm} />
        <Label x={500} y={40} anchor="end" size={12} color={C.dim}>
          {base > top ? T(th, 'ฐานเมฆสูงเกินกราฟ', 'Cloud base above the chart') : T(th, 'เส้นตัดกัน = ฐานเมฆ', 'Lines meet = cloud base')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 5. Control surfaces ────────────────────────────────────────────────────

type Surface = 'aileron' | 'elevator' | 'rudder' | 'flap';
const SURF: Record<Surface, { axis: [string, string]; motion: [string, string] }> = {
  aileron: { axis: ['แกนตามยาว (Longitudinal)', 'Longitudinal axis'], motion: ['หมุนตัวเอียง (Roll)', 'Roll'] },
  elevator: { axis: ['แกนขวาง (Lateral)', 'Lateral axis'], motion: ['ก้มเงย (Pitch)', 'Pitch'] },
  rudder: { axis: ['แกนตั้ง (Vertical)', 'Vertical axis'], motion: ['หันหัว (Yaw)', 'Yaw'] },
  flap: { axis: ['ไม่ได้หมุนรอบแกน', 'No rotation'], motion: ['เพิ่มแรงยกที่ความเร็วต่ำ', 'More lift at low speed'] },
};

function ControlsFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [s, setS] = useState<Surface>('aileron');
  const anim = useAnim({ loop: true, duration: 4 });
  const w = Math.sin((anim.t / 4) * Math.PI * 2);
  const hi = (x: Surface) => (x === s ? C.warm : C.faint);
  const rot = s === 'rudder' ? w * 18 : 0;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'พื้นบังคับกับการเคลื่อนที่ 3 แกน', en: 'Control surfaces and the three axes' }}
      anim={anim}
      controls={
        <Toggle
          label="surface"
          value={s}
          onChange={setS}
          options={[
            { value: 'aileron', label: 'Aileron' },
            { value: 'elevator', label: 'Elevator' },
            { value: 'rudder', label: 'Rudder' },
            { value: 'flap', label: 'Flap' },
          ]}
        />
      }
      readout={
        <Readout
          rows={[
            { label: T(th, 'แกน', 'Axis'), value: SURF[s].axis[th ? 0 : 1] },
            { label: T(th, 'ผล', 'Effect'), value: SURF[s].motion[th ? 0 : 1], strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={T(th, 'เครื่องบินมองจากด้านบนและด้านหน้า', 'Aircraft seen from above and from the front')}>
        {/* top view */}
        <g transform={`translate(170 140) rotate(${rot})`}>
          <path d="M 0 -110 C 10 -110 12 -90 12 -70 L 12 80 L 0 110 L -12 80 L -12 -70 C -12 -90 -10 -110 0 -110 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <path d="M 12 -20 L 140 10 L 140 30 L 12 20 Z M -12 -20 L -140 10 L -140 30 L -12 20 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <path d="M 12 70 L 60 88 L 60 98 L 12 92 Z M -12 70 L -60 88 L -60 98 L -12 92 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <rect x={95} y={21} width={42} height={9} fill={hi('aileron')} opacity={s === 'aileron' ? 0.6 + 0.4 * w : 1} />
          <rect x={-137} y={21} width={42} height={9} fill={hi('aileron')} opacity={s === 'aileron' ? 0.6 - 0.4 * w : 1} />
          <rect x={20} y={14} width={65} height={8} fill={hi('flap')} />
          <rect x={-85} y={14} width={65} height={8} fill={hi('flap')} />
          <rect x={14} y={91} width={44} height={7} fill={hi('elevator')} />
          <rect x={-58} y={91} width={44} height={7} fill={hi('elevator')} />
          <rect x={-3} y={82} width={6} height={26} fill={hi('rudder')} />
        </g>
        {/* front / side view showing the motion */}
        <g transform={`translate(430 140)`}>
          {s === 'elevator' ? (
            <g transform={`rotate(${-w * 15})`}>
              <path d="M -90 0 C -90 -10 70 -12 90 -4 C 92 0 92 6 80 8 L -80 8 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
              <path d="M -80 0 L -98 -30 L -84 -30 L -66 0 Z" fill={C.paper} stroke={C.ink} />
            </g>
          ) : (
            <g transform={`rotate(${s === 'aileron' ? w * 25 : 0})`}>
              <ellipse cx={0} cy={0} rx={16} ry={16} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
              <path d="M -16 4 L -100 14 L -100 20 L -16 12 Z M 16 4 L 100 14 L 100 20 L 16 12 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
              <path d="M -3 -16 L -3 -46 L 3 -46 L 3 -16 Z" fill={s === 'rudder' ? C.warm : C.paper} stroke={C.ink} />
            </g>
          )}
          <Label x={0} y={110} anchor="middle" size={13} weight={600} color={C.accent}>
            {SURF[s].motion[th ? 0 : 1]}
          </Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ─── 6. ICAO phonetic alphabet ──────────────────────────────────────────────

const PHONETIC: Record<string, string> = {
  A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike',
  N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Tree', '4': 'Four', '5': 'Fife', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Niner',
};

function PhoneticFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [word, setWord] = useState('HS-TOA');
  const chars = word.toUpperCase().split('').filter((c) => PHONETIC[c]).slice(0, 8);
  const anim = useAnim({ duration: Math.max(1, chars.length) * 0.8 + 0.5 });
  const { reset } = anim;
  useEffect(() => reset(), [word, reset]);
  const shown = Math.floor(anim.t / 0.8) + 1;
  const cw = 64;
  const x0 = 280 - (chars.length * cw) / 2;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สะกดแบบ ICAO (ใช้ทางวิทยุ)', en: 'Spell it the ICAO way (radio alphabet)' }}
      anim={anim}
      controls={
        <label className="block text-xs text-text-dim sm:col-span-2">
          {T(th, 'พิมพ์คำหรือทะเบียน (สูงสุด 8 ตัว)', 'Type a word or registration (up to 8 characters)')}
          <input
            value={word}
            maxLength={12}
            onChange={(e) => setWord(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-border bg-bg-card px-3 h-9 text-sm text-text"
          />
        </label>
      }
    >
      <Stage w={560} h={170} label={T(th, 'ตัวอักษรกับคำสะกด', 'Letters and code words')}>
        {chars.map((c, i) => {
          const on = i < shown;
          return (
            <g key={i} transform={`translate(${x0 + i * cw} 30)`} opacity={on ? 1 : 0.2}>
              <rect x={2} y={0} width={cw - 6} height={110} rx={10} fill={C.paper} stroke={on ? C.accent : C.faint} strokeWidth={1.5} />
              <Label x={cw / 2 - 1} y={48} anchor="middle" size={30} weight={600} color={C.ink}>
                {c}
              </Label>
              <Label x={cw / 2 - 1} y={86} anchor="middle" size={11} weight={600} color={C.accent}>
                {PHONETIC[c]}
              </Label>
            </g>
          );
        })}
        {chars.length === 0 && (
          <Label x={280} y={90} anchor="middle" size={13} color={C.dim}>
            {T(th, 'พิมพ์ A–Z หรือ 0–9', 'Type A–Z or 0–9')}
          </Label>
        )}
        <Label x={540} y={160} anchor="end" size={11} color={C.dim}>
          3 = Tree · 5 = Fife · 9 = Niner
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 7. Reading pace ────────────────────────────────────────────────────────

function PaceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [qs, setQs] = useState(params?.questions ?? 100);
  const [mins, setMins] = useState(params?.minutes ?? 50);
  const [sec, setSec] = useState(params?.seconds ?? 36);
  const anim = useAnim({ duration: 6 });
  const { reset } = anim;
  useEffect(() => reset(), [qs, mins, sec, reset]);
  const target = (mins * 60) / qs;
  const need = (qs * sec) / 60;
  const k = Math.min(1, anim.t / 6);
  const clock = k * mins;
  const done = Math.min(qs, Math.floor((clock * 60) / sec));
  const W = 420;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'จังหวะทำข้อสอบ: ทันเวลาไหม', en: 'Exam pace: will you finish?' }}
      anim={anim}
      controls={
        <>
          <Slider label={T(th, 'จำนวนข้อ', 'Questions')} value={qs} min={20} max={120} step={5} onChange={setQs} />
          <Slider label={T(th, 'เวลา (นาที)', 'Time (min)')} value={mins} min={10} max={150} step={5} onChange={setMins} />
          <Slider label={T(th, 'เวลาที่ฉันใช้ต่อข้อ', 'My time per question')} value={sec} min={10} max={90} unit="s" onChange={setSec} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: T(th, 'เวลาต่อข้อที่ต้องทำได้', 'Target per question'), value: `${fmt(target, 1)} s`, strong: true },
            { label: T(th, 'เวลาที่ฉันต้องใช้', 'Time I need'), value: `${fmt(need, 1)} min` },
            { label: T(th, 'ผล', 'Result'), value: need <= mins ? T(th, 'ทัน', 'Finish') : T(th, `ทำได้ ${Math.floor((mins * 60) / sec)} ข้อ`, `${Math.floor((mins * 60) / sec)} done`), color: need <= mins ? C.green : C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={190} label={T(th, 'แถบเวลาเทียบกับแถบจำนวนข้อ', 'Time bar against questions bar')}>
        <Label x={40} y={45} size={13} weight={600}>
          {T(th, 'เวลา', 'Clock')} {fmt(clock, 0)} / {mins} {T(th, 'นาที', 'min')}
        </Label>
        <rect x={40} y={55} width={W} height={18} rx={9} fill={C.paper} stroke={C.grid} />
        <rect x={40} y={55} width={W * k} height={18} rx={9} fill={C.dim} />
        <Label x={40} y={115} size={13} weight={600}>
          {T(th, 'ทำแล้ว', 'Answered')} {done} / {qs}
        </Label>
        <rect x={40} y={125} width={W} height={18} rx={9} fill={C.paper} stroke={C.grid} />
        <rect x={40} y={125} width={(W * done) / qs} height={18} rx={9} fill={need <= mins ? C.green : C.warm} />
        <line x1={40 + W * Math.min(1, need / mins)} y1={118} x2={40 + W * Math.min(1, need / mins)} y2={150} stroke={C.accent} strokeDasharray="3 3" />
        <Label x={520} y={180} anchor="end" size={11} color={C.dim}>
          {T(th, '2012: อังกฤษ ~100 ข้อใน ~50 นาที = 30 วินาที/ข้อ', '2012: English ~100 questions in ~50 min = 30 s each')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 8. Tense timeline ──────────────────────────────────────────────────────

type Tense = 'past' | 'presperf' | 'pastperf' | 'futperf' | 'cont';
const TENSES: Record<Tense, { label: string; ex: string; from: number; to: number; ref?: number }> = {
  past: { label: 'Past simple', ex: 'The flight landed at 09:00.', from: 120, to: 120 },
  presperf: { label: 'Present perfect', ex: 'She has flown 500 hours (so far).', from: 110, to: 280 },
  pastperf: { label: 'Past perfect', ex: 'The crew had boarded before the storm arrived.', from: 80, to: 80, ref: 180 },
  futperf: { label: 'Future perfect', ex: 'By June, he will have finished training.', from: 300, to: 420, ref: 420 },
  cont: { label: 'Present continuous', ex: 'The aircraft is taxiing now.', from: 250, to: 310 },
};

function TenseFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [tense, setTense] = useState<Tense>('presperf');
  const anim = useAnim({ duration: 1.5 });
  const { reset } = anim;
  useEffect(() => reset(), [tense, reset]);
  const k = Math.min(1, anim.t / 1.5);
  const d = TENSES[tense];
  const NOW = 280;
  const x2 = d.from + (d.to - d.from) * k;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'Tense บนเส้นเวลา', en: 'Tenses on a timeline' }}
      anim={anim}
      controls={
        <Toggle
          label="tense"
          value={tense}
          onChange={setTense}
          options={(Object.keys(TENSES) as Tense[]).map((t) => ({ value: t, label: TENSES[t].label }))}
        />
      }
    >
      <Stage w={560} h={190} label="timeline">
        <line x1={40} y1={100} x2={520} y2={100} stroke={C.dim} strokeWidth={2} />
        <path d="M 520 100 L 508 94 L 508 106 Z" fill={C.dim} />
        <line x1={NOW} y1={80} x2={NOW} y2={120} stroke={C.accent} strokeWidth={2} />
        <Label x={NOW} y={72} anchor="middle" size={12} weight={600} color={C.accent}>
          NOW
        </Label>
        <Label x={60} y={130} size={11} color={C.dim}>
          {T(th, 'อดีต', 'past')}
        </Label>
        <Label x={500} y={130} anchor="end" size={11} color={C.dim}>
          {T(th, 'อนาคต', 'future')}
        </Label>
        {d.from === d.to ? (
          <circle cx={d.from} cy={100} r={8 * k} fill={C.warm} />
        ) : (
          <>
            <line x1={d.from} y1={100} x2={x2} y2={100} stroke={C.warm} strokeWidth={8} strokeLinecap="round" />
          </>
        )}
        {d.ref !== undefined && (
          <g opacity={k}>
            <line x1={d.ref} y1={86} x2={d.ref} y2={114} stroke={C.ink} strokeWidth={2} />
            <Label x={d.ref} y={150} anchor="middle" size={11} color={C.ink}>
              {T(th, 'จุดอ้างอิง', 'reference point')}
            </Label>
          </g>
        )}
        <Label x={280} y={36} anchor="middle" size={15} weight={600}>
          {d.ex}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 9. Thai Airways timeline ──────────────────────────────────────────────

export const TG_EVENTS: { year: number; th: string; en: string }[] = [
  { year: 1960, th: '29 มี.ค. จดทะเบียนบริษัท (บดท. 70% : SAS 30%) · 1 พ.ค. เที่ยวบินแรกด้วย DC-6B', en: '29 Mar company registered (TAC 70% : SAS 30%) · 1 May first flight, Douglas DC-6B' },
  { year: 1977, th: 'บดท. ซื้อหุ้นคืนจาก SAS ทั้งหมด การบินไทยเป็นของคนไทย', en: 'TAC buys back all of SAS’s shares; THAI becomes fully Thai-owned' },
  { year: 1988, th: '1 เม.ย. รวมกิจการกับเดินอากาศไทย (เส้นทางในประเทศ)', en: '1 Apr merger with Thai Airways Company (domestic routes)' },
  { year: 1991, th: 'เข้าจดทะเบียนในตลาดหลักทรัพย์แห่งประเทศไทย', en: 'Listed on the Stock Exchange of Thailand' },
  { year: 1993, th: '1 ก.ค. เปิดตัว Royal Orchid Plus', en: '1 Jul Royal Orchid Plus launched' },
  { year: 1997, th: '14 พ.ค. ร่วมก่อตั้ง Star Alliance', en: '14 May founding member of Star Alliance' },
  { year: 2006, th: '28 ก.ย. ย้ายฐานหลักไปสุวรรณภูมิ', en: '28 Sep main base moves to Suvarnabhumi' },
  { year: 2012, th: 'ไทยสมายล์ (รหัส WE) เริ่มบิน', en: 'Thai Smile (code WE) starts flying' },
  { year: 2020, th: 'เข้าสู่กระบวนการฟื้นฟูกิจการ', en: 'Enters business rehabilitation' },
  { year: 2024, th: '1 ม.ค. ไทยสมายล์หยุดบิน เส้นทางรวมเข้าการบินไทย', en: '1 Jan Thai Smile stops flying; routes move to THAI' },
  { year: 2025, th: '16 มิ.ย. ศาลสั่งยกเลิกการฟื้นฟูกิจการ · ธ.ค. รับ A321neo ลำแรก (HS-TOA)', en: '16 Jun court ends rehabilitation · Dec first A321neo arrives (HS-TOA)' },
];

function TgTimelineFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const anim = useAnim({ duration: 9 });
  const [manual, setManual] = useState<number | null>(null);
  useEffect(() => {
    if (anim.playing) setManual(null);
  }, [anim.playing]);
  const year = manual ?? Math.round(1960 + Math.min(1, anim.t / 9) * 66);
  const xOf = (y: number) => 40 + ((y - 1960) / 66) * 480;
  const latest = [...TG_EVENTS].reverse().find((e) => e.year <= year) ?? TG_EVENTS[0]!;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การบินไทย 1960 → วันนี้', en: 'Thai Airways, 1960 to today' }}
      anim={anim}
      controls={<Slider label={T(th, 'เลื่อนดูปี', 'Scrub the year')} value={year} min={1960} max={2026} onChange={(v) => { anim.pause(); setManual(v); }} />}
    >
      <Stage w={560} h={210} label={T(th, 'เส้นเวลาการบินไทย', 'Thai Airways timeline')}>
        <line x1={40} y1={110} x2={520} y2={110} stroke={C.faint} strokeWidth={3} />
        <line x1={40} y1={110} x2={xOf(year)} y2={110} stroke={C.violet} strokeWidth={3} />
        {TG_EVENTS.map((e, i) => {
          const on = e.year <= year;
          return (
            <g key={e.year}>
              <circle cx={xOf(e.year)} cy={110} r={on ? 6 : 4} fill={on ? (e === latest ? C.warm : C.violet) : C.paper} stroke={C.violet} strokeWidth={1.5} />
              <Label x={xOf(e.year)} y={i % 2 ? 138 : 92} anchor="middle" size={10} color={on ? C.ink : C.faint}>
                {e.year}
              </Label>
            </g>
          );
        })}
        <foreignObject x={30} y={150} width={500} height={56}>
          <div style={{ fontFamily: 'Nunito, Anuphan, sans-serif', fontSize: 13, color: C.ink, lineHeight: 1.45 }}>
            <b>{latest.year}</b> · {th ? latest.th : latest.en}
          </div>
        </foreignObject>
        <Label x={40} y={36} size={22} weight={600} color={C.violet}>
          {year}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 10. ASK, RPK and cabin factor ──────────────────────────────────────────

function LoadFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [seats, setSeats] = useState(params?.seats ?? 300);
  const [pax, setPax] = useState(params?.pax ?? 240);
  const [km, setKm] = useState(params?.km ?? 2000);
  const p = Math.min(pax, seats);
  const anim = useAnim({ duration: 2.5 });
  const { reset } = anim;
  useEffect(() => reset(), [seats, pax, km, reset]);
  const k = Math.min(1, anim.t / 2.5);
  const ask = seats * km;
  const rpk = p * km;
  const cells = 100;
  const filled = Math.round((p / seats) * cells * k);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตัวชี้วัดสายการบิน: ASK, RPK, Cabin factor', en: 'Airline metrics: ASK, RPK and cabin factor' }}
      anim={anim}
      controls={
        <>
          <Slider label={T(th, 'ที่นั่งที่เสนอขาย', 'Seats offered')} value={seats} min={100} max={400} step={5} onChange={setSeats} />
          <Slider label={T(th, 'ผู้โดยสาร', 'Passengers')} value={pax} min={0} max={400} step={5} onChange={setPax} />
          <Slider label={T(th, 'ระยะทาง', 'Distance')} value={km} min={500} max={10000} step={100} unit="km" onChange={setKm} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: '{ASK} = seats × {km}', value: fmt(ask, 0) },
            { label: '{RPK} = {pax} × {km}', value: fmt(rpk, 0) },
            { label: 'Cabin factor = {RPK} ÷ {ASK}', value: `${fmt((rpk / ask) * 100, 1)}%`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={220} label={T(th, 'ผังที่นั่ง 100 ช่อง', 'Seat map of 100 cells')}>
        {Array.from({ length: cells }, (_, i) => {
          const col = i % 20;
          const row = Math.floor(i / 20);
          return <rect key={i} x={40 + col * 24} y={40 + row * 26 + (row >= 3 ? 12 : 0)} width={18} height={20} rx={4} fill={i < filled ? C.accent : C.paper} stroke={C.faint} />;
        })}
        <Label x={40} y={28} size={12} color={C.dim}>
          {T(th, '1 ช่อง = 1% ของที่นั่ง', '1 cell = 1% of seats')}
        </Label>
        <Label x={520} y={210} anchor="end" size={13} weight={600} color={C.accent}>
          {fmt((p / seats) * 100 * k, 1)}%
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 11. Cube nets: opposite faces ──────────────────────────────────────────

const NETS: { id: string; cells: [number, number][]; pairs: [number, number][] }[] = [
  { id: 'cross', cells: [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]], pairs: [[0, 2], [1, 3], [4, 5]] },
  { id: 'tee', cells: [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 2]], pairs: [[0, 2], [1, 3], [4, 5]] },
  { id: 'stair', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]], pairs: [[0, 2], [3, 5], [1, 4]] },
];
const PAIR_COLORS = [C.accent, C.warm, C.green];

function CubeNetFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [n, setN] = useState(0);
  const anim = useAnim({ loop: true, duration: 6 });
  const step = Math.floor(anim.t / 1.5); // 0..3: pairs revealed one by one
  const net = NETS[n]!;
  const S = 58;
  const maxX = Math.max(...net.cells.map((c) => c[0]));
  const maxY = Math.max(...net.cells.map((c) => c[1]));
  const ox = 280 - ((maxX + 1) * S) / 2;
  const oy = 130 - ((maxY + 1) * S) / 2;
  const colorOf = (i: number) => {
    const p = net.pairs.findIndex((pr) => pr.includes(i));
    return p < step ? PAIR_COLORS[p]! : C.paper;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'หาด้านตรงข้ามจากแผ่นคลี่', en: 'Find opposite faces on a net' }}
      anim={anim}
      controls={
        <Toggle
          label="net"
          value={String(n)}
          onChange={(v) => setN(Number(v))}
          options={[
            { value: '0', label: T(th, 'กากบาท', 'Cross') },
            { value: '1', label: T(th, 'ตัว T', 'T-shape') },
            { value: '2', label: T(th, 'ขั้นบันได 3-3', '3-3 stairs') },
          ]}
        />
      }
      readout={
        <Readout
          rows={net.pairs.map((p, i) => ({ label: T(th, `คู่ที่ ${i + 1}`, `Pair ${i + 1}`), value: i < step ? `${p[0] + 1} ↔ ${p[1] + 1}` : '?', color: PAIR_COLORS[i] }))}
        />
      }
    >
      <Stage w={560} h={260} label={T(th, 'แผ่นคลี่ลูกบาศก์ 6 หน้า', 'Six-face cube net')}>
        {net.cells.map(([cx, cy], i) => (
          <g key={i}>
            <rect x={ox + cx * S} y={oy + cy * S} width={S} height={S} fill={colorOf(i)} fillOpacity={colorOf(i) === C.paper ? 1 : 0.3} stroke={C.ink} strokeWidth={1.5} />
            <Label x={ox + cx * S + S / 2} y={oy + cy * S + S / 2 + 7} anchor="middle" size={20} weight={600}>
              {i + 1}
            </Label>
          </g>
        ))}
        <Label x={280} y={248} anchor="middle" size={12} color={C.dim}>
          {T(th, 'แถวตรง: เว้น 1 ช่อง = ตรงข้ามกัน · ด้านตรงข้ามไม่มีวันติดกัน', 'In a straight run, faces one apart are opposite; opposite faces never touch')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 12. Clock angles and mirror time ───────────────────────────────────────

export const clockAngle = (h: number, m: number) => {
  const a = Math.abs(30 * (h % 12) - 5.5 * m);
  return Math.min(a, 360 - a);
};
export const mirrorTime = (h: number, m: number) => {
  const total = (11 * 60 + 60 - ((h % 12) * 60 + m) + 720) % 720;
  return { h: Math.floor(total / 60) || 12, m: total % 60 };
};

function ClockFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [h, setH] = useState(params?.h ?? 3);
  const [m, setM] = useState(params?.m ?? 40);
  const [mir, setMir] = useState<'normal' | 'mirror'>('normal');
  const anim = useAnim({ duration: 1.5 });
  const { reset } = anim;
  useEffect(() => reset(), [h, m, mir, reset]);
  const k = Math.min(1, anim.t / 1.5);
  const ease = 1 - Math.pow(1 - k, 3);
  const mt = mirrorTime(h, m);
  const H = mir === 'mirror' ? mt.h : h;
  const M = mir === 'mirror' ? mt.m : m;
  const total = ((H % 12) * 60 + M) * ease;
  const minDeg = (total % 60) * 6;
  const hrDeg = total * 0.5;
  const R = 95;
  const cx = 180;
  const cy = 130;
  const hand = (degA: number, len: number) => ({ x2: cx + len * Math.sin((degA * Math.PI) / 180), y2: cy - len * Math.cos((degA * Math.PI) / 180) });
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'มุมระหว่างเข็มนาฬิกา และเวลาในกระจก', en: 'Angle between the hands, and mirror time' }}
      anim={anim}
      controls={
        <>
          <Slider label={T(th, 'ชั่วโมง (24 ชม.)', 'Hour (24 h)')} value={h} min={0} max={23} onChange={setH} />
          <Slider label={T(th, 'นาที', 'Minute')} value={m} min={0} max={59} onChange={setM} />
          <Toggle
            label="mirror"
            value={mir}
            onChange={setMir}
            options={[
              { value: 'normal', label: T(th, 'ปกติ', 'Normal') },
              { value: 'mirror', label: T(th, 'ในกระจก', 'In a mirror') },
            ]}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: T(th, 'เวลา', 'Time'), value: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` },
            { label: '|30H − 5.5M|', value: `${fmt(clockAngle(h, m), 1)}°`, strong: true },
            { label: T(th, 'ในกระจก = 11:60 − เวลา', 'Mirror = 11:60 − time'), value: `${mt.h}:${String(mt.m).padStart(2, '0')}` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={T(th, 'หน้าปัดนาฬิกา', 'Clock face')}>
        <g>
          <circle cx={cx} cy={cy} r={R + 8} fill={C.paper} stroke={C.ink} strokeWidth={2} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return (
              <g key={i}>
                <line x1={cx + (R - 4) * Math.sin(a)} y1={cy - (R - 4) * Math.cos(a)} x2={cx + (R + 4) * Math.sin(a)} y2={cy - (R + 4) * Math.cos(a)} stroke={C.ink} strokeWidth={2} />
                <Label x={cx + (R - 20) * Math.sin(a)} y={cy - (R - 20) * Math.cos(a) + 5} anchor="middle" size={13}>
                  {i === 0 ? 12 : i}
                </Label>
              </g>
            );
          })}
        </g>
        <line x1={cx} y1={cy} {...hand(hrDeg, 52)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <line x1={cx} y1={cy} {...hand(minDeg, 82)} stroke={C.accent} strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={5} fill={C.ink} />
        <Label x={340} y={90} size={14} weight={600}>
          {T(th, 'เข็มชั่วโมง 0.5°/นาที', 'Hour hand 0.5° per min')}
        </Label>
        <Label x={340} y={114} size={14} weight={600} color={C.accent}>
          {T(th, 'เข็มนาที 6°/นาที', 'Minute hand 6° per min')}
        </Label>
        <Label x={340} y={150} size={13} color={C.dim}>
          {mir === 'mirror' ? T(th, `กระจกอ่านได้ ${mt.h}:${String(mt.m).padStart(2, '0')}`, `Mirror reads ${mt.h}:${String(mt.m).padStart(2, '0')}`) : T(th, `มุม = ${fmt(clockAngle(h, m), 1)}°`, `Angle = ${fmt(clockAngle(h, m), 1)}°`)}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 13. Symbol attention scan ──────────────────────────────────────────────

const TRIGRAMS = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];

function SymbolFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [target, setTarget] = useState('☱');
  const [speed, setSpeed] = useState(8);
  const cols = 16;
  const rows = 6;
  const grid = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: rows * cols }, () => TRIGRAMS[Math.floor(r() * TRIGRAMS.length)]!);
  }, []);
  const total = grid.filter((g) => g === target).length;
  const anim = useAnim({ duration: (rows * cols) / speed });
  const { reset } = anim;
  useEffect(() => reset(), [target, speed, reset]);
  const pos = Math.min(rows * cols, Math.floor(anim.t * speed));
  const found = grid.slice(0, pos).filter((g) => g === target).length;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'Symbol attention: สแกนทีละแถว ซ้ายไปขวา', en: 'Symbol attention: scan row by row, left to right' }}
      anim={anim}
      controls={
        <>
          <Toggle label="target" value={target} onChange={setTarget} options={['☱', '☵', '☳'].map((s) => ({ value: s, label: s }))} />
          <Slider label={T(th, 'ความเร็ว (ช่อง/วินาที)', 'Speed (cells/s)')} value={speed} min={2} max={16} onChange={setSpeed} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: T(th, 'เป้าหมาย', 'Target'), value: target, strong: true },
            { label: T(th, 'เจอแล้ว', 'Found'), value: `${found} / ${total}` },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={T(th, 'ตารางสัญลักษณ์', 'Symbol grid')}>
        {grid.map((g, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = 32 + c * 31;
          const y = 30 + r * 32;
          const seen = i < pos;
          const hit = seen && g === target;
          return (
            <g key={i}>
              {i === pos && <rect x={x - 12} y={y - 18} width={26} height={26} rx={5} fill="none" stroke={C.accent} strokeWidth={2} />}
              {hit && <circle cx={x + 1} cy={y - 5} r={13} fill="none" stroke={C.warm} strokeWidth={2} />}
              <text x={x + 1} y={y} fontSize={18} textAnchor="middle" fill={seen && !hit ? C.faint : C.ink}>
                {g}
              </text>
            </g>
          );
        })}
      </Stage>
    </FigureFrame>
  );
}

// ─── 14. Turn aircraft ──────────────────────────────────────────────────────

export const TURN_SETS: string[][] = [
  ['90R', '180L', '270R', '180R'],
  ['270R', '90L', '180L', '90R', '90R'],
  ['270L', '90R', '180L', '90L'],
];
/** Net heading change in degrees (right = +), normalised to 0–359. */
export const netTurn = (turns: string[]) => {
  const sum = turns.reduce((a, t) => a + (t.endsWith('R') ? 1 : -1) * parseInt(t, 10), 0);
  return ((sum % 360) + 360) % 360;
};

function TurnsFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [set, setSet] = useState(0);
  const turns = TURN_SETS[set]!;
  const anim = useAnim({ duration: turns.length * 1.4 + 0.6 });
  const { reset } = anim;
  useEffect(() => reset(), [set, reset]);
  const steps = turns.map((t) => (t.endsWith('R') ? 1 : -1) * parseInt(t, 10));
  const i = Math.min(turns.length, Math.floor(anim.t / 1.4));
  const frac = i < turns.length ? Math.min(1, (anim.t - i * 1.4) / 1.0) : 0;
  const before = steps.slice(0, i).reduce((a, b) => a + b, 0);
  const heading = before + (i < turns.length ? steps[i]! * frac : 0);
  const final = netTurn(turns);
  const toEast = (final - 90 + 360) % 360; // left turn needed to face east
  const hdg = (((Math.round(heading) % 360) + 360) % 360);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'Turn aircraft: รวมมุมเลี้ยว (R = +, L = −)', en: 'Turn aircraft: add the turns (R = +, L = −)' }}
      anim={anim}
      controls={
        <Toggle
          label="set"
          value={String(set)}
          onChange={(v) => setSet(Number(v))}
          options={TURN_SETS.map((s, k) => ({ value: String(k), label: s.join(' ') }))}
        />
      }
      readout={
        <Readout
          rows={[
            { label: T(th, 'ผลรวม (mod 360)', 'Sum (mod 360)'), value: `${final}° R`, strong: true },
            { label: T(th, 'หันไปทาง', 'Facing'), value: `${String(final).padStart(3, '0')}°` },
            { label: T(th, 'เลี้ยวซ้ายอีกเท่าไรให้หันทิศตะวันออก', 'Left turn to face east'), value: `${toEast}L`, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={T(th, 'เครื่องบินหมุนตามคำสั่ง', 'Aircraft turning through the commands')}>
        <circle cx={160} cy={125} r={90} fill={C.paper} stroke={C.faint} />
        {['N', 'E', 'S', 'W'].map((d, k) => (
          <Label key={d} x={160 + 104 * Math.sin((k * Math.PI) / 2)} y={130 - 104 * Math.cos((k * Math.PI) / 2)} anchor="middle" size={13} weight={600} color={C.dim}>
            {d}
          </Label>
        ))}
        <g transform={`translate(160 125) rotate(${heading}) scale(2.2)`}>
          <path d={PLANE} fill={C.accent} />
        </g>
        {turns.map((t, k) => (
          <g key={k} transform={`translate(${310 + (k % 3) * 75} ${70 + Math.floor(k / 3) * 50})`}>
            <rect x={0} y={0} width={64} height={34} rx={8} fill={k < i ? C.sky : k === i ? C.accent : C.paper} stroke={C.faint} />
            <Label x={32} y={22} anchor="middle" size={14} weight={600} color={k === i ? C.paper : t.endsWith('R') ? C.ink : C.warm}>
              {t}
            </Label>
          </g>
        ))}
        <Label x={310} y={210} size={13} color={C.dim}>
          {T(th, `หัวเครื่อง ${String(hdg).padStart(3, '0')}°`, `Heading ${String(hdg).padStart(3, '0')}°`)}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 15. Logical reasoning grid ─────────────────────────────────────────────

function GridRuleFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [rule, setRule] = useState<'a' | 'b'>('a');
  const anim = useAnim({ duration: 6 });
  const { reset } = anim;
  useEffect(() => reset(), [rule, reset]);
  const shown = Math.floor(anim.t / 0.65);
  const S = 74;
  const ox = 90;
  const oy = 20;
  const cell = (r: number, c: number) => {
    if (rule === 'a') {
      // dots = column + 1, arrow rotates 90° clockwise per row
      const dots = c + 1;
      const ang = r * 90;
      return (
        <g>
          {Array.from({ length: dots }, (_, d) => (
            <circle key={d} cx={14 + d * 16} cy={S - 14} r={5} fill={C.ink} />
          ))}
          <g transform={`translate(${S / 2} ${S / 2 - 8}) rotate(${ang})`}>
            <path d="M 0 -18 L 8 -4 L 3 -4 L 3 14 L -3 14 L -3 -4 L -8 -4 Z" fill={C.accent} />
          </g>
        </g>
      );
    }
    // shape per row, shading alternates by column, size grows per column
    const fill = (r + c) % 2 === 0 ? C.ink : C.paper;
    const sz = 12 + c * 6;
    if (r === 0) return <circle cx={S / 2} cy={S / 2} r={sz} fill={fill} stroke={C.ink} strokeWidth={2} />;
    if (r === 1) return <rect x={S / 2 - sz} y={S / 2 - sz} width={sz * 2} height={sz * 2} fill={fill} stroke={C.ink} strokeWidth={2} />;
    return <path d={`M ${S / 2} ${S / 2 - sz} L ${S / 2 + sz} ${S / 2 + sz} L ${S / 2 - sz} ${S / 2 + sz} Z`} fill={fill} stroke={C.ink} strokeWidth={2} />;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตาราง 3×3: หากฎแนวนอนกับแนวตั้งแยกกัน', en: '3×3 grid: find the row rule and the column rule separately' }}
      anim={anim}
      controls={
        <Toggle
          label="rule"
          value={rule}
          onChange={setRule}
          options={[
            { value: 'a', label: T(th, 'จุด + ลูกศร', 'Dots + arrow') },
            { value: 'b', label: T(th, 'รูปทรง + สี', 'Shape + shading') },
          ]}
        />
      }
      readout={
        <Readout
          rows={
            rule === 'a'
              ? [
                  { label: T(th, 'ซ้าย→ขวา', 'Left→right'), value: T(th, 'จุด +1', 'dots +1') },
                  { label: T(th, 'บน→ล่าง', 'Top→bottom'), value: T(th, 'ลูกศรหมุน 90° ตามเข็ม', 'arrow turns 90° CW') },
                ]
              : [
                  { label: T(th, 'แถว', 'Row'), value: T(th, 'รูปทรงเดียวกัน', 'same shape') },
                  { label: T(th, 'คอลัมน์', 'Column'), value: T(th, 'ใหญ่ขึ้น สีสลับ', 'bigger, shading alternates') },
                ]
          }
        />
      }
    >
      <Stage w={560} h={260} label={T(th, 'ตาราง 3×3 มีช่องว่าง 1 ช่อง', '3×3 grid with one blank')}>
        {Array.from({ length: 9 }, (_, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const last = i === 8;
          const reveal = last ? shown >= 9 : shown > i;
          return (
            <g key={i} transform={`translate(${ox + c * (S + 6)} ${oy + r * (S + 6)})`}>
              <rect width={S} height={S} rx={8} fill={C.paper} stroke={last ? C.warm : C.faint} strokeWidth={last ? 2 : 1} />
              {reveal ? cell(r, c) : last ? <Label x={S / 2} y={S / 2 + 10} anchor="middle" size={30} weight={600} color={C.warm}>?</Label> : null}
            </g>
          );
        })}
        <Label x={360} y={100} size={13} color={C.dim}>
          {T(th, '1) ดูแถวบนก่อน', '1) Read the top row')}
        </Label>
        <Label x={360} y={124} size={13} color={C.dim}>
          {T(th, '2) ดูคอลัมน์ซ้าย', '2) Read the left column')}
        </Label>
        <Label x={360} y={148} size={13} color={C.dim}>
          {T(th, '3) รวมกฎทั้งสองที่ช่อง ?', '3) Combine both at the ?')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 16. Repeated-pattern line ──────────────────────────────────────────────

export const PATTERN_SETS: { unit: string[]; gap: number; reps: number }[] = [
  { unit: ['A', 'A', 'B', 'C'], gap: 9, reps: 5 },
  { unit: ['3', '3', '4', '5'], gap: 6, reps: 5 },
  { unit: ['●', '■', '■', '▲'], gap: 13, reps: 5 },
];

function PatternFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [set, setSet] = useState(0);
  const p = PATTERN_SETS[set]!;
  const full = Array.from({ length: p.unit.length * p.reps }, (_, i) => p.unit[i % p.unit.length]!);
  const line = full.filter((_, i) => i !== p.gap);
  const anim = useAnim({ duration: p.reps * 1.1 + 0.8 });
  const { reset } = anim;
  useEffect(() => reset(), [set, reset]);
  const chunk = Math.floor(anim.t / 1.1);
  const gapChunk = Math.floor(p.gap / p.unit.length);
  const found = chunk > gapChunk;
  const W = 24;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'หาลำดับที่ซ้ำ แล้วหาจุดที่ขาด', en: 'Find the repeating unit, then the break' }}
      anim={anim}
      controls={<Toggle label="set" value={String(set)} onChange={(v) => setSet(Number(v))} options={PATTERN_SETS.map((s, k) => ({ value: String(k), label: s.unit.join(' ') }))} />}
      readout={
        <Readout
          rows={[
            { label: T(th, 'หน่วยที่ซ้ำ', 'Unit'), value: p.unit.join(' ') },
            { label: T(th, 'ตัวที่ขาด', 'Missing'), value: found ? p.unit[p.gap % p.unit.length]! : '?', strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={170} label={T(th, 'แถวสัญลักษณ์ที่ซ้ำ', 'Repeating symbol line')}>
        {full.map((s, i) => {
          const isGap = i === p.gap;
          const c = Math.floor(i / p.unit.length);
          const x = 30 + i * W;
          return (
            <g key={i}>
              {c === Math.min(chunk, p.reps - 1) && i % p.unit.length === 0 && (
                <rect x={x - 4} y={48} width={p.unit.length * W} height={44} rx={8} fill="none" stroke={c === gapChunk ? C.warm : C.accent} strokeWidth={2} />
              )}
              <text x={x + 8} y={78} fontSize={18} textAnchor="middle" fill={isGap ? C.warm : C.ink} fontWeight={600} opacity={isGap && !found ? 0 : 1}>
                {s}
              </text>
              {isGap && <line x1={x - 2} y1={96} x2={x + 18} y2={96} stroke={C.warm} strokeWidth={3} />}
            </g>
          );
        })}
        <Label x={30} y={130} size={12} color={C.dim}>
          {T(th, `แถวที่โจทย์ให้ (${line.length} ตัว):`, `As printed (${line.length} items):`)} {line.join(' ')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 17. Walking the dots ───────────────────────────────────────────────────

function DotsFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [rule, setRule] = useState<'same' | 'double' | 'alt'>('double');
  const [bpm, setBpm] = useState(60);
  const beat = 60 / bpm;
  const anim = useAnim({ duration: 12 * beat + 0.5 });
  const { reset } = anim;
  useEffect(() => reset(), [rule, bpm, reset]);
  const n = Math.min(12, Math.floor(anim.t / beat));
  const left = Math.min(11, n);
  const right = Math.min(15, rule === 'same' ? n : rule === 'double' ? n * 2 : Math.floor((n + 1) / 2) * 1 + Math.floor(n / 2) * 2);
  const flash = anim.t % beat < 0.15 && anim.playing;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เดินตามจุด: สองมือ คนละจังหวะ', en: 'Walking the dots: two hands, two rhythms' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="rule"
            value={rule}
            onChange={setRule}
            options={[
              { value: 'same', label: T(th, 'เท่ากัน', 'Same') },
              { value: 'double', label: T(th, 'ขวา 2 เท่า', 'Right ×2') },
              { value: 'alt', label: T(th, 'ขวา 1-2-1-2', 'Right 1-2-1-2') },
            ]}
          />
          <Slider label={T(th, 'จังหวะ (ครั้ง/นาที)', 'Beat (per minute)')} value={bpm} min={30} max={120} step={5} onChange={setBpm} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: T(th, 'จังหวะที่', 'Beat'), value: n, strong: true },
            { label: T(th, 'มือซ้าย จุดที่', 'Left dot'), value: left + 1 },
            { label: T(th, 'มือขวา จุดที่', 'Right dot'), value: right + 1 },
          ]}
        />
      }
    >
      <Stage w={560} h={200} label={T(th, 'จุดสองแถวกับปากกาสองด้าม', 'Two rows of dots and two pens')}>
        {[0, 1].map((row) => (
          <g key={row}>
            {Array.from({ length: 16 }, (_, i) => (
              <circle key={i} cx={40 + i * 31} cy={70 + row * 70} r={9} fill={C.paper} stroke={C.faint} strokeWidth={1.5} />
            ))}
          </g>
        ))}
        <circle cx={40 + left * 31} cy={70} r={11} fill={C.accent} />
        <circle cx={40 + right * 31} cy={140} r={11} fill={C.warm} />
        <Label x={20} y={45} size={12} color={C.accent} weight={600}>
          {T(th, 'มือซ้าย', 'Left hand')}
        </Label>
        <Label x={20} y={115} size={12} color={C.warm} weight={600}>
          {T(th, 'มือขวา', 'Right hand')}
        </Label>
        <circle cx={530} cy={30} r={8} fill={flash ? C.green : C.faint} />
        <Label x={516} y={34} anchor="end" size={12} color={C.dim}>
          {T(th, 'นับออกเสียง', 'Count aloud')} {n}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 18. Mirror vs rotation ─────────────────────────────────────────────────

type Xf = 'mirror-v' | 'mirror-h' | 'rot90' | 'rot180';

function MirrorFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [xf, setXf] = useState<Xf>('mirror-v');
  const anim = useAnim({ duration: 1.6 });
  const { reset } = anim;
  useEffect(() => reset(), [xf, reset]);
  const k = Math.min(1, anim.t / 1.6);
  const e = 1 - Math.pow(1 - k, 3);
  const shape = 'M -30 -40 L 30 -40 L 30 -24 L -12 -24 L -12 -8 L 18 -8 L 18 8 L -12 8 L -12 40 L -30 40 Z'; // an "F"
  const tf =
    xf === 'mirror-v' ? `scale(${1 - 2 * e} 1)` : xf === 'mirror-h' ? `scale(1 ${1 - 2 * e})` : xf === 'rot90' ? `rotate(${90 * e})` : `rotate(${180 * e})`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ภาพในกระจก ≠ ภาพหมุน', en: 'A mirror image is not a rotation' }}
      anim={anim}
      controls={
        <Toggle
          label="transform"
          value={xf}
          onChange={setXf}
          options={[
            { value: 'mirror-v', label: T(th, 'กระจกตั้ง', 'Vertical mirror') },
            { value: 'mirror-h', label: T(th, 'กระจกนอน', 'Horizontal mirror') },
            { value: 'rot90', label: T(th, 'หมุน 90°', 'Rotate 90°') },
            { value: 'rot180', label: T(th, 'หมุน 180°', 'Rotate 180°') },
          ]}
        />
      }
      readout={
        <Readout
          rows={[
            {
              label: T(th, 'ผล', 'Result'),
              value: xf.startsWith('mirror') ? T(th, 'กลับด้าน (หมุนกลับไม่ได้)', 'Flipped (no rotation undoes it)') : T(th, 'หมุนกลับได้', 'Can be turned back'),
              strong: true,
            },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={T(th, 'ตัว F ต้นฉบับและภาพที่แปลงแล้ว', 'Original F and the transformed copy')}>
        <g transform="translate(150 115)">
          <path d={shape} fill={C.accent} />
        </g>
        <Label x={150} y={200} anchor="middle" size={12} color={C.dim}>
          {T(th, 'ต้นฉบับ', 'Original')}
        </Label>
        {xf === 'mirror-v' && <line x1={280} y1={30} x2={280} y2={200} stroke={C.dim} strokeDasharray="5 4" />}
        {xf === 'mirror-h' && <line x1={330} y1={115} x2={490} y2={115} stroke={C.dim} strokeDasharray="5 4" />}
        <g transform={`translate(410 115) ${tf}`}>
          <path d={shape} fill={xf.startsWith('mirror') ? C.warm : C.green} />
        </g>
        <Label x={410} y={200} anchor="middle" size={12} color={C.dim}>
          {xf.startsWith('mirror') ? T(th, 'ภาพสะท้อน', 'Mirror image') : T(th, 'ภาพหมุน', 'Rotated')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const tutor2Figures: Record<string, ComponentType<FigureProps>> = {
  'tut2-names': NamesFigure,
  'tut2-costs': CostFigure,
  'tut2-orgs': OrgsFigure,
  'tut2-lapse': LapseFigure,
  'tut2-controls': ControlsFigure,
  'tut2-phonetic': PhoneticFigure,
  'tut2-pace': PaceFigure,
  'tut2-tenses': TenseFigure,
  'tut2-tg-timeline': TgTimelineFigure,
  'tut2-load': LoadFigure,
  'tut2-cube-net': CubeNetFigure,
  'tut2-clock': ClockFigure,
  'tut2-symbols': SymbolFigure,
  'tut2-turns': TurnsFigure,
  'tut2-grid': GridRuleFigure,
  'tut2-pattern': PatternFigure,
  'tut2-dots': DotsFigure,
  'tut2-mirror': MirrorFigure,
};
