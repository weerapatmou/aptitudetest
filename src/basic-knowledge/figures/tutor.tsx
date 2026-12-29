import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, deg, fmt, useAnim } from './kit';

// Tutor course figures (part A: math, physics, aviation). Ids use the `tut-` prefix.

const FONT = 'Nunito, Anuphan, sans-serif';
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** A small side-view airliner pointing right, centred on (0,0). */
function Plane({ scale = 1, color = C.ink }: { scale?: number; color?: string }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M -34 -3 Q -30 -8 -20 -8 L 24 -8 Q 34 -8 38 0 Q 34 6 24 6 L -26 6 Q -32 6 -34 2 Z" fill={C.paper} stroke={color} strokeWidth={1.6} />
      <path d="M -26 -8 L -34 -22 L -27 -22 L -16 -8 Z" fill={color} />
      <path d="M -4 2 L -16 14 L -9 14 L 8 2 Z" fill={color} opacity={0.85} />
      <circle cx={30} cy={-3} r={1.6} fill={color} />
    </g>
  );
}

// ─── Math ────────────────────────────────────────────────────────────────────

/** Age timeline: two people age together; the difference never changes, the ratio does. */
function AgeTimelineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [older, setOlder] = useState(params?.older ?? 30);
  const [younger, setYounger] = useState(params?.younger ?? 10);
  const anim = useAnim({ duration: 8, loop: true });
  const shift = Math.round(-10 + (anim.t / 8) * 40); // sweeps −10 … +30 years
  const [manual, setManual] = useState<number | null>(null);
  const yrs = manual ?? shift;
  const a = older + yrs;
  const b = younger + yrs;
  const valid = b >= 0;
  const x0 = 90;
  const px = 4.5; // px per year
  const bar = (age: number, y: number, color: string, name: string) => (
    <g>
      <Label x={20} y={y + 18} size={13} weight={600} color={color}>
        {name}
      </Label>
      <rect x={x0} y={y} width={Math.max(0, age) * px} height={26} rx={6} fill={color} opacity={0.85} />
      <Label x={x0 + Math.max(0, age) * px + 8} y={y + 18} size={13} weight={600}>
        {fmt(Math.max(0, age), 0)}
      </Label>
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อายุเดินไปพร้อมกัน: ผลต่างคงที่ แต่อัตราส่วนเปลี่ยน', en: 'Ages move together: the gap stays, the ratio changes' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อายุกัปตันวันนี้' : 'Captain today'} value={older} min={20} max={60} unit={th ? 'ปี' : 'yr'} onChange={setOlder} />
          <Slider label={th ? 'อายุนักบินผู้ช่วยวันนี้' : 'First Officer today'} value={younger} min={5} max={40} unit={th ? 'ปี' : 'yr'} onChange={setYounger} />
          <Slider
            label={th ? 'เลื่อนเวลา (ปี, ลบ = อดีต)' : 'Shift time (years, minus = past)'}
            value={yrs}
            min={-10}
            max={30}
            onChange={(v) => {
              anim.pause();
              setManual(v);
            }}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ปีที่ดู' : 'Year', value: yrs === 0 ? (th ? 'วันนี้' : 'today') : yrs > 0 ? `+${yrs}` : `${yrs}` },
            { label: th ? 'ผลต่างอายุ' : 'Age gap', value: `${older - younger}`, color: C.green },
            { label: th ? 'อัตราส่วน' : 'Ratio', value: valid && b > 0 ? `${fmt(a / b, 2)} : 1` : '—', strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={190} label={th ? 'แถบอายุสองคนบนเส้นเวลา' : 'Two age bars on a timeline'}>
        {bar(a, 40, C.accent, th ? 'กัปตัน' : 'Captain')}
        {bar(b, 100, C.teal, 'FO')}
        <line x1={x0} y1={30} x2={x0} y2={140} stroke={C.dim} />
        <Label x={280} y={172} anchor="middle" size={12} color={C.dim}>
          {th ? `ช่องว่างระหว่างสองแถบ = ${older - younger} ปีเสมอ` : `The gap between the bars is always ${older - younger} years`}
        </Label>
        <Label x={540} y={24} anchor="end" size={13} weight={600} color={C.warm}>
          {yrs === 0 ? (th ? 'ตอนนี้' : 'Now') : yrs > 0 ? (th ? `อีก ${yrs} ปี` : `In ${yrs} years`) : th ? `${-yrs} ปีก่อน` : `${-yrs} years ago`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

/** Man-days: the job is a fixed area (workers × days). Fewer workers → more days. */
function ManDaysFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [workers, setWorkers] = useState(params?.workers ?? 12);
  const [days, setDays] = useState(params?.days ?? 15);
  const [change, setChange] = useState(params?.change ?? -3);
  const total = workers * days; // man-days of the job (user chooses the job size)
  const after = Math.max(1, workers + change);
  const newDays = total / after;
  const anim = useAnim({ duration: 5 });
  const { reset } = anim;
  useEffect(() => reset(), [workers, days, change, reset]);
  const W = 500;
  const maxDays = Math.max(days, newDays, 1);
  const dx = W / maxDays;
  const maxW = Math.max(workers, after, 1);
  const cell = Math.min(10, 110 / maxW);
  const fillA = clamp(anim.t / 2.2, 0, 1);
  const fillB = clamp((anim.t - 2.5) / 2.2, 0, 1);
  const rows = (n: number, y: number, d: number, color: string, f: number) => (
    <g>
      <rect x={30} y={y} width={d * dx} height={n * cell} fill="none" stroke={color} strokeDasharray="4 3" />
      <rect x={30} y={y} width={d * dx * f} height={n * cell} fill={color} opacity={0.75} />
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'งานคงที่ = คน × วัน (พื้นที่สี่เหลี่ยมเท่ากัน)', en: 'The job is fixed: workers × days (same area)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'จำนวนช่างเดิม' : 'Original workers'} value={workers} min={2} max={30} onChange={setWorkers} />
          <Slider label={th ? 'วันที่ใช้เดิม' : 'Original days'} value={days} min={2} max={40} onChange={setDays} />
          <Slider label={th ? 'คนเปลี่ยน (ลบ = ลาป่วย)' : 'Change in workers (minus = off sick)'} value={change} min={-Math.max(1, workers - 1)} max={20} onChange={setChange} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'งานทั้งหมด' : 'Total work', value: `${total} ${th ? 'คน-วัน' : 'man-days'}`, strong: true },
            { label: th ? 'คนใหม่' : 'New crew', value: `${after}` },
            { label: th ? 'วันใหม่ = งาน ÷ คน' : '{New} days = work ÷ crew', value: `${fmt(newDays, 2)}`, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'พื้นที่คน-วันก่อนและหลังเปลี่ยนจำนวนคน' : 'Man-day areas before and after the crew changes'}>
        <Label x={30} y={26} size={12} color={C.dim}>
          {th ? `เดิม: ${workers} คน × ${days} วัน` : `Before: ${workers} × ${days} days`}
        </Label>
        {rows(workers, 34, days, C.accent, fillA)}
        <Label x={30} y={34 + workers * cell + 30} size={12} color={C.dim}>
          {th ? `ใหม่: ${after} คน × ${fmt(newDays, 2)} วัน` : `After: ${after} × ${fmt(newDays, 2)} days`}
        </Label>
        {rows(after, 34 + workers * cell + 38, newDays, C.warm, fillB)}
      </Stage>
    </FigureFrame>
  );
}

/** 3° descent profile: top of descent ≈ 3 NM per 1000 ft, rate ≈ 5 × groundspeed. */
function DescentFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [alt, setAlt] = useState(params?.alt ?? 30000);
  const [gs, setGs] = useState(params?.gs ?? 420);
  const anim = useAnim({ duration: 6, loop: true });
  const tod = (alt / 1000) * 3; // NM
  const rod = gs * 5; // ft/min
  const minutes = alt / rod;
  const x0 = 40;
  const x1 = 520;
  const yTop = 50;
  const yGnd = 230;
  const f = (anim.t % 6) / 6;
  const px = x0 + (x1 - x0) * f;
  const py = yTop + (yGnd - yTop) * f;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ร่อนลง 3°: เริ่มร่อนที่ไหน และลดระดับเร็วแค่ไหน', en: '3° descent: where to start and how fast to sink' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ระดับบิน' : 'Altitude'} value={alt} min={2000} max={40000} step={1000} unit="ft" onChange={setAlt} />
          <Slider label={th ? 'ความเร็วเทียบพื้น (GS)' : 'Groundspeed (GS)'} value={gs} min={90} max={500} step={10} unit="kt" onChange={setGs} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'TOD ≈ ft/1000 × 3', value: `${fmt(tod, 0)} NM`, strong: true, color: C.accent },
            { label: 'ROD ≈ GS × 5', value: `${fmt(rod, 0)} ft/min`, strong: true, color: C.warm },
            { label: th ? 'เวลาร่อน' : 'Time to descend', value: `${fmt(minutes, 1)} min` },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'แนวร่อนลง 3 องศา' : 'A 3-degree descent path'}>
        <line x1={20} y1={yGnd} x2={540} y2={yGnd} stroke={C.dim} strokeWidth={2} />
        <rect x={x1 - 10} y={yGnd - 3} width={40} height={6} fill={C.ink} />
        <line x1={x0} y1={yTop} x2={x1} y2={yGnd} stroke={C.accent} strokeWidth={2} strokeDasharray="6 5" />
        <line x1={x0} y1={yTop} x2={x0} y2={yGnd} stroke={C.faint} strokeDasharray="3 4" />
        <Label x={x0 + 6} y={yTop - 12} size={12} weight={600} color={C.accent}>
          TOD · {fmt(alt, 0)} ft
        </Label>
        <Label x={(x0 + x1) / 2} y={yGnd + 22} anchor="middle" size={12} color={C.dim}>
          ← {fmt(tod, 0)} NM →
        </Label>
        <Label x={x1 + 10} y={yGnd - 10} anchor="middle" size={11} color={C.dim}>
          RWY
        </Label>
        <g transform={`translate(${px} ${py - 8}) rotate(${(Math.atan2(yGnd - yTop, x1 - x0) * 180) / Math.PI})`}>
          <Plane scale={0.75} color={C.ink} />
        </g>
      </Stage>
    </FigureFrame>
  );
}

/** Headwind and crosswind components of a wind vector, plus the clock-face rule. */
function CrosswindFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [wind, setWind] = useState(params?.wind ?? 20);
  const [angle, setAngle] = useState(params?.angle ?? 30);
  const anim = useAnim({ duration: 3, loop: true });
  const head = wind * Math.cos(deg(angle));
  const cross = wind * Math.sin(deg(angle));
  const clock = angle >= 60 ? 1 : angle / 60;
  const cx = 200;
  const cy = 150;
  const k = 5;
  const wx = cx - Math.sin(deg(angle)) * wind * k;
  const wy = cy - Math.cos(deg(angle)) * wind * k;
  const dash = (anim.t * 30) % 20;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แตกลมเป็นลมปะทะหน้า (headwind) กับลมขวาง (crosswind)', en: 'Split the wind into headwind and crosswind' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความเร็วลม' : 'Wind speed'} value={wind} min={0} max={40} unit="kt" onChange={setWind} />
          <Slider label={th ? 'มุมลมกับทางวิ่ง' : 'Angle off the runway'} value={angle} min={0} max={90} step={5} unit="°" onChange={setAngle} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'headwind = V cos θ', value: `${fmt(head, 1)} kt`, color: C.accent },
            { label: 'crosswind = V sin θ', value: `${fmt(cross, 1)} kt`, color: C.warm, strong: true },
            { label: th ? 'กฎหน้าปัดนาฬิกา' : 'Clock rule', value: `${fmt(clock * wind, 1)} kt` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'เวกเตอร์ลมเทียบทางวิ่ง' : 'Wind vector against the runway'}>
        <rect x={cx - 16} y={40} width={32} height={240} fill="#cfd8e6" stroke={C.dim} />
        <line x1={cx} y1={50} x2={cx} y2={270} stroke={C.paper} strokeWidth={2} strokeDasharray="12 10" strokeDashoffset={dash} />
        <Label x={cx} y={292} anchor="middle" size={11} color={C.dim}>
          RWY
        </Label>
        <Vec x1={wx} y1={wy} x2={cx} y2={cy} color={C.ink} label={`${wind} kt`} labelDx={-60} labelDy={-wind * 2 - 10} />
        <Vec x1={cx} y1={cy - head * k} x2={cx} y2={cy} color={C.accent} label="HW" labelDx={8} labelDy={-20} dashed />
        <Vec x1={cx - cross * k} y1={cy} x2={cx} y2={cy} color={C.warm} label="XW" labelDx={-40} labelDy={22} dashed />
        <g transform="translate(420 150)">
          <circle r={70} fill={C.paper} stroke={C.grid} />
          {[
            [15, '¼'],
            [30, '½'],
            [45, '¾'],
            [60, '1'],
          ].map(([a, l]) => {
            const r = deg(Number(a));
            return (
              <g key={String(a)}>
                <line x1={0} y1={0} x2={Math.sin(r) * 62} y2={-Math.cos(r) * 62} stroke={C.faint} />
                <text x={Math.sin(r) * 76} y={-Math.cos(r) * 76 + 4} fontSize={12} textAnchor="middle" fill={C.dim} fontFamily={FONT}>
                  {l}
                </text>
              </g>
            );
          })}
          <line x1={0} y1={0} x2={Math.sin(deg(angle)) * 62} y2={-Math.cos(deg(angle)) * 62} stroke={C.warm} strokeWidth={3} strokeLinecap="round" />
          <circle r={4} fill={C.ink} />
          <text x={0} y={96} fontSize={12} textAnchor="middle" fill={C.dim} fontFamily={FONT}>
            {th ? '15°=¼ 30°=½ 45°=¾ 60°+=เต็ม' : '15°=¼ 30°=½ 45°=¾ 60°+=all'}
          </text>
        </g>
      </Stage>
    </FigureFrame>
  );
}

/** Relative speed: two aircraft head-on or one chasing the other. */
function RelativeSpeedFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'toward' | 'chase'>('toward');
  const [v1, setV1] = useState(params?.v1 ?? 400);
  const [v2, setV2] = useState(params?.v2 ?? 300);
  const [gap, setGap] = useState(params?.gap ?? 700);
  const rel = mode === 'toward' ? v1 + v2 : Math.abs(v1 - v2);
  const hours = rel > 0 ? gap / rel : Infinity;
  const dur = 5;
  const anim = useAnim({ duration: dur });
  const { reset } = anim;
  useEffect(() => reset(), [mode, v1, v2, gap, reset]);
  const tHours = Number.isFinite(hours) ? (anim.t / dur) * hours : 0;
  const scale = 460 / Math.max(gap, 1);
  const ax = Math.min(540, 50 + v1 * tHours * scale);
  const bShown = mode === 'toward' ? 510 - v2 * tHours * scale : Math.min(540, 50 + (gap + v2 * tHours) * scale);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความเร็วสัมพัทธ์: บินสวนกันบวก ตามกันลบ', en: 'Relative speed: head-on adds, chasing subtracts' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ทิศ' : 'Direction'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'toward', label: th ? 'บินเข้าหากัน' : 'Head-on' },
              { value: 'chase', label: th ? 'บินตามกัน' : 'Chasing' },
            ]}
          />
          <Slider label={th ? 'ระยะห่างตอนเริ่ม' : 'Starting gap'} value={gap} min={100} max={1500} step={50} unit="NM" onChange={setGap} />
          <Slider label={th ? 'ความเร็วลำ A' : 'Speed A'} value={v1} min={100} max={600} step={10} unit="kt" onChange={setV1} />
          <Slider label={th ? 'ความเร็วลำ B' : 'Speed B'} value={v2} min={100} max={600} step={10} unit="kt" onChange={setV2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: mode === 'toward' ? 'S_rel = S₁ + S₂' : 'S_rel = |S₁ − S₂|', value: `${rel} kt`, strong: true },
            { label: 't = {gap} ÷ S_rel', value: Number.isFinite(hours) ? `${fmt(hours, 2)} h` : th ? 'ไม่มีวันถึง' : 'never', strong: true, color: C.warm },
            { label: th ? 'เป็นนาที' : 'In minutes', value: Number.isFinite(hours) ? `${fmt(hours * 60, 0)} min` : '—' },
          ]}
        />
      }
    >
      <Stage w={560} h={170} label={th ? 'เครื่องบินสองลำบนเส้นทางเดียวกัน' : 'Two aircraft on one track'}>
        <line x1={30} y1={100} x2={540} y2={100} stroke={C.faint} strokeDasharray="4 6" />
        <g transform={`translate(${ax} 90)`}>
          <Plane scale={0.7} color={C.accent} />
        </g>
        <g transform={`translate(${bShown} 90) ${mode === 'toward' ? 'scale(-1 1)' : ''}`}>
          <Plane scale={0.7} color={C.warm} />
        </g>
        <Label x={30} y={140} size={12} color={C.accent} weight={600}>
          A · {v1} kt
        </Label>
        <Label x={540} y={140} anchor="end" size={12} color={C.warm} weight={600}>
          B · {v2} kt
        </Label>
        <Label x={280} y={36} anchor="middle" size={13} color={C.dim}>
          {th ? `เวลาผ่านไป ${fmt(tHours, 2)} ชม.` : `Elapsed ${fmt(tHours, 2)} h`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

/** Right triangle with the special-angle values (correct ones). */
function TrigFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.angle ?? 30);
  const anim = useAnim({ duration: 1.2 });
  const { reset } = anim;
  useEffect(() => reset(), [a, reset]);
  const grow = clamp(anim.t / 1.2, 0, 1);
  const r = deg(a);
  const hyp = 240;
  const ox = 70;
  const oy = 250;
  const bx = ox + hyp * Math.cos(r);
  const by = oy - hyp * Math.sin(r) * grow;
  const exact: Record<number, [string, string, string]> = {
    30: ['1/2', '√3/2', '1/√3'],
    45: ['√2/2', '√2/2', '1'],
    60: ['√3/2', '1/2', '√3'],
  };
  const ex = exact[a];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สามเหลี่ยมมุมฉาก: sin cos tan (ค่าที่ถูกต้อง)', en: 'Right triangle: sin, cos, tan (correct values)' }}
      anim={anim}
      controls={<Slider label={th ? 'มุม θ' : 'Angle θ'} value={a} min={5} max={85} step={5} unit="°" onChange={setA} />}
      readout={
        <Readout
          rows={[
            { label: 'sin θ = opp/hyp', value: ex ? `${ex[0]} ≈ ${fmt(Math.sin(r), 3)}` : fmt(Math.sin(r), 3), color: C.warm },
            { label: 'cos θ = adj/hyp', value: ex ? `${ex[1]} ≈ ${fmt(Math.cos(r), 3)}` : fmt(Math.cos(r), 3), color: C.accent },
            { label: 'tan θ = opp/adj', value: ex ? `${ex[2]} ≈ ${fmt(Math.tan(r), 3)}` : fmt(Math.tan(r), 3), color: C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'สามเหลี่ยมมุมฉากเปลี่ยนมุมได้' : 'A right triangle with an adjustable angle'}>
        <path d={`M ${ox} ${oy} L ${bx} ${oy} L ${bx} ${by} Z`} fill="#dbe7f8" stroke={C.ink} strokeWidth={1.5} />
        <rect x={bx - 14} y={oy - 14} width={14} height={14} fill="none" stroke={C.dim} />
        <line x1={ox} y1={oy} x2={bx} y2={oy} stroke={C.accent} strokeWidth={4} />
        <line x1={bx} y1={oy} x2={bx} y2={by} stroke={C.warm} strokeWidth={4} />
        <Label x={(ox + bx) / 2} y={oy + 20} anchor="middle" size={13} color={C.accent} weight={600}>
          {th ? 'ชิด (adj)' : 'adjacent'}
        </Label>
        <Label x={bx + 8} y={(oy + by) / 2} size={13} color={C.warm} weight={600}>
          {th ? 'ข้าม (opp)' : 'opposite'}
        </Label>
        <Label x={(ox + bx) / 2 - 20} y={(oy + by) / 2 - 10} anchor="middle" size={13} weight={600}>
          {th ? 'ฉาก (hyp)' : 'hypotenuse'}
        </Label>
        <Label x={ox + 40} y={oy - 8} size={13} color={C.dim}>
          {`θ = ${a}°`}
        </Label>
        <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
          {th ? 'ลองตั้ง 30°, 45°, 60° ดูค่าที่ต้องจำ' : 'Try 30°, 45° and 60° for the values to memorise'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Physics ─────────────────────────────────────────────────────────────────

/** Constant acceleration: a car along a road and its v–t graph (area = distance). */
function SuvatFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [u, setU] = useState(params?.u ?? 5);
  const [a, setA] = useState(params?.a ?? 2);
  const T = 6;
  const anim = useAnim({ duration: T });
  const { reset } = anim;
  useEffect(() => reset(), [u, a, reset]);
  const t = anim.t;
  const v = Math.max(0, u + a * t);
  const s = a < 0 && u + a * t < 0 ? (u * u) / (-2 * a) : u * t + 0.5 * a * t * t;
  const vMax = Math.max(u, u + a * T, 1);
  const sMax = Math.max(u * T + 0.5 * a * T * T, (u * u) / Math.max(-2 * a, 1e-9), 1);
  const gx = 300;
  const gy = 40;
  const gw = 230;
  const gh = 160;
  const pt = (tt: number) => {
    const vv = Math.max(0, u + a * tt);
    return [gx + (tt / T) * gw, gy + gh - (vv / vMax) * gh] as const;
  };
  const n = 30;
  const area = [`M ${gx} ${gy + gh}`, ...Array.from({ length: n + 1 }, (_, i) => pt((i / n) * t)).map(([x, y]) => `L ${x} ${y}`), `L ${pt(t)[0]} ${gy + gh} Z`].join(' ');
  const carX = 30 + clamp(s / sMax, 0, 1) * 220;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความเร่งคงที่: พื้นที่ใต้กราฟ v–t = ระยะทาง', en: 'Constant acceleration: area under v–t = distance' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความเร็วต้น u' : 'Initial speed u'} value={u} min={0} max={20} unit="m/s" onChange={setU} />
          <Slider label={th ? 'ความเร่ง a' : 'Acceleration a'} value={a} min={-3} max={5} step={0.5} unit="m/s²" onChange={setA} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 't', value: `${fmt(t, 1)} s` },
            { label: 'v = u + at', value: `${fmt(v, 1)} m/s`, color: C.accent },
            { label: 's = ut + ½at²', value: `${fmt(s, 1)} m`, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={240} label={th ? 'รถเร่งความเร็วและกราฟความเร็ว-เวลา' : 'An accelerating car and its velocity-time graph'}>
        <line x1={20} y1={150} x2={270} y2={150} stroke={C.dim} strokeWidth={2} />
        <g transform={`translate(${carX} 136)`}>
          <rect x={-18} y={-10} width={36} height={14} rx={4} fill={C.accent} />
          <rect x={-10} y={-18} width={18} height={9} rx={3} fill={C.accent} opacity={0.7} />
          <circle cx={-10} cy={6} r={5} fill={C.ink} />
          <circle cx={10} cy={6} r={5} fill={C.ink} />
        </g>
        <Label x={30} y={180} size={12} color={C.dim}>
          {`s = ${fmt(s, 1)} m`}
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="t (s)" yLabel="v (m/s)" />
        <path d={area} fill={C.warm} opacity={0.25} />
        <line x1={pt(0)[0]} y1={pt(0)[1]} x2={pt(T)[0]} y2={pt(T)[1]} stroke={C.accent} strokeWidth={2.5} />
        <circle cx={pt(t)[0]} cy={pt(t)[1]} r={5} fill={C.accent} />
      </Stage>
    </FigureFrame>
  );
}

/** Venturi tube: narrower throat → faster flow → lower pressure (continuity + Bernoulli). */
function VenturiFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [ratio, setRatio] = useState(params?.ratio ?? 2);
  const [v1, setV1] = useState(params?.v1 ?? 10);
  const anim = useAnim({ duration: 4, loop: true });
  const v2 = v1 * ratio;
  const rho = 1.2;
  const dp = 0.5 * rho * (v2 * v2 - v1 * v1);
  const H = 120;
  const h2 = H / ratio;
  const top = (x: number) => {
    if (x < 200) return 150 - H / 2;
    if (x < 260) return 150 - H / 2 + ((x - 200) / 60) * ((H - h2) / 2);
    if (x < 300) return 150 - h2 / 2;
    if (x < 360) return 150 - h2 / 2 - ((x - 300) / 60) * ((H - h2) / 2);
    return 150 - H / 2;
  };
  const speedAt = (x: number) => H / (2 * (150 - top(x)));
  const dots = Array.from({ length: 36 }, (_, i) => {
    const lane = (i % 4) / 3 - 0.5;
    const base = ((i * 47) % 520) + anim.t * 60;
    const x = 20 + (base % 520);
    const half = 150 - top(x);
    return { x, y: 150 + lane * half * 1.6 };
  });
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ท่อเวนจูรี: คอคอดแคบ ลมเร็วขึ้น ความดันลดลง', en: 'Venturi: narrow throat, faster air, lower pressure' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อัตราส่วนพื้นที่ A₁/A₂' : 'Area ratio A₁/A₂'} value={ratio} min={1} max={3} step={0.1} onChange={setRatio} />
          <Slider label={th ? 'ความเร็วขาเข้า v₁' : 'Inlet speed v₁'} value={v1} min={2} max={40} unit="m/s" onChange={setV1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'A₁v₁ = A₂v₂', value: `v₂ = ${fmt(v2, 1)} m/s`, strong: true, color: C.accent },
            { label: 'ΔP = ½ρ(v₂² − v₁²)', value: `${fmt(dp, 0)} Pa`, strong: true, color: C.warm },
            { label: 'ρ (air)', value: '1.2 kg/m³' },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'อากาศไหลผ่านท่อที่แคบลงตรงกลาง' : 'Air flowing through a pipe that narrows in the middle'}>
        <path d={`M 20 ${top(20)} L 200 ${top(200)} L 260 ${top(270)} L 300 ${top(300)} L 360 ${top(360)} L 540 ${top(540)}`} fill="none" stroke={C.ink} strokeWidth={2} />
        <path d={`M 20 ${300 - top(20)} L 200 ${300 - top(200)} L 260 ${300 - top(270)} L 300 ${300 - top(300)} L 360 ${300 - top(360)} L 540 ${300 - top(540)}`} fill="none" stroke={C.ink} strokeWidth={2} />
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={3} fill={C.accent} opacity={0.35 + 0.15 * Math.min(3, speedAt(d.x))} />
        ))}
        {/* manometer columns */}
        {[
          [110, 0],
          [280, dp],
        ].map(([x, p], i) => {
          const hcol = clamp(70 - (Number(p) / Math.max(dp, 1)) * 50, 10, 70);
          return (
            <g key={i}>
              <rect x={Number(x) - 6} y={top(Number(x)) - 80} width={12} height={80} fill={C.paper} stroke={C.dim} />
              <rect x={Number(x) - 6} y={top(Number(x)) - hcol} width={12} height={hcol} fill={i === 0 ? C.accent : C.warm} opacity={0.7} />
              <Label x={Number(x)} y={top(Number(x)) - 88} anchor="middle" size={12} color={C.dim}>
                {i === 0 ? 'P₁' : 'P₂'}
              </Label>
            </g>
          );
        })}
      </Stage>
    </FigureFrame>
  );
}

/** Combined gas law: piston with P and T; balloon mode shows a parcel expanding with altitude. */
function GasFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [p, setP] = useState(params?.p ?? 100);
  const [tc, setTc] = useState(params?.t ?? 27);
  const anim = useAnim({ duration: 10, loop: true });
  const P1 = 100;
  const T1 = 300;
  const V1 = 1;
  const T2 = tc + 273;
  const V2 = (P1 * V1 * T2) / (T1 * p);
  const hMax = 200;
  const hV = clamp((V2 / 3) * hMax, 12, hMax);
  const speed = Math.sqrt(T2 / 300);
  const dots = Array.from({ length: 22 }, (_, i) => {
    const ph = anim.t * speed * (1 + (i % 5) * 0.3) + i;
    const x = 60 + 120 * (0.5 + 0.45 * Math.sin(ph * 1.7 + i));
    const y = 250 - hV * (0.5 + 0.45 * Math.cos(ph * 1.3 + i * 0.7));
    return { x, y };
  });
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎรวมแก๊ส: P₁V₁/T₁ = P₂V₂/T₂ (T เป็นเคลวิน)', en: 'Combined gas law: P₁V₁/T₁ = P₂V₂/T₂ (T in kelvin)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความดัน P₂' : 'Pressure P₂'} value={p} min={25} max={200} step={5} unit="kPa" onChange={setP} />
          <Slider label={th ? 'อุณหภูมิ T₂' : 'Temperature T₂'} value={tc} min={-60} max={150} unit="°C" onChange={setTc} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'เริ่ม' : 'Start', value: '100 kPa · 1.00 L · 300 K' },
            { label: 'T₂ = {°C} + 273', value: `${T2} K` },
            { label: 'V₂ = P₁V₁T₂ / (T₁P₂)', value: `${fmt(V2, 2)} L`, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'ลูกสูบที่มีแก๊สอยู่ข้างใน' : 'A piston holding a gas'}>
        <rect x={50} y={40} width={140} height={215} fill="none" stroke={C.ink} strokeWidth={2} />
        <rect x={52} y={250 - hV} width={136} height={hV} fill={tc > 60 ? '#fde3d0' : tc < 0 ? '#dbeafe' : '#e7eefb'} />
        <rect x={50} y={244 - hV} width={140} height={10} fill={C.dim} />
        <rect x={115} y={20} width={10} height={224 - hV} fill={C.dim} />
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={3.5} fill={C.accent} />
        ))}
        <Vec x1={120} y1={10} x2={120} y2={36} color={C.red} label={`P = ${p} kPa`} labelDx={10} labelDy={8} />
        <g transform="translate(250 30)">
          <Label x={0} y={10} size={13} weight={600}>
            {th ? 'สามกรณีที่ข้อสอบชอบถาม' : 'Three cases exams love'}
          </Label>
          <Label x={0} y={40} size={12} color={C.dim}>
            {th ? 'T คงที่: P₁V₁ = P₂V₂ (บอยล์ Boyle)' : 'T constant: P₁V₁ = P₂V₂ (Boyle)'}
          </Label>
          <Label x={0} y={64} size={12} color={C.dim}>
            {th ? 'P คงที่: V₁/T₁ = V₂/T₂ (ชาร์ลส์ Charles)' : 'P constant: V₁/T₁ = V₂/T₂ (Charles)'}
          </Label>
          <Label x={0} y={88} size={12} color={C.dim}>
            {th ? 'V คงที่: P₁/T₁ = P₂/T₂ (เกย์-ลูสแซก)' : 'V constant: P₁/T₁ = P₂/T₂ ({Gay}-Lussac)'}
          </Label>
          <Label x={0} y={130} size={12} color={C.accent}>
            {th ? 'บินสูงขึ้น ความดันอากาศลด →' : 'Climb, outside pressure falls →'}
          </Label>
          <Label x={0} y={150} size={12} color={C.accent}>
            {th ? 'ถุงขนมและลมในหูขยายตัว' : 'snack bags and middle-ear air expand'}
          </Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

/** Resistor network builder: series or parallel, current dots, Req and I. */
function ResistorFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'series' | 'parallel'>('series');
  const [r1, setR1] = useState(params?.r1 ?? 4);
  const [r2, setR2] = useState(params?.r2 ?? 6);
  const [r3, setR3] = useState(params?.r3 ?? 12);
  const [v, setV] = useState(params?.v ?? 12);
  const anim = useAnim({ duration: 6, loop: true });
  const req = mode === 'series' ? r1 + r2 + r3 : 1 / (1 / r1 + 1 / r2 + 1 / r3);
  const I = v / req;
  const branch = [r1, r2, r3].map((r) => (mode === 'series' ? I : v / r));
  const res = (x: number, y: number, r: number, label: string, vertical = false) => (
    <g transform={`translate(${x} ${y}) ${vertical ? 'rotate(90)' : ''}`}>
      <rect x={-24} y={-9} width={48} height={18} rx={3} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
      <text x={0} y={vertical ? -14 : 4} transform={vertical ? 'rotate(-90)' : undefined} fontSize={11} textAnchor="middle" fill={C.ink} fontFamily={FONT}>
        {label} {r} Ω
      </text>
    </g>
  );
  const dash = -(anim.t * 40 * Math.min(3, I)) % 24;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ต่อตัวต้านทาน: อนุกรมบวกกัน ขนานบวกส่วนกลับ', en: 'Resistors: series add, parallel add reciprocals' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'การต่อ' : 'Connection'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'series', label: th ? 'อนุกรม' : 'Series' },
              { value: 'parallel', label: th ? 'ขนาน' : 'Parallel' },
            ]}
          />
          <Slider label="V" value={v} min={1} max={24} unit="V" onChange={setV} />
          <Slider label="R₁" value={r1} min={1} max={20} unit="Ω" onChange={setR1} />
          <Slider label="R₂" value={r2} min={1} max={20} unit="Ω" onChange={setR2} />
          <Slider label="R₃" value={r3} min={1} max={20} unit="Ω" onChange={setR3} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: mode === 'series' ? 'R = R₁+R₂+R₃' : '1/R = Σ 1/Rᵢ', value: `${fmt(req, 2)} Ω`, strong: true },
            { label: 'I = V/R', value: `${fmt(I, 2)} A`, strong: true, color: C.accent },
            { label: 'P = VI', value: `${fmt(v * I, 1)} W`, color: C.warm },
            ...branch.map((b, i) => ({ label: `I${['₁', '₂', '₃'][i]}`, value: `${fmt(b, 2)} A` })),
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'วงจรตัวต้านทานสามตัว' : 'A circuit with three resistors'}>
        {/* battery */}
        <line x1={60} y1={115} x2={60} y2={145} stroke={C.ink} strokeWidth={3} />
        <line x1={72} y1={122} x2={72} y2={138} stroke={C.ink} strokeWidth={6} />
        <Label x={40} y={170} size={12} weight={600}>
          {v} V
        </Label>
        {mode === 'series' ? (
          <g>
            <path d="M 60 115 L 60 50 L 500 50 L 500 210 L 66 210 L 66 145" fill="none" stroke={C.ink} strokeWidth={2} />
            <path d="M 60 115 L 60 50 L 500 50 L 500 210 L 66 210 L 66 145" fill="none" stroke={C.accent} strokeWidth={3} strokeDasharray="4 20" strokeDashoffset={dash} />
            {res(170, 50, r1, 'R₁')}
            {res(330, 50, r2, 'R₂')}
            {res(330, 210, r3, 'R₃')}
          </g>
        ) : (
          <g>
            <path d="M 60 115 L 60 40 L 240 40 M 66 145 L 66 220 L 240 220" fill="none" stroke={C.ink} strokeWidth={2} />
            {[0, 1, 2].map((i) => {
              const x = 260 + i * 100;
              return (
                <g key={i}>
                  <path d={`M 240 40 L ${x} 40 L ${x} 220 L 240 220`} fill="none" stroke={C.ink} strokeWidth={2} />
                  <path d={`M ${x} 40 L ${x} 220`} fill="none" stroke={C.accent} strokeWidth={3} strokeDasharray="4 20" strokeDashoffset={-(anim.t * 40 * Math.min(3, branch[i]!)) % 24} />
                  {res(x, 130, [r1, r2, r3][i]!, ['R₁', 'R₂', 'R₃'][i]!, true)}
                </g>
              );
            })}
          </g>
        )}
      </Stage>
    </FigureFrame>
  );
}

/** Sound wave in air: speed depends on temperature; λ = v / f. */
function SoundWaveFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [f, setF] = useState(params?.f ?? 170);
  const [tc, setTc] = useState(params?.t ?? 15);
  const anim = useAnim({ duration: 20, loop: true });
  const v = 331 + 0.6 * tc;
  const lam = v / f;
  const pxPerM = 140;
  const k = (2 * Math.PI) / (lam * pxPerM);
  const phase = anim.t * 4;
  const pts = Array.from({ length: 121 }, (_, i) => {
    const x = 30 + i * 4.2;
    return `${i === 0 ? 'M' : 'L'} ${x} ${130 - 50 * Math.sin(k * (x - 30) - phase)}`;
  }).join(' ');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คลื่นเสียงในอากาศ: v = fλ และ v ≈ 331 + 0.6T', en: 'Sound in {air}: v = fλ, v ≈ 331 + 0.6T' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความถี่ f' : 'Frequency f'} value={f} min={50} max={500} step={10} unit="Hz" onChange={setF} />
          <Slider label={th ? 'อุณหภูมิอากาศ' : 'Air temperature'} value={tc} min={-50} max={40} unit="°C" onChange={setTc} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v = 331 + 0.6T', value: `${fmt(v, 1)} m/s`, strong: true, color: C.accent },
            { label: 'λ = v / f', value: `${fmt(lam, 2)} m`, strong: true, color: C.warm },
            { label: th ? 'ที่ 0°C' : 'At 0°C', value: '331 m/s' },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={th ? 'คลื่นเสียงเคลื่อนที่' : 'A travelling sound wave'}>
        <line x1={30} y1={130} x2={540} y2={130} stroke={C.grid} />
        <path d={pts} fill="none" stroke={C.accent} strokeWidth={2.5} />
        {lam * pxPerM < 480 && (
          <g>
            <line x1={30} y1={200} x2={30 + lam * pxPerM} y2={200} stroke={C.warm} strokeWidth={2} />
            <line x1={30} y1={194} x2={30} y2={206} stroke={C.warm} strokeWidth={2} />
            <line x1={30 + lam * pxPerM} y1={194} x2={30 + lam * pxPerM} y2={206} stroke={C.warm} strokeWidth={2} />
            <Label x={30 + (lam * pxPerM) / 2} y={220} anchor="middle" size={12} color={C.warm} weight={600}>
              {`λ = ${fmt(lam, 2)} m`}
            </Label>
          </g>
        )}
        <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
          {th ? 'อากาศเย็นลง เสียงช้าลง (ที่ระดับบินสูงจึงช้ากว่าพื้น)' : 'Colder air, slower sound (slower at cruise altitude)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Aviation ────────────────────────────────────────────────────────────────

/** Four forces with angle of attack and speed; lift rises with α until the stall. */
function FourForcesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [alpha, setAlpha] = useState(params?.alpha ?? 5);
  const [speed, setSpeed] = useState(params?.speed ?? 140);
  const [thrust, setThrust] = useState(params?.thrust ?? 60);
  const anim = useAnim({ duration: 6, loop: true });
  // A simple lift curve: CL rises ~0.1 per degree to a peak near 15°, then drops.
  const cl = alpha <= 15 ? 0.25 + 0.1 * alpha : Math.max(0.3, 1.75 - 0.12 * (alpha - 15));
  const lift = (cl / 0.75) * (speed / 140) ** 2 * 100; // = weight (100) at 5° and 140 kt
  const weight = 100;
  const drag = 20 + 0.004 * (speed - 60) ** 2 * 0.3 + (cl * cl) * 12 * (140 / speed) ** 2;
  const stalled = alpha > 15;
  const climb = lift - weight;
  const cx = 280;
  const cy = 150 - clamp(climb, -40, 40) * 0.4 * Math.sin(anim.t);
  const k = 0.6;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: '4 แรงบนเครื่องบิน: มุมปะทะ (AoA) กับความเร็วกำหนดแรงยก', en: 'Four forces: angle of attack and speed set the lift' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มุมปะทะ α (AoA)' : 'Angle of attack α'} value={alpha} min={-2} max={20} unit="°" onChange={setAlpha} />
          <Slider label={th ? 'ความเร็ว' : 'Airspeed'} value={speed} min={60} max={250} step={5} unit="kt" onChange={setSpeed} />
          <Slider label={th ? 'แรงขับ' : 'Thrust'} value={thrust} min={0} max={100} onChange={setThrust} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'C_L', value: fmt(cl, 2), color: stalled ? C.red : C.ink },
            { label: th ? 'แรงยก L' : 'Lift L', value: fmt(lift, 0), color: C.green },
            { label: th ? 'น้ำหนัก W' : 'Weight W', value: '100' },
            { label: th ? 'แรงขับ − แรงต้าน' : 'Thrust − drag', value: fmt(thrust - drag, 0), color: C.warm },
            { label: th ? 'สถานะ' : 'State', value: stalled ? (th ? 'ร่วง (Stall)' : 'Stall') : climb > 5 ? (th ? 'ไต่' : 'Climb') : climb < -5 ? (th ? 'ลดระดับ' : 'Sink') : th ? 'บินระดับ' : 'Level', strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'แรงสี่แรงบนเครื่องบิน' : 'Four forces on an aircraft'}>
        <g transform={`translate(${cx} ${cy}) rotate(${-alpha})`}>
          <Plane scale={1.5} />
          {stalled &&
            [0, 1, 2].map((i) => (
              <path key={i} d={`M ${-10 + i * 14} -14 q 8 -10 16 0 t 16 0`} fill="none" stroke={C.red} strokeWidth={1.5} opacity={0.6} />
            ))}
        </g>
        <Vec x1={cx} y1={cy} x2={cx} y2={cy - Math.min(lift, 220) * k} color={C.green} label="Lift" />
        <Vec x1={cx} y1={cy} x2={cx} y2={cy + weight * k} color={C.ink} label="Weight" />
        <Vec x1={cx} y1={cy} x2={cx + thrust * 1.6} y2={cy} color={C.accent} label="Thrust" labelDy={18} />
        <Vec x1={cx} y1={cy} x2={cx - drag * 1.6} y2={cy} color={C.warm} label="Drag" labelDx={-36} labelDy={18} />
        <line x1={40} y1={cy} x2={140} y2={cy} stroke={C.faint} strokeDasharray="5 6" />
        <Label x={40} y={cy - 8} size={11} color={C.dim}>
          {th ? 'ลมสัมพัทธ์ (relative wind)' : 'relative wind'}
        </Label>
        {stalled && (
          <Label x={540} y={30} anchor="end" size={14} weight={600} color={C.red}>
            {th ? 'เกินมุมวิกฤต ~15°: อากาศแยกตัว แรงยกหาย' : 'Past the critical angle ~15°: flow separates, lift drops'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

/** Primary flight controls: pick a control, see the surface move and the aircraft rotate about its axis. */
function ControlsFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [ctl, setCtl] = useState<'aileron' | 'elevator' | 'rudder'>('aileron');
  const [defl, setDefl] = useState(15);
  const anim = useAnim({ duration: 4, loop: true });
  const swing = Math.sin((anim.t / 4) * Math.PI * 2);
  const a = defl * swing;
  const info = {
    aileron: { axis: th ? 'แกนตามยาว (longitudinal)' : 'longitudinal axis', motion: th ? 'ม้วน (Roll)' : 'Roll', stick: th ? 'โยกคันบังคับซ้าย-ขวา' : 'stick left / right' },
    elevator: { axis: th ? 'แกนตามขวาง (lateral)' : 'lateral axis', motion: th ? 'ก้มเงย (Pitch)' : 'Pitch', stick: th ? 'ดึง-ดันคันบังคับ' : 'stick back / forward' },
    rudder: { axis: th ? 'แกนตั้ง (vertical)' : 'vertical axis', motion: th ? 'หันหัว (Yaw)' : 'Yaw', stick: th ? 'เหยียบแป้นเท้า (rudder pedals)' : 'rudder pedals' },
  }[ctl];
  // Front view for roll, side view for pitch, top view for yaw.
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'พื้นบังคับหลัก 3 อย่าง กับการหมุนรอบ 3 แกน', en: 'Three primary controls, three axes' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'พื้นบังคับ' : 'Control'}
            value={ctl}
            onChange={setCtl}
            options={[
              { value: 'aileron', label: th ? 'ปีกเล็ก (Aileron)' : 'Aileron' },
              { value: 'elevator', label: th ? 'แพนหางระดับ (Elevator)' : 'Elevator' },
              { value: 'rudder', label: th ? 'หางเสือ (Rudder)' : 'Rudder' },
            ]}
          />
          <Slider label={th ? 'มุมกาง' : 'Deflection'} value={defl} min={5} max={25} unit="°" onChange={setDefl} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'แกน' : 'Axis', value: info.axis },
            { label: th ? 'การเคลื่อนที่' : 'Motion', value: info.motion, strong: true, color: C.accent },
            { label: th ? 'นักบินทำ' : 'Pilot input', value: info.stick },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'เครื่องบินหมุนรอบแกน' : 'Aircraft rotating about an axis'}>
        {ctl === 'aileron' && (
          <g transform={`translate(280 140) rotate(${a * 1.2})`}>
            <line x1={-200} y1={0} x2={200} y2={0} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <circle r={22} fill={C.paper} stroke={C.ink} strokeWidth={2} />
            <line x1={0} y1={-22} x2={0} y2={-60} stroke={C.ink} strokeWidth={4} />
            <line x1={-60} y1={-40} x2={60} y2={-40} stroke={C.ink} strokeWidth={3} />
            <rect x={150} y={-3} width={45} height={6} fill={C.warm} transform={`rotate(${-a} 150 0)`} />
            <rect x={-195} y={-3} width={45} height={6} fill={C.warm} transform={`rotate(${a} -150 0)`} />
          </g>
        )}
        {ctl === 'elevator' && (
          <g transform={`translate(280 140) rotate(${-a * 0.8})`}>
            <Plane scale={3} />
            <rect x={-105} y={-66} width={22} height={6} fill={C.warm} transform={`rotate(${a} -83 -63)`} />
          </g>
        )}
        {ctl === 'rudder' && (
          <g transform={`translate(280 130) rotate(${a * 0.8})`}>
            <rect x={-8} y={-110} width={16} height={220} rx={8} fill={C.paper} stroke={C.ink} strokeWidth={2} />
            <path d="M -8 -10 L -150 30 L -150 42 L -8 20 Z M 8 -10 L 150 30 L 150 42 L 8 20 Z" fill={C.paper} stroke={C.ink} strokeWidth={2} />
            <path d="M -6 85 L -50 102 L -50 110 L -6 100 Z M 6 85 L 50 102 L 50 110 L 6 100 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <rect x={-2} y={100} width={4} height={24} fill={C.warm} transform={`rotate(${-a * 1.5} 0 100)`} />
          </g>
        )}
        <Label x={20} y={28} size={13} weight={600} color={C.accent}>
          {info.motion}
        </Label>
        <Label x={20} y={48} size={12} color={C.dim}>
          {ctl === 'aileron' ? (th ? 'มองจากด้านหน้า' : 'front view') : ctl === 'elevator' ? (th ? 'มองจากด้านข้าง' : 'side view') : th ? 'มองจากด้านบน' : 'top view'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

/** Weight and balance: moments about a datum, CG against forward/aft limits. */
function CgFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [front, setFront] = useState(params?.front ?? 170);
  const [rear, setRear] = useState(params?.rear ?? 150);
  const [bag, setBag] = useState(params?.bag ?? 40);
  const [fuel, setFuel] = useState(params?.fuel ?? 120);
  const empty = { w: 1500, arm: 39 };
  const items = [
    { w: front, arm: 37, label: th ? 'นักบินหน้า' : 'Front seats', color: C.accent },
    { w: rear, arm: 73, label: th ? 'ที่นั่งหลัง' : 'Rear seats', color: C.teal },
    { w: bag, arm: 95, label: th ? 'สัมภาระ' : 'Baggage', color: C.warm },
    { w: fuel, arm: 48, label: th ? 'น้ำมัน' : 'Fuel', color: C.amber },
  ];
  const tw = empty.w + items.reduce((a, i) => a + i.w, 0);
  const mom = empty.w * empty.arm + items.reduce((a, i) => a + i.w * i.arm, 0);
  const cg = mom / tw;
  const fwd = 35;
  const aft = 47;
  const ok = cg >= fwd && cg <= aft;
  const anim = useAnim({ duration: 1 });
  const { reset } = anim;
  useEffect(() => reset(), [front, rear, bag, fuel, reset]);
  const X = (arm: number) => 40 + arm * 4.8;
  const tilt = clamp((cg - 41) * 1.2, -8, 8) * clamp(anim.t, 0, 1);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'น้ำหนักและสมดุล: CG = ผลรวมโมเมนต์ ÷ น้ำหนักรวม', en: 'Weight and balance: CG = total moment ÷ total weight' }}
      anim={anim}
      controls={
        <>
          <Slider label={items[0]!.label} value={front} min={0} max={250} step={5} unit="lb" onChange={setFront} />
          <Slider label={items[1]!.label} value={rear} min={0} max={350} step={5} unit="lb" onChange={setRear} />
          <Slider label={items[2]!.label} value={bag} min={0} max={120} step={5} unit="lb" onChange={setBag} />
          <Slider label={items[3]!.label} value={fuel} min={0} max={300} step={10} unit="lb" onChange={setFuel} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'น้ำหนักรวม' : 'Total weight', value: `${tw} lb` },
            { label: th ? 'โมเมนต์รวม' : 'Total moment', value: `${fmt(mom, 0)} lb·in` },
            { label: 'CG', value: `${fmt(cg, 1)} in`, strong: true, color: ok ? C.green : C.red },
            { label: th ? 'ช่วงที่อนุญาต' : 'Limits', value: `${fwd}–${aft} in` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'คานน้ำหนักกับจุดศูนย์ถ่วง' : 'A loading beam and its centre of gravity'}>
        <g transform={`rotate(${tilt} ${X(cg)} 150)`}>
          <rect x={30} y={140} width={500} height={14} rx={6} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <rect x={X(fwd)} y={136} width={X(aft) - X(fwd)} height={22} fill={C.green} opacity={0.15} />
          {items.map((it) => (
            <g key={it.label}>
              <rect x={X(it.arm) - 12} y={140 - Math.max(6, it.w / 4)} width={24} height={Math.max(6, it.w / 4)} rx={3} fill={it.color} opacity={0.85} />
              <Label x={X(it.arm)} y={128 - Math.max(6, it.w / 4)} anchor="middle" size={11} color={it.color} weight={600}>
                {it.w}
              </Label>
            </g>
          ))}
        </g>
        <path d={`M ${X(cg)} 160 l -12 22 h 24 Z`} fill={ok ? C.green : C.red} />
        <Label x={X(cg)} y={200} anchor="middle" size={12} weight={600} color={ok ? C.green : C.red}>
          CG {fmt(cg, 1)}
        </Label>
        <line x1={40} y1={225} x2={40} y2={240} stroke={C.dim} />
        <Label x={44} y={238} size={11} color={C.dim}>
          {th ? 'จุดอ้างอิง (datum) = 0' : 'datum = 0'}
        </Label>
        <Label x={X(fwd)} y={225} anchor="middle" size={10} color={C.dim}>
          fwd {fwd}
        </Label>
        <Label x={X(aft)} y={225} anchor="middle" size={10} color={C.dim}>
          aft {aft}
        </Label>
        <Label x={540} y={30} anchor="end" size={13} weight={600} color={ok ? C.green : C.red}>
          {ok ? (th ? 'อยู่ในช่วง' : 'Within limits') : cg < fwd ? (th ? 'CG หน้าเกิน: เงยหัวยาก' : 'CG too far forward: hard to raise the nose') : th ? 'CG หลังเกิน: ไม่เสถียร' : 'CG too far aft: unstable'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

/** Lapse rates: a rising air parcel cools 3°C/1000 ft dry; cloud base where it meets the dew point. */
function LapseFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [t0, setT0] = useState(params?.t ?? 30);
  const [td, setTd] = useState(params?.td ?? 20);
  const [env, setEnv] = useState(params?.env ?? 2);
  const anim = useAnim({ duration: 6, loop: true });
  const tdv = Math.min(td, t0);
  const base = Math.max(0, ((t0 - tdv) / 2.5) * 1000); // ft
  const maxFt = 10000;
  const gx = 60;
  const gy = 30;
  const gw = 300;
  const gh = 220;
  const X = (t: number) => gx + ((t + 20) / 60) * gw;
  const Y = (ft: number) => gy + gh - (ft / maxFt) * gh;
  const parcelT = (ft: number) => (ft <= base ? t0 - 3 * (ft / 1000) : t0 - 3 * (base / 1000) - 1.5 * ((ft - base) / 1000));
  const envT = (ft: number) => t0 - env * (ft / 1000);
  const ft = (anim.t / 6) * maxFt;
  const unstable = env > 3;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อุณหภูมิลดตามความสูง: ฐานเมฆ และอากาศเสถียร/ไม่เสถียร', en: 'Temperature with height: cloud base and stability' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อุณหภูมิผิวพื้น' : 'Surface temperature'} value={t0} min={0} max={40} unit="°C" onChange={setT0} />
          <Slider label={th ? 'จุดน้ำค้าง (dew point)' : 'Dew point'} value={tdv} min={-10} max={t0} unit="°C" onChange={setTd} />
          <Slider label={th ? 'อัตราลดของอากาศรอบข้าง' : 'Environmental lapse rate'} value={env} min={0} max={4} step={0.5} unit="°C/1000 ft" onChange={setEnv} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ฐานเมฆ ≈ (T−T_d)/2.5 × 1000' : 'Cloud base ≈ (T−T_d)/2.5 × 1000', value: `${fmt(base, 0)} ft`, strong: true, color: C.accent },
            { label: 'ISA', value: '2 °C/1000 ft' },
            { label: th ? 'อากาศแห้งยกตัว' : 'Dry parcel', value: '3 °C/1000 ft' },
            { label: th ? 'สภาพ' : 'Air mass', value: unstable ? (th ? 'ไม่เสถียร' : 'Unstable') : th ? 'เสถียร' : 'Stable', color: unstable ? C.red : C.green, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'กราฟอุณหภูมิกับความสูง' : 'Temperature against height'}>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="°C" yLabel="ft" />
        <line x1={X(envT(0))} y1={Y(0)} x2={X(envT(maxFt))} y2={Y(maxFt)} stroke={C.dim} strokeWidth={2} strokeDasharray="6 5" />
        <path
          d={Array.from({ length: 21 }, (_, i) => {
            const f = (i / 20) * maxFt;
            return `${i === 0 ? 'M' : 'L'} ${X(parcelT(f))} ${Y(f)}`;
          }).join(' ')}
          fill="none"
          stroke={C.accent}
          strokeWidth={2.5}
        />
        {base <= maxFt && (
          <g>
            <line x1={gx} y1={Y(base)} x2={gx + gw} y2={Y(base)} stroke={C.faint} strokeDasharray="3 4" />
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={420 + i * 34} cy={Y(base) - 6} rx={26} ry={12} fill={C.paper} stroke={C.faint} />
            ))}
          </g>
        )}
        <circle cx={X(parcelT(ft))} cy={Y(ft)} r={7} fill={C.warm} />
        <Label x={X(parcelT(ft)) + 10} y={Y(ft) + 4} size={11} color={C.warm} weight={600}>
          {fmt(parcelT(ft), 1)}°C
        </Label>
        <Label x={400} y={260} size={11} color={C.dim}>
          {th ? '— ก้อนอากาศ · - - อากาศรอบข้าง' : '— parcel · - - environment'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

/** ICAO airspace classes as a simplified cross-section. */
function AirspaceFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [cls, setCls] = useState<'A' | 'B' | 'C' | 'D' | 'E' | 'G'>('C');
  const anim = useAnim({ duration: 8, loop: true });
  const info: Record<string, { th: string; en: string }> = {
    A: { th: 'IFR เท่านั้น ห้าม VFR · ATC แยกเครื่องทุกลำ · มักเป็นระดับสูง', en: 'IFR only, no VFR · ATC separates everyone · usually the high levels' },
    B: { th: 'รอบสนามบินที่หนาแน่นมาก · ต้องได้ clearance · ATC แยกเครื่องทุกลำทั้ง IFR และ VFR', en: 'Around the busiest airports · clearance required · ATC separates everyone, IFR and VFR' },
    C: { th: 'ต้องได้ ATC clearance · IFR ถูกแยกจากทั้ง IFR และ VFR · VFR ได้ข้อมูลจราจร VFR ลำอื่น', en: 'ATC clearance needed · IFR separated from IFR and VFR · VFR gets traffic info on other VFR' },
    D: { th: 'มักเป็นรอบสนามบินที่มีหอ · ต้องได้ clearance · แยกเฉพาะ IFR กับ IFR ที่เหลือได้ข้อมูลจราจร', en: 'Often around towered airports · clearance needed · only IFR is separated from IFR; the rest get traffic info' },
    E: { th: 'ควบคุมสำหรับ IFR · VFR บินได้โดยไม่ต้องขอ clearance', en: 'Controlled for IFR · VFR may fly without a clearance' },
    G: { th: 'ไม่ควบคุม · ได้แค่บริการข้อมูลการบิน (FIS)', en: 'Uncontrolled · flight information service only' },
  };
  const band = (c: string, d: string, fill: string) => (
    <path d={d} fill={fill} stroke={cls === c ? C.ink : C.faint} strokeWidth={cls === c ? 2.5 : 1} opacity={cls === c ? 0.9 : 0.55} onClick={() => setCls(c as typeof cls)} style={{ cursor: 'pointer' }} />
  );
  const px = 40 + ((anim.t / 8) * 480) % 480;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ประเภทห้วงอากาศ (Airspace) แบบภาพตัดขวาง', en: 'Airspace classes in cross-section' }}
      anim={anim}
      controls={
        <Toggle
          label={th ? 'ประเภท' : 'Class'}
          value={cls}
          onChange={setCls}
          options={(['A', 'B', 'C', 'D', 'E', 'G'] as const).map((c) => ({ value: c, label: `Class ${c}` }))}
        />
      }
      readout={<div className="max-w-xs text-sm text-text leading-relaxed rounded-xl border border-border bg-bg-card px-3 py-2">{th ? info[cls]!.th : info[cls]!.en}</div>}
    >
      <Stage w={560} h={280} label={th ? 'ห้วงอากาศแต่ละประเภท' : 'Each class of airspace'}>
        {band('A', 'M 20 20 H 540 V 70 H 20 Z', '#c7d2fe')}
        {band('E', 'M 20 70 H 540 V 240 H 20 Z', '#e0f2fe')}
        {band('B', 'M 200 90 H 360 V 140 H 390 V 190 H 410 V 240 H 150 V 190 H 170 V 140 H 200 Z', '#bfdbfe')}
        {band('C', 'M 450 150 H 530 V 200 H 540 V 240 H 440 V 200 H 450 Z', '#a5f3fc')}
        {band('D', 'M 40 190 H 110 V 240 H 40 Z', '#bae6fd')}
        {band('G', 'M 20 240 H 540 V 262 H 20 Z', '#fef3c7')}
        <line x1={20} y1={262} x2={540} y2={262} stroke={C.dim} strokeWidth={2} />
        {[
          ['A', 280, 50],
          ['E', 480, 110],
          ['B', 280, 200],
          ['C', 490, 225],
          ['D', 75, 220],
          ['G', 280, 256],
        ].map(([c, x, y]) => (
          <Label key={String(c)} x={Number(x)} y={Number(y)} anchor="middle" size={14} weight={600} color={cls === c ? C.ink : C.dim}>
            {String(c)}
          </Label>
        ))}
        <g transform={`translate(${px} 100)`}>
          <Plane scale={0.55} color={C.accent} />
        </g>
      </Stage>
    </FigureFrame>
  );
}

/** Dynamic stability modes as an oscillation trace plus the aircraft attitude. */
function StabilityFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'phugoid' | 'short' | 'dutch' | 'spiral'>('phugoid');
  const [damp, setDamp] = useState(0.15);
  const T = 10;
  const anim = useAnim({ duration: T });
  const { reset } = anim;
  useEffect(() => reset(), [mode, damp, reset]);
  const spec = {
    phugoid: { w: 1.0, amp: 1, th: 'Phugoid: แลกความสูงกับความเร็วช้า ๆ คาบยาว (หลายสิบวินาที)', en: 'Phugoid: slow trade of height and speed, long period (tens of seconds)', axis: 'pitch + altitude' },
    short: { w: 5, amp: 1, th: 'Short period: ก้มเงยเร็วมาก ปกติหน่วงหายเองในไม่กี่วินาที', en: 'Short period: quick pitch bobbing, normally damped within seconds', axis: 'pitch' },
    dutch: { w: 2.5, amp: 1, th: 'Dutch roll: หันหัวและม้วนสลับกันเป็นเลข 8 แก้ด้วย yaw damper', en: 'Dutch roll: yaw and roll swapping in a figure eight; the yaw damper fixes it', axis: 'yaw + roll' },
    spiral: { w: 0, amp: 1, th: 'Spiral: ม้วนเอียงเพิ่มขึ้นช้า ๆ โดยไม่แกว่ง ถ้าไม่แก้จะดำดิ่งเป็นเกลียว', en: 'Spiral: bank slowly grows with no oscillation; uncorrected it becomes a spiral dive', axis: 'roll' },
  }[mode];
  const z = mode === 'short' ? Math.max(damp, 0.4) : damp;
  const y = (t: number) => (mode === 'spiral' ? Math.min(1.5, 0.08 * Math.exp((0.35 - damp) * t)) : spec.amp * Math.exp(-z * t) * Math.cos(spec.w * t));
  const gx = 40;
  const gy = 40;
  const gw = 300;
  const gh = 180;
  const P = (t: number) => `${gx + (t / T) * gw} ${gy + gh / 2 - clamp(y(t), -1.5, 1.5) * (gh / 3.2)}`;
  const n = Math.max(2, Math.round((anim.t / T) * 200));
  const path = Array.from({ length: n }, (_, i) => `${i === 0 ? 'M' : 'L'} ${P((i / 199) * T)}`).join(' ');
  const now = clamp(y(anim.t), -1.5, 1.5);
  const att = mode === 'dutch' || mode === 'spiral' ? now * 25 : now * 15;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เสถียรภาพเชิงพลวัต: การแกว่งแต่ละโหมด', en: 'Dynamic stability: the oscillation modes' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'โหมด' : 'Mode'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'phugoid', label: 'Phugoid' },
              { value: 'short', label: 'Short period' },
              { value: 'dutch', label: 'Dutch roll' },
              { value: 'spiral', label: 'Spiral' },
            ]}
          />
          <Slider label={th ? 'การหน่วง (damping)' : 'Damping'} value={damp} min={0} max={0.6} step={0.05} onChange={setDamp} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'แกน' : 'Axis', value: spec.axis },
            {
              label: th ? 'ผล' : 'Result',
              value: mode === 'spiral' ? (damp >= 0.35 ? (th ? 'เสถียร' : 'stable') : th ? 'ไม่เสถียร' : 'divergent') : damp === 0 ? (th ? 'แกว่งไม่หยุด (neutral)' : 'neutral, never settles') : th ? 'ค่อย ๆ หยุด (stable)' : 'settles (stable)',
              strong: true,
            },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'กราฟการแกว่งตามเวลา' : 'Oscillation against time'}>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="t" />
        <line x1={gx} y1={gy + gh / 2} x2={gx + gw} y2={gy + gh / 2} stroke={C.dim} strokeDasharray="4 4" />
        <path d={path} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <g transform={`translate(450 130) rotate(${att})`}>
          {mode === 'dutch' || mode === 'spiral' ? (
            <g>
              <line x1={-80} y1={0} x2={80} y2={0} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <circle r={14} fill={C.paper} stroke={C.ink} strokeWidth={2} />
              <line x1={0} y1={-14} x2={0} y2={-40} stroke={C.ink} strokeWidth={3} />
            </g>
          ) : (
            <Plane scale={1.6} />
          )}
        </g>
        <foreignObject x={360} y={200} width={190} height={60}>
          <div style={{ fontSize: 11, color: C.dim, fontFamily: FONT, lineHeight: 1.3 }}>{th ? spec.th : spec.en}</div>
        </foreignObject>
      </Stage>
    </FigureFrame>
  );
}

export const tutorFigures: Record<string, ComponentType<FigureProps>> = {
  'tut-age-timeline': AgeTimelineFigure,
  'tut-man-days': ManDaysFigure,
  'tut-descent': DescentFigure,
  'tut-crosswind': CrosswindFigure,
  'tut-relative-speed': RelativeSpeedFigure,
  'tut-trig': TrigFigure,
  'tut-suvat': SuvatFigure,
  'tut-venturi': VenturiFigure,
  'tut-gas': GasFigure,
  'tut-resistors': ResistorFigure,
  'tut-sound-wave': SoundWaveFigure,
  'tut-four-forces': FourForcesFigure,
  'tut-controls': ControlsFigure,
  'tut-cg': CgFigure,
  'tut-lapse': LapseFigure,
  'tut-airspace': AirspaceFigure,
  'tut-stability': StabilityFigure,
};
