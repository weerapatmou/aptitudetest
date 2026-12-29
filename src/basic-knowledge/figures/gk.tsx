import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import type { FigureProps, Lang } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, fmt, useAnim, type Anim } from './kit';

// Tang · General Knowledge figures. Every id starts with `gk-`.

const L = (lang: Lang, th: string, en: string) => (lang === 'th' ? th : en);
const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Side-on airliner icon pointing along +x, centred on (0,0), about 30 px long. */
const PLANE = 'M 14 0 L 4 -2 L -2 -11 L -6 -11 L -3 -2 L -10 -2 L -13 -6 L -15 -6 L -13 0 L -15 6 L -13 6 L -10 2 L -3 2 L -6 11 L -2 11 L 4 2 Z';

function Plane({ x, y, rot = 0, s = 1, color = C.accent }: { x: number; y: number; rot?: number; s?: number; color?: string }) {
  return <path d={PLANE} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={color} />;
}

/** Text panel used as a figure readout when rows are not enough. */
function Note({ children }: { children: ReactNode }) {
  return <div className="min-w-[13rem] max-w-xs rounded-xl border border-border bg-bg-card px-3 py-2 text-sm text-text leading-relaxed">{children}</div>;
}

/** Wraps an Anim so Play/Reset also clear a manual (slider-chosen) value. */
function withManual(anim: Anim, manual: number | null, clear: () => void): Anim {
  return {
    ...anim,
    reset: () => {
      clear();
      anim.reset();
    },
    toggle: () => {
      if (manual !== null) {
        clear();
        anim.reset();
      } else anim.toggle();
    },
  };
}

// ─── World map (schematic, equirectangular) ─────────────────────────────────

const LAND: [number, number][][] = [
  // North America
  [[-168, 66], [-140, 70], [-100, 72], [-80, 72], [-62, 58], [-55, 50], [-70, 43], [-77, 35], [-81, 25], [-97, 26], [-97, 18], [-88, 15], [-80, 8], [-92, 15], [-105, 20], [-115, 30], [-125, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60]],
  // Greenland
  [[-55, 60], [-42, 60], [-20, 70], [-20, 80], [-60, 82], [-72, 76], [-55, 68]],
  // South America
  [[-80, 8], [-62, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-72, -30], [-80, -5]],
  // Europe
  [[-10, 36], [-9, 43], [-2, 48], [-5, 58], [5, 62], [15, 70], [30, 71], [40, 66], [40, 45], [28, 41], [26, 38], [20, 40], [15, 38], [12, 44], [3, 43]],
  // Africa
  [[-17, 21], [-10, 35], [10, 37], [32, 31], [43, 12], [51, 12], [40, -5], [40, -15], [32, -28], [20, -35], [12, -18], [9, 4], [-8, 5], [-17, 14]],
  // Asia
  [[40, 45], [40, 66], [70, 73], [110, 77], [140, 73], [180, 68], [170, 60], [155, 58], [142, 50], [130, 42], [122, 30], [120, 22], [108, 20], [106, 10], [100, 13], [98, 8], [100, 3], [104, 1], [95, 15], [92, 22], [80, 15], [77, 8], [72, 20], [60, 25], [57, 24], [55, 17], [44, 12], [35, 30], [36, 36], [28, 41]],
  // Australia
  [[114, -22], [122, -17], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -34], [129, -32], [115, -34]],
  // Islands
  [[109, 2], [117, 7], [119, 1], [116, -4], [110, -3]],
  [[95, 5], [98, 4], [106, -6], [102, -4]],
  [[130, 31], [135, 34], [141, 38], [142, 45], [140, 41], [133, 35]],
  [[-5, 50], [1, 51], [-2, 58], [-6, 56]],
  [[44, -25], [50, -15], [49, -12], [44, -18]],
  [[166, -46], [174, -41], [178, -38], [172, -34], [168, -44]],
];

type Proj = (lon: number, lat: number) => [number, number];

function makeProj(x0: number, y0: number, w: number, h: number, latTop = 80, latBottom = -60): Proj {
  return (lon, lat) => [x0 + ((lon + 180) / 360) * w, y0 + ((latTop - lat) / (latTop - latBottom)) * h];
}

function WorldMap({ p, x0, y0, w, h }: { p: Proj; x0: number; y0: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill="#d7e8fb" rx={6} />
      {LAND.map((poly, i) => (
        <path key={i} d={'M ' + poly.map(([lo, la]) => p(lo, la).map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z'} fill="#f4f1e6" stroke="#c9c2a8" strokeWidth={0.8} />
      ))}
    </g>
  );
}

// ─── Thai Airways timeline ──────────────────────────────────────────────────

const TG_EVENTS: { y: number; th: string; en: string }[] = [
  { y: 1960, th: '1 พ.ค. 1960: เที่ยวบินระหว่างประเทศเที่ยวแรก (กิจการร่วมทุนกับ SAS) วันที่การบินไทยถือเป็นวันก่อตั้ง', en: '1 May 1960: first international flights (a joint venture with SAS), the date Thai Airways counts as its founding' },
  { y: 1977, th: '1977: รัฐบาลไทยซื้อหุ้นคืนจาก SAS การบินไทยเป็นของไทยทั้งหมด', en: '1977: the Thai government buys out SAS; the airline becomes fully Thai-owned' },
  { y: 1988, th: '1988: ควบรวมกับบริษัทเดินอากาศไทย (เส้นทางในประเทศ)', en: '1988: merges with Thai Airways Company (the domestic carrier)' },
  { y: 1991, th: '1991: เข้าจดทะเบียนในตลาดหลักทรัพย์แห่งประเทศไทย (SET)', en: '1991: listed on the Stock Exchange of Thailand (SET)' },
  { y: 1997, th: '1997: หนึ่งใน 5 สมาชิกผู้ก่อตั้ง Star Alliance', en: '1997: one of the five founding members of Star Alliance' },
  { y: 2006, th: '2006: ย้ายฐานหลักจากดอนเมืองไปสุวรรณภูมิ', en: '2006: main hub moves from Don Mueang to Suvarnabhumi' },
  { y: 2012, th: '2012: เปิดไทยสมายล์ (Thai Smile) สายการบินลูก', en: '2012: Thai Smile, a subsidiary airline, starts flying' },
  { y: 2020, th: '2020: พ้นสภาพรัฐวิสาหกิจ และเข้าแผนฟื้นฟูกิจการ', en: '2020: stops being a state enterprise and enters business rehabilitation' },
  { y: 2024, th: '2024: ไทยสมายล์รวมเข้ากับการบินไทย', en: '2024: Thai Smile is folded into Thai Airways' },
  { y: 2025, th: '2025: ออกจากแผนฟื้นฟู และหุ้นกลับมาซื้อขายใน SET (ตรวจสอบข่าวล่าสุด)', en: '2025: exits rehabilitation and its shares trade on the SET again (check the latest news)' },
];

function TgTimeline({ lang }: FigureProps) {
  const anim = useAnim({ duration: 9 });
  const [manual, setManual] = useState<number | null>(null);
  const year = manual ?? 1958 + (anim.t / 9) * 68;
  const x = (y: number) => 40 + ((y - 1958) / 68) * 480;
  const past = TG_EVENTS.filter((e) => e.y <= year);
  const latest = past[past.length - 1];
  const a = withManual(anim, manual, () => setManual(null));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การบินไทย 1960 → ปัจจุบัน', en: 'Thai Airways, 1960 to today' }}
      anim={a}
      controls={
        <Slider
          label={L(lang, 'เลื่อนปี', 'Year')}
          value={Math.round(year)}
          min={1958}
          max={2026}
          onChange={(v) => {
            setManual(v);
            anim.pause();
          }}
        />
      }
      readout={
        <Note>
          <div className="text-xs text-text-dim tabular-nums">{Math.round(year)}</div>
          {latest ? L(lang, latest.th, latest.en) : L(lang, 'ก่อนเปิดบิน', 'Before the first flight')}
        </Note>
      }
    >
      <Stage w={560} h={200} label={L(lang, 'เส้นเวลาการบินไทย', 'Thai Airways timeline')}>
        <line x1={40} y1={120} x2={520} y2={120} stroke={C.faint} strokeWidth={3} strokeLinecap="round" />
        <line x1={40} y1={120} x2={x(clamp(year, 1958, 2026))} y2={120} stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
        {[1960, 1970, 1980, 1990, 2000, 2010, 2020].map((d) => (
          <Label key={d} x={x(d)} y={150} anchor="middle" size={11} color={C.dim}>
            {d}
          </Label>
        ))}
        {TG_EVENTS.map((e, i) => {
          const on = e.y <= year;
          return (
            <g key={e.y}>
              <circle cx={x(e.y)} cy={120} r={on ? 6 : 4} fill={on ? C.accent : C.paper} stroke={on ? C.accent : C.faint} strokeWidth={2} />
              <Label x={x(e.y)} y={i % 2 ? 176 : 100} anchor="middle" size={11} color={on ? C.ink : C.faint} weight={600}>
                {e.y}
              </Label>
            </g>
          );
        })}
        <Plane x={x(clamp(year, 1958, 2026))} y={70} s={1.3} rot={-8} />
        <Label x={40} y={34} size={13} weight={600}>
          {L(lang, 'TG · THA · callsign “THAI”', 'TG · THA · callsign “THAI”')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Flight controls: pitch / roll / yaw ────────────────────────────────────

type Axis = 'pitch' | 'roll' | 'yaw';

function ControlSurfaces({ lang, params }: FigureProps) {
  const [axis, setAxis] = useState<Axis>(params?.axis === 1 ? 'roll' : params?.axis === 2 ? 'yaw' : 'pitch');
  const [input, setInput] = useState(params?.input ?? 0.6);
  const anim = useAnim({ duration: 1.2 });
  const { reset } = anim;
  useEffect(() => reset(), [axis, input, reset]);
  const k = ease(anim.t / 1.2);
  const max = axis === 'pitch' ? 15 : axis === 'roll' ? 35 : 20;
  const ang = input * max * k;
  const surf = input * 22 * Math.min(1, k * 2);
  const info: Record<Axis, { ctl: [string, string]; axisName: [string, string]; move: [string, string]; how: [string, string] }> = {
    pitch: { ctl: ['แพนหางระดับ (Elevator)', 'Elevator'], axisName: ['แกนขวาง (Lateral axis)', 'Lateral axis'], move: ['ก้ม-เงย (Pitch)', 'Pitch (nose up/down)'], how: ['ดึงคันบังคับ → elevator ยกขึ้น → หางกดลง → หัวเงย', 'Stick back → elevator up → tail down → nose up'] },
    roll: { ctl: ['ปีกเล็กปลายปีก (Ailerons)', 'Ailerons'], axisName: ['แกนตามยาว (Longitudinal axis)', 'Longitudinal axis'], move: ['เอียงปีก (Roll / bank)', 'Roll (bank)'], how: ['โยกคันบังคับไปขวา → aileron ขวายก ซ้ายลด → ปีกขวาต่ำลง', 'Stick right → right aileron up, left down → right wing drops'] },
    yaw: { ctl: ['หางเสือ (Rudder)', 'Rudder'], axisName: ['แกนตั้ง (Vertical axis)', 'Vertical axis'], move: ['หันหัวซ้าย-ขวา (Yaw)', 'Yaw (nose left/right)'], how: ['เหยียบ pedal ขวา → rudder เบนขวา → หัวหันขวา', 'Right pedal → rudder right → nose swings right'] },
  };
  const f = info[axis];
  const i = lang === 'th' ? 0 : 1;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'พื้นบังคับการบิน 3 แกน', en: 'Flight controls on three axes' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="axis"
            value={axis}
            onChange={setAxis}
            options={[
              { value: 'pitch', label: 'Pitch' },
              { value: 'roll', label: 'Roll' },
              { value: 'yaw', label: 'Yaw' },
            ]}
          />
          <Slider label={L(lang, 'แรงบังคับ (−1 ถึง 1)', 'Control input (−1 to 1)')} value={input} min={-1} max={1} step={0.05} onChange={setInput} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: L(lang, 'พื้นบังคับ', 'Control'), value: f.ctl[i], strong: true },
            { label: L(lang, 'แกน', 'Axis'), value: f.axisName[i] },
            { label: L(lang, 'การเคลื่อนที่', 'Motion'), value: f.move[i] },
            { label: L(lang, 'มุม', 'Angle'), value: `${fmt(ang, 0)}°`, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={f.move[i]}>
        {axis === 'pitch' && (
          <g transform={`translate(290 140) rotate(${-ang})`}>
            <path d="M 170 0 C 160 -9 140 -16 110 -16 L -90 -16 C -125 -16 -150 -8 -150 0 C -150 8 -125 14 -90 14 L 110 14 C 140 14 160 9 170 0 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <path d="M -125 -15 L -150 -62 L -128 -62 L -100 -16 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <line x1={-20} y1={6} x2={40} y2={6} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
            <line x1={-145} y1={-2} x2={-118} y2={-2} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
            <line x1={-145} y1={-2} x2={-145 - 24 * Math.cos((surf * Math.PI) / 180)} y2={-2 - 24 * Math.sin((surf * Math.PI) / 180)} stroke={C.warm} strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={0} r={5} fill={C.accent} />
          </g>
        )}
        {axis === 'roll' && (
          <g transform={`translate(280 140) rotate(${ang})`}>
            <line x1={-230} y1={0} x2={230} y2={0} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <path d="M 0 -22 L -6 -70 L 6 -70 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <circle cx={0} cy={0} r={22} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <line x1={170} y1={0} x2={225} y2={-surf * 0.8} stroke={C.warm} strokeWidth={6} strokeLinecap="round" />
            <line x1={-170} y1={0} x2={-225} y2={-surf * 0.8} stroke={C.warm} strokeWidth={6} strokeLinecap="round" />
            <circle cx={0} cy={0} r={4} fill={C.accent} />
          </g>
        )}
        {axis === 'yaw' && (
          <g transform={`translate(280 135) rotate(${ang - 90})`}>
            <path d={PLANE} transform="scale(7.5)" fill={C.paper} stroke={C.ink} strokeWidth={0.2} />
            <line x1={-97} y1={0} x2={-97 - 22 * Math.cos((surf * Math.PI) / 180)} y2={22 * Math.sin((surf * Math.PI) / 180)} stroke={C.warm} strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={0} r={5} fill={C.accent} />
          </g>
        )}
        <Label x={16} y={26} size={12} color={C.dim}>
          {f.how[i]}
        </Label>
        <Label x={544} y={250} anchor="end" size={11} color={C.accent}>
          ● {L(lang, 'จุดหมุน = แกนของการเคลื่อนที่', 'pivot = the axis of motion')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Adverse yaw and the rudder ─────────────────────────────────────────────

function AdverseYaw({ lang, params }: FigureProps) {
  const [rudder, setRudder] = useState<'off' | 'on'>(params?.rudder === 1 ? 'on' : 'off');
  const anim = useAnim({ duration: 4.5, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [rudder, reset]);
  const t = anim.t;
  const bank = 30 * ease(t / 1.5);
  const turn = 35 * Math.max(0, t - 0.6) / 3.9;
  const bump = rudder === 'off' ? -16 * Math.exp(-Math.pow(t - 1.1, 2) / 0.45) : 0;
  const heading = turn + bump;
  const ball = rudder === 'off' ? -bump * 1.6 : 0;
  const dragL = 14 + (rudder === 'off' ? 26 : 26) * ease(t / 1.5);
  const dragR = 14;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'Adverse yaw: ทำไมต้องเหยียบหางเสือตอนเลี้ยว', en: 'Adverse yaw: why you add rudder in a turn' }}
      anim={anim}
      controls={
        <Toggle
          label="rudder"
          value={rudder}
          onChange={setRudder}
          options={[
            { value: 'off', label: L(lang, 'ไม่ใช้หางเสือ', 'No rudder') },
            { value: 'on', label: L(lang, 'ใช้หางเสือ (Coordinated)', 'With rudder (coordinated)') },
          ]}
        />
      }
      readout={
        <Readout
          rows={[
            { label: L(lang, 'มุมเอียง', 'Bank'), value: `${fmt(bank, 0)}° ${L(lang, 'ขวา', 'right')}` },
            { label: L(lang, 'หัวเครื่องหัน', 'Nose'), value: `${heading < 0 ? L(lang, 'ซ้าย', 'left') : L(lang, 'ขวา', 'right')} ${fmt(Math.abs(heading), 0)}°`, color: heading < -1 ? C.red : C.green, strong: true },
            { label: L(lang, 'ลูกบอล', 'Slip ball'), value: Math.abs(ball) < 2 ? L(lang, 'อยู่กลาง', 'centred') : L(lang, 'หลุดกลาง (slip)', 'off centre (slip)') },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label="adverse yaw">
        <g transform={`translate(220 150) rotate(${heading - 90})`}>
          <path d={PLANE} transform="scale(6.5)" fill={C.paper} stroke={C.ink} strokeWidth={0.2} />
          {/* drag at the wingtips: the left wing rises (aileron down) and drags more */}
          <Vec x1={-10} y1={-62} x2={-10 - dragL} y2={-62} color={C.red} label={L(lang, 'แรงต้าน', 'drag')} labelDx={-30} labelDy={-8} />
          <Vec x1={-10} y1={62} x2={-10 - dragR} y2={62} color={C.red} />
        </g>
        <Vec x1={220} y1={150} x2={220 + 70 * Math.cos(((heading - 90) * Math.PI) / 180)} y2={150 + 70 * Math.sin(((heading - 90) * Math.PI) / 180)} color={heading < -1 ? C.red : C.green} width={2} dashed />
        <Label x={220} y={24} anchor="middle" size={12} color={C.dim}>
          {L(lang, 'มองจากด้านบน: กำลังเลี้ยวขวา', 'Seen from above: rolling into a right turn')}
        </Label>
        {/* bank view */}
        <g transform="translate(450 90)">
          <circle r={48} fill={C.paper} stroke={C.faint} />
          <g transform={`rotate(${bank})`}>
            <line x1={-40} y1={0} x2={40} y2={0} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
            <circle r={7} fill={C.paper} stroke={C.ink} />
          </g>
          <Label x={0} y={66} anchor="middle" size={11} color={C.dim}>
            {L(lang, 'มองจากหน้า', 'Front view')}
          </Label>
        </g>
        {/* slip ball */}
        <g transform="translate(450 215)">
          <path d="M -50 -6 Q 0 18 50 -6" fill="none" stroke={C.faint} strokeWidth={16} strokeLinecap="round" />
          <line x1={-9} y1={0} x2={-9} y2={14} stroke={C.ink} />
          <line x1={9} y1={0} x2={9} y2={14} stroke={C.ink} />
          <circle cx={clamp(ball, -40, 40)} cy={5 + Math.pow(clamp(ball, -40, 40) / 40, 2) * -8} r={7} fill={C.ink} />
          <Label x={0} y={38} anchor="middle" size={11} color={C.dim}>
            {L(lang, 'ลูกบอล (slip/skid)', 'Slip/skid ball')}
          </Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ─── Atmosphere layers and ISA temperature ──────────────────────────────────

/** Standard-atmosphere temperature (°C) by height in km (simplified above 47 km). */
export function isaTemp(h: number) {
  if (h <= 11) return 15 - 6.5 * h;
  if (h <= 20) return -56.5;
  if (h <= 32) return -56.5 + (h - 20);
  if (h <= 47) return -44.5 + 2.8 * (h - 32);
  if (h <= 51) return -2.5;
  if (h <= 71) return -2.5 - 2.8 * (h - 51);
  if (h <= 85) return -58.5 - 2 * (h - 71);
  return -86.5 + 8 * (h - 85);
}

function Atmosphere({ lang, params }: FigureProps) {
  const [target, setTarget] = useState(params?.alt ?? 10.7);
  const anim = useAnim({ duration: 2 });
  const { reset } = anim;
  useEffect(() => reset(), [target, reset]);
  const h = target * ease(anim.t / 2);
  const y = (km: number) => 300 - (km / 100) * 275;
  const tx = (c: number) => 340 + ((c + 100) / 160) * 200;
  const layers = [
    { from: 0, to: 11, th: 'โทรโพสเฟียร์ (Troposphere)', en: 'Troposphere', fill: '#e0edff' },
    { from: 11, to: 50, th: 'สตราโทสเฟียร์ (Stratosphere)', en: 'Stratosphere', fill: '#eaf2fe' },
    { from: 50, to: 85, th: 'มีโซสเฟียร์ (Mesosphere)', en: 'Mesosphere', fill: '#f1f6fe' },
    { from: 85, to: 100, th: 'เทอร์โมสเฟียร์ (Thermosphere)', en: 'Thermosphere', fill: '#f7faff' },
  ];
  const layer = layers.find((l) => h <= l.to) ?? layers[3]!;
  const curve = Array.from({ length: 101 }, (_, i) => `${tx(isaTemp(i))},${y(i)}`).join(' ');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ชั้นบรรยากาศและอุณหภูมิตามความสูง', en: 'Atmosphere layers and temperature with height' }}
      anim={anim}
      controls={<Slider label={L(lang, 'ความสูง', 'Altitude')} value={target} min={0} max={100} step={0.5} unit="km" onChange={setTarget} digits={1} />}
      readout={
        <Readout
          rows={[
            { label: L(lang, 'ความสูง', 'Height'), value: `${fmt(h, 1)} km ≈ ${fmt(h * 3281, 0)} ft` },
            { label: L(lang, 'ชั้น', 'Layer'), value: L(lang, layer.th, layer.en), strong: true },
            { label: 'T (ISA)', value: `${fmt(isaTemp(h), 1)} °C`, color: C.warm },
            { label: 'p / p₀', value: fmt(Math.exp(-h / 7.6), 3) },
          ]}
        />
      }
    >
      <Stage w={560} h={320} label="atmosphere">
        {layers.map((l) => (
          <g key={l.en}>
            <rect x={20} y={y(l.to)} width={290} height={y(l.from) - y(l.to)} fill={l.fill} stroke={C.grid} />
            <Label x={30} y={y(l.to) + 16} size={12} weight={600} color={C.dim}>
              {L(lang, l.th, l.en)}
            </Label>
          </g>
        ))}
        <line x1={20} y1={y(11)} x2={310} y2={y(11)} stroke={C.accent} strokeDasharray="5 4" />
        <Label x={306} y={y(11) - 4} anchor="end" size={11} color={C.accent}>
          {L(lang, 'Tropopause ≈ 11 km (8 ที่ขั้วโลก – 17 ที่เส้นศูนย์สูตร)', 'Tropopause ≈ 11 km (8 at the poles, 17 at the equator)')}
        </Label>
        <rect x={20} y={y(30)} width={290} height={y(20) - y(30)} fill={C.violet} opacity={0.07} />
        <Label x={300} y={y(25) + 4} anchor="end" size={11} color={C.violet}>
          {L(lang, 'ชั้นโอโซน (Ozone layer)', 'Ozone layer')}
        </Label>
        <Plane x={240} y={y(10.7)} s={0.9} />
        <circle cx={160} cy={y(h)} r={7} fill={C.warm} />
        <line x1={20} y1={y(h)} x2={540} y2={y(h)} stroke={C.warm} strokeWidth={1} opacity={0.6} />
        <Axes x={340} y={25} w={200} h={275} xLabel="°C" />
        <polyline points={curve} fill="none" stroke={C.warm} strokeWidth={2.5} />
        {[-80, -40, 0, 40].map((c) => (
          <Label key={c} x={tx(c)} y={314} anchor="middle" size={10} color={C.dim}>
            {c}
          </Label>
        ))}
        <circle cx={tx(isaTemp(h))} cy={y(h)} r={5} fill={C.warm} />
      </Stage>
    </FigureFrame>
  );
}

// ─── Dew point, cloud base and fog ──────────────────────────────────────────

const satP = (t: number) => 6.112 * Math.exp((17.62 * t) / (243.12 + t));

function DewPoint({ lang, params }: FigureProps) {
  const [temp, setTemp] = useState(params?.temp ?? 30);
  const [dew, setDew] = useState(params?.dew ?? 22);
  const td = Math.min(dew, temp);
  const spread = temp - td;
  const base = spread * 400; // ft
  const anim = useAnim({ duration: 3 });
  const { reset } = anim;
  useEffect(() => reset(), [temp, dew, reset]);
  const y = (ft: number) => 280 - (Math.min(ft, 10000) / 10000) * 250;
  const rise = Math.min(base, 10000) * ease(anim.t / 2.2);
  const reached = anim.t >= 2.2;
  const rh = (100 * satP(td)) / satP(temp);
  const fog = spread <= 1;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'จุดน้ำค้าง (Dew point): ฐานเมฆและหมอก', en: 'Dew point: cloud base and fog' }}
      anim={anim}
      controls={
        <>
          <Slider label={L(lang, 'อุณหภูมิอากาศ T', 'Air temperature T')} value={temp} min={-10} max={40} unit="°C" onChange={setTemp} />
          <Slider label={L(lang, 'จุดน้ำค้าง T_d', 'Dew point T_d')} value={td} min={-10} max={40} unit="°C" onChange={setDew} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T−T_d', value: `${fmt(spread, 0)} °C` },
            { label: 'RH', value: `${fmt(rh, 0)} %` },
            { label: L(lang, 'ฐานเมฆ ≈ 400 ft × (T−T_d)', 'Cloud base ≈ 400 ft × (T−T_d)'), value: `${fmt(base, 0)} ft`, strong: true },
            { label: L(lang, 'ผล', 'Result'), value: fog ? L(lang, 'หมอก / อิ่มตัว', 'Fog / saturated') : L(lang, 'ยังไม่อิ่มตัว', 'Not saturated'), color: fog ? C.red : C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label="dew point">
        <rect x={20} y={280} width={520} height={14} fill="#cfe3c6" />
        {[0, 2500, 5000, 7500, 10000].map((f) => (
          <g key={f}>
            <line x1={60} y1={y(f)} x2={540} y2={y(f)} stroke={C.grid} />
            <Label x={56} y={y(f) + 4} anchor="end" size={10} color={C.dim}>
              {f.toLocaleString()} ft
            </Label>
          </g>
        ))}
        {fog ? (
          <rect x={60} y={230} width={480} height={50} fill={C.faint} opacity={0.6} />
        ) : (
          <>
            <circle cx={220} cy={y(rise)} r={12} fill={C.paper} stroke={C.accent} strokeWidth={2} />
            <Label x={240} y={y(rise) + 4} size={11} color={C.accent}>
              {L(lang, `ก้อนอากาศ ${fmt(temp - (3 * rise) / 1000, 1)} °C`, `air parcel ${fmt(temp - (3 * rise) / 1000, 1)} °C`)}
            </Label>
            {reached && base <= 10000 && (
              <g opacity={ease((anim.t - 2.2) / 0.8)}>
                {[0, 40, 80, 120, 160].map((dx, i) => (
                  <circle key={dx} cx={150 + dx} cy={y(base) - (i % 2 ? 10 : 4)} r={i % 2 ? 26 : 20} fill={C.paper} stroke={C.faint} />
                ))}
              </g>
            )}
            {base <= 10000 && <line x1={60} y1={y(base)} x2={540} y2={y(base)} stroke={C.accent} strokeDasharray="5 4" />}
          </>
        )}
        <Label x={536} y={22} anchor="end" size={11} color={C.dim}>
          {L(lang, 'อากาศยกตัว เย็นลง ~3 °C / 1,000 ft · T_d ลด ~0.5 °C / 1,000 ft', 'Rising air cools ~3 °C / 1,000 ft · T_d drops ~0.5 °C / 1,000 ft')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Tropical storm names by ocean ──────────────────────────────────────────

const BASINS = [
  { lon: -60, lat: 22, name: 'Hurricane', th: 'เฮอริเคน', ocean: ['มหาสมุทรแอตแลนติกเหนือ', 'North Atlantic'] },
  { lon: -120, lat: 14, name: 'Hurricane', th: 'เฮอริเคน', ocean: ['แปซิฟิกตะวันออกเฉียงเหนือ', 'NE Pacific'] },
  { lon: 135, lat: 18, name: 'Typhoon', th: 'ไต้ฝุ่น', ocean: ['แปซิฟิกตะวันตกเฉียงเหนือ', 'NW Pacific'] },
  { lon: 88, lat: 14, name: 'Cyclone', th: 'ไซโคลน', ocean: ['มหาสมุทรอินเดียเหนือ', 'North Indian Ocean'] },
  { lon: 70, lat: -16, name: 'Cyclone', th: 'ไซโคลน', ocean: ['มหาสมุทรอินเดียใต้', 'South Indian Ocean'] },
  { lon: 165, lat: -18, name: 'Cyclone', th: 'ไซโคลน', ocean: ['แปซิฟิกใต้ / ออสเตรเลีย', 'South Pacific / Australia'] },
];

function Spiral({ x, y, rot, color }: { x: number; y: number; rot: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 120, 240].map((a) => (
        <path key={a} d="M 0 0 C 6 -2 12 -10 10 -18" transform={`rotate(${a})`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
      ))}
      <circle r={3} fill={color} />
    </g>
  );
}

function Storms({ lang, params }: FigureProps) {
  const [sel, setSel] = useState(clamp(Math.round(params?.basin ?? 3), 0, BASINS.length - 1));
  const anim = useAnim({ loop: true, duration: 6 });
  const p = makeProj(10, 30, 540, 230, 60, -50);
  const b = BASINS[sel]!;
  const north = b.lat > 0;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'พายุหมุนเขตร้อน: ชื่อเรียกตามมหาสมุทร', en: 'Tropical cyclones: the name depends on the ocean' }}
      anim={anim}
      controls={<Slider label={L(lang, 'เลือกแอ่งพายุ', 'Choose a basin')} value={sel} min={0} max={BASINS.length - 1} onChange={setSel} />}
      readout={
        <Readout
          rows={[
            { label: L(lang, 'มหาสมุทร', 'Ocean'), value: b.ocean[lang === 'th' ? 0 : 1] },
            { label: L(lang, 'เรียกว่า', 'Called'), value: lang === 'th' ? `${b.th} (${b.name})` : b.name, strong: true },
            { label: L(lang, 'หมุน', 'Spins'), value: north ? L(lang, 'ทวนเข็ม (ซีกโลกเหนือ)', 'anticlockwise (N. hemisphere)') : L(lang, 'ตามเข็ม (ซีกโลกใต้)', 'clockwise (S. hemisphere)') },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label="storm basins">
        <WorldMap p={p} x0={10} y0={30} w={540} h={230} />
        <line x1={10} y1={p(0, 0)[1]} x2={550} y2={p(0, 0)[1]} stroke={C.accent} strokeDasharray="6 4" />
        <Label x={14} y={p(0, 0)[1] - 4} size={10} color={C.accent}>
          {L(lang, 'เส้นศูนย์สูตร', 'Equator')}
        </Label>
        {BASINS.map((s, i) => {
          const [x, y] = p(s.lon, s.lat);
          const spin = (s.lat > 0 ? -1 : 1) * anim.t * 120;
          return (
            <g key={i} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
              <circle cx={x} cy={y} r={i === sel ? 26 : 18} fill={i === sel ? '#fff7ed' : 'transparent'} stroke={i === sel ? C.warm : 'none'} />
              <Spiral x={x} y={y} rot={spin} color={s.name === 'Typhoon' ? C.red : s.name === 'Hurricane' ? C.warm : C.violet} />
            </g>
          );
        })}
        <Label x={280} y={20} anchor="middle" size={12} color={C.dim}>
          {L(lang, 'ลมแรง ≥ 118 km/h (64 kt) จึงเรียกชื่อเหล่านี้', 'These names apply once winds reach ≥ 118 km/h (64 kt)')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Latitude / longitude ───────────────────────────────────────────────────

const PLACES: { id: string; th: string; en: string; lat: number; lon: number }[] = [
  { id: 'bkk', th: 'กรุงเทพฯ', en: 'Bangkok', lat: 13.7, lon: 100.5 },
  { id: 'lon', th: 'ลอนดอน', en: 'London', lat: 51.5, lon: -0.1 },
  { id: 'syd', th: 'ซิดนีย์', en: 'Sydney', lat: -33.9, lon: 151.2 },
  { id: 'nyc', th: 'นิวยอร์ก', en: 'New York', lat: 40.7, lon: -74 },
  { id: 'tyo', th: 'โตเกียว', en: 'Tokyo', lat: 35.7, lon: 139.7 },
];

const dms = (v: number, pos: string, neg: string) => `${fmt(Math.abs(v), 1)}°${v >= 0 ? pos : neg}`;

function LatLong({ lang, params }: FigureProps) {
  const [lat, setLat] = useState(params?.lat ?? 15);
  const [lon, setLon] = useState(params?.lon ?? 100);
  const anim = useAnim({ loop: true, duration: 2 });
  const p = makeProj(10, 20, 540, 260, 80, -60);
  const [x, y] = p(lon, clamp(lat, -60, 80));
  const a = Math.abs(lat);
  const zone = a <= 23.44 ? L(lang, 'เขตร้อน (Tropics)', 'Tropics') : a <= 66.56 ? L(lang, 'เขตอบอุ่น (Temperate)', 'Temperate') : L(lang, 'เขตขั้วโลก (Polar)', 'Polar');
  const lines: { lat: number; th: string; en: string; color: string; dash?: string }[] = [
    { lat: 66.56, th: 'Arctic Circle 66.5°N', en: 'Arctic Circle 66.5°N', color: C.dim, dash: '3 4' },
    { lat: 23.44, th: 'Tropic of Cancer 23.5°N (เส้นทรอปิกออฟแคนเซอร์)', en: 'Tropic of Cancer 23.5°N', color: C.warm, dash: '6 4' },
    { lat: 0, th: 'Equator 0° (เส้นศูนย์สูตร)', en: 'Equator 0°', color: C.accent },
    { lat: -23.44, th: 'Tropic of Capricorn 23.5°S (เส้นทรอปิกออฟแคปริคอร์น)', en: 'Tropic of Capricorn 23.5°S', color: C.warm, dash: '6 4' },
  ];
  const pulse = 6 + 4 * Math.sin(anim.t * Math.PI);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ละติจูด / ลองจิจูด (Latitude / Longitude)', en: 'Latitude and longitude' }}
      anim={anim}
      controls={
        <>
          <Slider label={L(lang, 'ละติจูด (เหนือ+ / ใต้−)', 'Latitude (N+ / S−)')} value={lat} min={-60} max={80} onChange={setLat} unit="°" />
          <Slider label={L(lang, 'ลองจิจูด (ตะวันออก+ / ตะวันตก−)', 'Longitude (E+ / W−)')} value={lon} min={-180} max={180} onChange={setLon} unit="°" />
          <div className="sm:col-span-2 flex flex-wrap gap-1.5">
            {PLACES.map((pl) => (
              <button
                key={pl.id}
                onClick={() => {
                  setLat(pl.lat);
                  setLon(pl.lon);
                }}
                className="rounded-lg border border-border px-2 py-1 text-xs text-text-dim hover:text-text hover:border-accent"
              >
                {L(lang, pl.th, pl.en)}
              </button>
            ))}
          </div>
        </>
      }
      readout={
        <Readout
          rows={[
            { label: L(lang, 'พิกัด', 'Position'), value: `${dms(lat, 'N', 'S')} ${dms(lon, 'E', 'W')}`, strong: true },
            { label: L(lang, 'ซีกโลก', 'Hemispheres'), value: `${lat >= 0 ? L(lang, 'เหนือ', 'N') : L(lang, 'ใต้', 'S')} · ${lon >= 0 ? L(lang, 'ตะวันออก', 'E') : L(lang, 'ตะวันตก', 'W')}` },
            { label: L(lang, 'เขต', 'Zone'), value: zone },
            { label: L(lang, 'เวลาสุริยะ ≈ UTC', 'Solar time ≈ UTC'), value: `${lon >= 0 ? '+' : '−'}${fmt(Math.abs(lon) / 15, 1)} h` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label="world map">
        <WorldMap p={p} x0={10} y0={20} w={540} h={260} />
        {lines.map((l) => {
          const ly = p(0, l.lat)[1];
          return (
            <g key={l.lat}>
              <line x1={10} y1={ly} x2={550} y2={ly} stroke={l.color} strokeDasharray={l.dash} strokeWidth={1.3} />
              <Label x={14} y={ly - 3} size={9.5} color={l.color}>
                {L(lang, l.th, l.en)}
              </Label>
            </g>
          );
        })}
        <line x1={p(0, 0)[0]} y1={20} x2={p(0, 0)[0]} y2={280} stroke={C.dim} strokeDasharray="2 3" />
        <Label x={p(0, 0)[0] + 3} y={292} size={9.5} color={C.dim}>
          {L(lang, 'Prime Meridian 0° (กรีนิช)', 'Prime Meridian 0° (Greenwich)')}
        </Label>
        <line x1={x} y1={20} x2={x} y2={280} stroke={C.red} opacity={0.4} />
        <line x1={10} y1={y} x2={550} y2={y} stroke={C.red} opacity={0.4} />
        <circle cx={x} cy={y} r={pulse} fill={C.red} opacity={0.25} />
        <circle cx={x} cy={y} r={4} fill={C.red} />
      </Stage>
    </FigureFrame>
  );
}

// ─── Time zones ─────────────────────────────────────────────────────────────

const hhmm = (h: number) => {
  const m = ((h % 24) + 24) % 24;
  const hh = Math.floor(m);
  const mm = Math.round((m - hh) * 60);
  return `${String(mm === 60 ? hh + 1 : hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
};

function Clock({ x, y, h, label }: { x: number; y: number; h: number; label: string }) {
  const m = ((h % 24) + 24) % 24;
  const ha = ((m % 12) / 12) * 360;
  const ma = (m % 1) * 360;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={44} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={-38} x2={0} y2={-33} stroke={C.dim} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-22} stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-33} stroke={C.accent} strokeWidth={2} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={3} fill={C.ink} />
      <Label x={0} y={62} anchor="middle" size={14} weight={700}>
        {hhmm(h)}
      </Label>
      <Label x={0} y={-52} anchor="middle" size={11} color={C.dim}>
        {label}
      </Label>
    </g>
  );
}

/** Local arrival time and day shift for a flight. */
export function arrival(dep: number, dur: number, from: number, to: number) {
  const raw = dep - from + dur + to;
  return { local: ((raw % 24) + 24) % 24, days: Math.floor(raw / 24) };
}

function TimeZones({ lang, params }: FigureProps) {
  const [dep, setDep] = useState(params?.dep ?? 8);
  const [dur, setDur] = useState(params?.dur ?? 12);
  const [from, setFrom] = useState(params?.from ?? 7);
  const [to, setTo] = useState(params?.to ?? 0);
  const anim = useAnim({ duration: 5 });
  const { reset } = anim;
  useEffect(() => reset(), [dep, dur, from, to, reset]);
  const prog = anim.t / 5;
  const res = arrival(dep, dur, from, to);
  const zx = (z: number) => 30 + ((z + 12) / 26) * 500;
  const utcNow = dep - from + prog * dur;
  const sign = (z: number) => `UTC${z >= 0 ? '+' : '−'}${Math.abs(z)}`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เขตเวลา: คำนวณเวลาถึงปลายทาง', en: 'Time zones: working out the arrival time' }}
      anim={anim}
      controls={
        <>
          <Slider label={L(lang, 'เวลาออก (เวลาท้องถิ่นต้นทาง)', 'Departure (origin local)')} value={dep} min={0} max={23.5} step={0.5} onChange={setDep} digits={1} />
          <Slider label={L(lang, 'เวลาบิน', 'Flight time')} value={dur} min={1} max={18} step={0.5} unit="h" onChange={setDur} digits={1} />
          <Slider label={L(lang, 'เขตเวลาต้นทาง', 'Origin zone')} value={from} min={-12} max={14} unit="h" onChange={setFrom} />
          <Slider label={L(lang, 'เขตเวลาปลายทาง', 'Destination zone')} value={to} min={-12} max={14} unit="h" onChange={setTo} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: L(lang, 'ออก (UTC)', 'Depart (UTC)'), value: hhmm(dep - from) },
            { label: L(lang, 'ถึง (UTC)', 'Arrive (UTC)'), value: hhmm(dep - from + dur) },
            { label: L(lang, 'ถึง (เวลาท้องถิ่น)', 'Arrive (local)'), value: `${hhmm(res.local)}${res.days ? ` (${res.days > 0 ? '+' : ''}${res.days} ${L(lang, 'วัน', 'd')})` : ''}`, strong: true, color: C.accent },
            { label: L(lang, 'สูตร', 'Rule'), value: L(lang, 'ออก − ต้นทาง + บิน + ปลายทาง', 'dep − from + time + to') },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label="time zones">
        {Array.from({ length: 27 }, (_, i) => i - 12).map((z) => (
          <g key={z}>
            <rect x={zx(z) - 9.6} y={30} width={19.2} height={40} fill={z % 2 ? '#e3eefc' : '#d7e8fb'} />
            {z % 3 === 0 && (
              <Label x={zx(z)} y={84} anchor="middle" size={9.5} color={C.dim}>
                {z > 0 ? `+${z}` : z}
              </Label>
            )}
          </g>
        ))}
        <rect x={zx(0) - 9.6} y={30} width={19.2} height={40} fill="none" stroke={C.accent} strokeWidth={1.5} />
        <Label x={zx(0)} y={24} anchor="middle" size={10} color={C.accent}>
          UTC
        </Label>
        <circle cx={zx(from)} cy={50} r={5} fill={C.ink} />
        <circle cx={zx(to)} cy={50} r={5} fill={C.green} />
        <Plane x={zx(from) + (zx(to) - zx(from)) * prog} y={50} rot={to >= from ? 0 : 180} s={0.9} />
        <Clock x={150} y={175} h={dep + prog * dur} label={`${L(lang, 'ต้นทาง', 'Origin')} ${sign(from)}`} />
        <Clock x={410} y={175} h={utcNow + to} label={`${L(lang, 'ปลายทาง', 'Destination')} ${sign(to)}`} />
        <Label x={280} y={180} anchor="middle" size={12} color={C.dim}>
          {L(lang, '15° = 1 ชั่วโมง', '15° = 1 hour')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Hypoxia: time of useful consciousness ──────────────────────────────────

/** Approximate time of useful consciousness by altitude (ft): [low, high] in seconds. */
export function tuc(ft: number): [number, number] {
  const table: [number, number, number][] = [
    [18000, 1200, 1800],
    [22000, 300, 600],
    [25000, 180, 300],
    [28000, 150, 180],
    [30000, 60, 120],
    [35000, 30, 60],
    [40000, 15, 20],
    [45000, 9, 15],
  ];
  if (ft < 18000) return [1800, 3600];
  let row = table[0]!;
  for (const r of table) if (ft >= r[0]) row = r;
  return [row[1], row[2]];
}

const dur = (s: number, lang: Lang) => (s >= 60 ? `${fmt(s / 60, 1)} ${L(lang, 'นาที', 'min')}` : `${s} ${L(lang, 'วินาที', 's')}`);

function Tuc({ lang, params }: FigureProps) {
  const [alt, setAlt] = useState(params?.alt ?? 35000);
  const anim = useAnim({ duration: 2 });
  const { reset } = anim;
  useEffect(() => reset(), [alt, reset]);
  const shown = alt * ease(anim.t / 2);
  const y = (ft: number) => 285 - (ft / 46000) * 255;
  const [lo, hi] = tuc(alt);
  const pr = Math.pow(1 - 2.25577e-5 * alt * 0.3048, 5.25588);
  const barW = (Math.log10(hi) / Math.log10(3600)) * 220;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ภาวะขาดออกซิเจน: เวลาที่ยังรู้สติ (TUC)', en: 'Hypoxia: time of useful consciousness (TUC)' }}
      anim={anim}
      controls={<Slider label={L(lang, 'ความสูงห้องโดยสาร (ถ้าสูญเสียความดัน)', 'Altitude after a pressure loss')} value={alt} min={8000} max={45000} step={1000} unit="ft" onChange={setAlt} />}
      readout={
        <Readout
          rows={[
            { label: 'TUC', value: alt < 18000 ? L(lang, 'มากกว่า 30 นาที', 'over 30 min') : `${dur(lo, lang)} – ${dur(hi, lang)}`, strong: true, color: C.red },
            { label: 'p / p₀', value: fmt(pr, 2) },
            { label: 'p_{O₂}', value: `${fmt(760 * pr * 0.2095, 0)} mmHg` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label="hypoxia">
        {[10000, 18000, 25000, 35000, 45000].map((f) => (
          <g key={f}>
            <line x1={70} y1={y(f)} x2={300} y2={y(f)} stroke={C.grid} />
            <Label x={64} y={y(f) + 4} anchor="end" size={10} color={C.dim}>
              {(f / 1000).toFixed(0)}k ft
            </Label>
          </g>
        ))}
        <rect x={70} y={y(46000)} width={230} height={y(10000) - y(46000)} fill={C.red} opacity={0.05} />
        <Label x={296} y={y(12500)} anchor="end" size={10} color={C.dim}>
          {L(lang, '10,000 ft ขึ้นไปเริ่มมีอาการ', 'symptoms can start above 10,000 ft')}
        </Label>
        <Plane x={180} y={y(shown)} s={1.2} />
        <Label x={330} y={60} size={12} weight={600}>
          {L(lang, 'เวลาที่ยังตัดสินใจได้', 'Time left to act')}
        </Label>
        <rect x={330} y={72} width={220} height={18} rx={9} fill={C.grid} />
        <rect x={330} y={72} width={Math.max(6, barW * (anim.t >= 2 ? 1 : ease(anim.t / 2)))} height={18} rx={9} fill={alt >= 30000 ? C.red : alt >= 22000 ? C.amber : C.green} />
        <Label x={330} y={116} size={11} color={C.dim}>
          {L(lang, 'อาการ: ร่าเริงผิดปกติ (euphoria) ตัดสินใจแย่', 'Signs: euphoria, poor judgement,')}
        </Label>
        <Label x={330} y={134} size={11} color={C.dim}>
          {L(lang, 'ปลายนิ้วเขียว (cyanosis) ชา มองไม่ชัด', 'blue fingertips (cyanosis), tingling,')}
        </Label>
        <Label x={330} y={152} size={11} color={C.dim}>
          {L(lang, 'อันตรายเพราะมักไม่รู้ตัว', 'blurred vision. Often not noticed.')}
        </Label>
        <Label x={330} y={190} size={12} weight={600} color={C.accent}>
          {L(lang, 'แก้: ใส่หน้ากากออกซิเจนทันที แล้วลดระดับ', 'Fix: oxygen mask first, then descend')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── +Gz and the blood ──────────────────────────────────────────────────────

function Gz({ lang, params }: FigureProps) {
  const [g, setG] = useState(params?.g ?? 5);
  const anim = useAnim({ loop: true, duration: 1 });
  const beat = 1 + 0.08 * Math.max(0, Math.sin(anim.t * Math.PI * 2));
  const stage =
    g <= -2
      ? { th: 'Red-out: เลือดไปศีรษะมาก ตาแดง ปวดศีรษะ', en: 'Red-out: too much blood in the head', c: C.red }
      : g < 2
        ? { th: 'ปกติ', en: 'Normal', c: C.green }
        : g < 3.5
          ? { th: 'ตัวหนัก ยกแขนยาก', en: 'Heavy limbs, hard to move', c: C.green }
          : g < 4.5
            ? { th: 'Grey-out / tunnel vision: ภาพสีจาง มองแคบลง', en: 'Grey-out / tunnel vision', c: C.amber }
            : g < 5.5
              ? { th: 'Black-out: มองไม่เห็นแต่ยังรู้สึกตัว', en: 'Black-out: vision gone, still conscious', c: C.red }
              : { th: 'G-LOC: หมดสติ', en: 'G-LOC: loss of consciousness', c: C.red };
  const shift = clamp(g / 9, -0.4, 1); // share of blood pushed toward the feet
  const headFill = 1 - clamp(shift, 0, 1);
  const vision = g < 3.5 ? 70 : g < 4.5 ? 70 - (g - 3.5) * 40 : g < 5.5 ? 20 : 0;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แรง G บวก (+Gz): เลือดไหลลงเท้า', en: 'Positive G (+Gz): blood is pulled to the feet' }}
      anim={anim}
      controls={<Slider label={L(lang, 'แรง G (แนวศีรษะ–เท้า)', 'G load (head to foot)')} value={g} min={-3} max={9} step={0.5} unit="G" onChange={setG} digits={1} />}
      readout={
        <Readout
          rows={[
            { label: 'G', value: `${fmt(g, 1)} G` },
            { label: L(lang, 'น้ำหนักตัว 70 kg รู้สึกเหมือน', 'A 70 kg body feels like'), value: `${fmt(70 * Math.abs(g), 0)} kg` },
            { label: L(lang, 'อาการ', 'Effect'), value: L(lang, stage.th, stage.en), strong: true, color: stage.c },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label="G force">
        <g transform="translate(150 0)">
          <circle cx={0} cy={60} r={26} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <circle cx={0} cy={60} r={18} fill={C.red} opacity={0.15 + 0.6 * headFill} />
          <path d="M -30 92 L 30 92 L 34 190 L -34 190 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <path d="M -28 190 L -6 190 L -10 285 L -30 285 Z M 6 190 L 28 190 L 30 285 L 10 285 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <ellipse cx={4} cy={120} rx={9 * beat} ry={8 * beat} fill={C.red} />
          <line x1={0} y1={86} x2={0} y2={270} stroke={C.red} strokeWidth={4} opacity={0.25} />
          <rect x={-2} y={86 + 184 * clamp(shift, 0, 1) * 0.6} width={4} height={184 * (1 - clamp(shift, 0, 1) * 0.6)} fill={C.red} opacity={0.8} />
          <ellipse cx={-20} cy={275} rx={14} ry={6} fill={C.red} opacity={0.2 + 0.6 * clamp(shift, 0, 1)} />
          <Vec x1={60} y1={70} x2={60} y2={70 + 18 * Math.min(9, Math.abs(g))} color={g >= 0 ? C.accent : C.red} label={g >= 0 ? '+Gz' : '−Gz'} />
        </g>
        <g transform="translate(410 140)">
          <circle r={80} fill={g <= -2 ? '#fecaca' : C.paper} stroke={C.faint} />
          <circle r={80} fill={C.ink} opacity={g >= 3.5 ? clamp((g - 3.5) / 2, 0, 1) : 0} />
          <circle r={Math.max(0, vision)} fill={g <= -2 ? '#fca5a5' : '#e0f2fe'} opacity={g >= 5.5 ? 0 : 1} />
          <Label x={0} y={108} anchor="middle" size={11} color={C.dim}>
            {L(lang, 'ลานสายตา', 'Field of view')}
          </Label>
        </g>
        <Label x={16} y={22} size={11} color={C.dim}>
          {L(lang, 'ค่าโดยประมาณ (คนทั่วไป ไม่มี g-suit) · เกร็งกล้ามเนื้อ (AGSM) และ g-suit ช่วยได้', 'Approximate (relaxed, no g-suit) · straining (AGSM) and a g-suit raise tolerance')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 1-in-60 rule ───────────────────────────────────────────────────────────

function OneInSixty({ lang, params }: FigureProps) {
  const [dist, setDist] = useState(params?.dist ?? 90);
  const [err, setErr] = useState(params?.err ?? 3);
  const anim = useAnim({ duration: 3.5 });
  const { reset } = anim;
  useEffect(() => reset(), [dist, err, reset]);
  const off = (dist * err) / 60;
  const exact = dist * Math.tan((err * Math.PI) / 180);
  const ax = 50;
  const ay = 220;
  const len = 440 * (dist / 180) + 0;
  const vis = err * 4; // exaggerated angle for drawing
  const bx = ax + len;
  const prog = ease(anim.t / 3.5);
  const px = ax + len * prog * Math.cos((vis * Math.PI) / 180);
  const py = ay - len * prog * Math.sin((vis * Math.PI) / 180);
  const ex = ax + len * Math.cos((vis * Math.PI) / 180);
  const ey = ay - len * Math.sin((vis * Math.PI) / 180);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎ 1 ใน 60 (1-in-60 rule)', en: 'The 1-in-60 rule' }}
      anim={anim}
      controls={
        <>
          <Slider label={L(lang, 'ระยะทาง', 'Distance')} value={dist} min={30} max={180} step={10} unit="NM" onChange={setDist} />
          <Slider label={L(lang, 'มุมเพี้ยน', 'Track error')} value={err} min={1} max={10} unit="°" onChange={setErr} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'off = d × θ / 60', value: `${fmt(off, 2)} NM`, strong: true, color: C.red },
            { label: 'd × tanθ', value: `${fmt(exact, 2)} NM` },
            { label: L(lang, 'ทุก 60 NM', 'per 60 NM'), value: `${err} NM / ${err}°` },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label="1 in 60">
        <line x1={ax} y1={ay} x2={bx} y2={ay} stroke={C.accent} strokeWidth={2.5} />
        <circle cx={ax} cy={ay} r={6} fill={C.ink} />
        <circle cx={bx} cy={ay} r={6} fill={C.green} />
        <Label x={ax - 6} y={ay + 24} size={13} weight={700}>
          A
        </Label>
        <Label x={bx - 4} y={ay + 24} size={13} weight={700} color={C.green}>
          B
        </Label>
        <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={C.red} strokeWidth={2} strokeDasharray="6 5" />
        <line x1={bx} y1={ay} x2={ex} y2={ey} stroke={C.warm} strokeWidth={2} />
        <Label x={bx + 8} y={(ay + ey) / 2} size={12} color={C.warm} weight={600}>
          {fmt(off, 1)} NM
        </Label>
        <Label x={ax + 50} y={ay - 6} size={11} color={C.red}>
          {err}°
        </Label>
        <Label x={(ax + bx) / 2} y={ay + 24} anchor="middle" size={12} color={C.accent}>
          {dist} NM
        </Label>
        <Plane x={px} y={py} rot={-vis} />
        <Label x={20} y={28} size={11} color={C.dim}>
          {L(lang, 'มุมในรูปขยาย 4 เท่าให้เห็นชัด · บิน 60 NM เพี้ยน 1° = ห่างแนว 1 NM', 'Angle drawn 4× larger · 1° off over 60 NM = 1 NM off track')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Gear train ─────────────────────────────────────────────────────────────

const TEETH = [12, 24, 16, 30, 20];

function gearPath(n: number, r: number) {
  const pts: string[] = [];
  const ro = r + 5;
  const ri = r - 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const s = (Math.PI * 2) / n;
    const pt = (ang: number, rad: number) => `${(rad * Math.cos(ang)).toFixed(1)} ${(rad * Math.sin(ang)).toFixed(1)}`;
    pts.push(pt(a, ri), pt(a + s * 0.15, ro), pt(a + s * 0.45, ro), pt(a + s * 0.6, ri));
  }
  return 'M ' + pts.join(' L ') + ' Z';
}

function Gears({ lang, params }: FigureProps) {
  const [count, setCount] = useState(clamp(Math.round(params?.count ?? 4), 2, 5));
  const [rpm, setRpm] = useState(params?.rpm ?? 10);
  const anim = useAnim({ loop: true, duration: 600 });
  const teeth = TEETH.slice(0, count);
  const radii = teeth.map((t) => t * 2.1);
  const width = radii.reduce((a, r) => a + 2 * r, 0);
  let cx = 280 - width / 2;
  const centers = radii.map((r, i) => {
    cx += i === 0 ? r : radii[i - 1]! + r;
    return cx;
  });
  const info = teeth.map((t, i) => ({ t, dir: i % 2 === 0 ? 1 : -1, rpm: (rpm * teeth[0]!) / t }));
  const last = info[info.length - 1]!;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เฟืองขบกัน: ทิศและความเร็วรอบ', en: 'Meshing gears: direction and speed' }}
      anim={anim}
      controls={
        <>
          <Slider label={L(lang, 'จำนวนเฟือง', 'Number of gears')} value={count} min={2} max={5} onChange={setCount} />
          <Slider label={L(lang, 'เฟืองแรกหมุนตามเข็ม', 'First gear, clockwise')} value={rpm} min={5} max={30} unit="rpm" onChange={setRpm} />
        </>
      }
      readout={
        <Readout
          rows={[
            ...info.map((g, i) => ({
              label: `${L(lang, 'เฟือง', 'Gear')} ${i + 1} (${g.t})`,
              value: `${fmt(g.rpm, 1)} rpm ${g.dir > 0 ? '↻' : '↺'}`,
              strong: i === info.length - 1,
              color: i === info.length - 1 ? C.accent : undefined,
            })),
            { label: L(lang, 'เฟืองสุดท้าย', 'Last gear'), value: last.dir > 0 ? L(lang, 'ตามเข็ม', 'clockwise') : L(lang, 'ทวนเข็ม', 'anticlockwise'), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={240} label="gears">
        {teeth.map((t, i) => {
          const g = info[i]!;
          const ang = g.dir * g.rpm * 6 * anim.t + (i % 2 ? 180 / t : 0);
          return (
            <g key={i} transform={`translate(${centers[i]} 125) rotate(${ang})`}>
              <path d={gearPath(t, radii[i]!)} fill={i === teeth.length - 1 ? '#dbeafe' : i === 0 ? '#ffedd5' : C.paper} stroke={C.ink} strokeWidth={1.2} />
              <circle r={4} fill={C.ink} />
              <line x1={0} y1={0} x2={radii[i]! - 8} y2={0} stroke={C.dim} strokeWidth={2} />
            </g>
          );
        })}
        <Label x={280} y={226} anchor="middle" size={11} color={C.dim}>
          {L(lang, 'เฟืองติดกันหมุนสวนทาง · rpm × จำนวนฟัน เท่ากันทุกเฟือง', 'Neighbours turn opposite ways · rpm × teeth is the same for every gear')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Map reading: walking a route on a grid ─────────────────────────────────

const DIRS: Record<string, [number, number]> = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0], NE: [1, 1], NW: [-1, 1], SE: [1, -1], SW: [-1, -1] };
const ROUTES: [string, number][][] = [
  [['N', 2], ['E', 3], ['SE', 1], ['S', 2], ['W', 1]],
  [['S', 1], ['W', 2], ['NE', 1], ['E', 3], ['N', 2]],
];

/** End point of a grid route (x east, y north). */
export function walk(route: [string, number][]) {
  return route.reduce<[number, number]>(([x, y], [d, n]) => [x + DIRS[d]![0] * n, y + DIRS[d]![1] * n], [0, 0]);
}

function GridWalk({ lang, params }: FigureProps) {
  const [ri, setRi] = useState(clamp(Math.round(params?.route ?? 0), 0, ROUTES.length - 1));
  const route = ROUTES[ri]!;
  const anim = useAnim({ duration: route.length * 0.9 + 0.5 });
  const { reset } = anim;
  useEffect(() => reset(), [ri, reset]);
  const pts: [number, number][] = [[0, 0]];
  for (const [d, n] of route) {
    const [x, y] = pts[pts.length - 1]!;
    pts.push([x + DIRS[d]![0] * n, y + DIRS[d]![1] * n]);
  }
  const step = Math.min(route.length, anim.t / 0.9);
  const full = Math.floor(step);
  const frac = step - full;
  const cell = 42;
  const sx = (x: number) => 230 + x * cell;
  const sy = (y: number) => 150 - y * cell;
  const drawn = pts.slice(0, full + 1);
  const cur = full < route.length ? [pts[full]![0] + (pts[full + 1]![0] - pts[full]![0]) * frac, pts[full]![1] + (pts[full + 1]![1] - pts[full]![1]) * frac] : pts[pts.length - 1]!;
  const end = walk(route);
  const desc = (x: number, y: number) =>
    [x ? `${Math.abs(x)} ${x > 0 ? L(lang, 'ตะวันออก', 'E') : L(lang, 'ตะวันตก', 'W')}` : '', y ? `${Math.abs(y)} ${y > 0 ? L(lang, 'เหนือ', 'N') : L(lang, 'ใต้', 'S')}` : ''].filter(Boolean).join(', ') || L(lang, 'จุดเดิม', 'start');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อ่านแผนที่: เดินตามคำสั่งทิศทีละช่วง', en: 'Map reading: follow the directions block by block' }}
      anim={anim}
      controls={
        <Toggle
          label="route"
          value={String(ri)}
          onChange={(v) => setRi(Number(v))}
          options={ROUTES.map((r, i) => ({ value: String(i), label: r.map(([d, n]) => `${d}${n}`).join(' ') }))}
        />
      }
      readout={
        <Readout
          rows={[
            ...route.map(([d, n], i) => ({ label: `${i + 1}.`, value: `${d} ${n}`, strong: i === Math.min(full, route.length - 1), color: i < full ? C.dim : i === full ? C.accent : C.faint })),
            { label: L(lang, 'จบที่', 'Ends'), value: desc(end[0], end[1]), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label="grid walk">
        {Array.from({ length: 11 }, (_, i) => i - 5).map((x) => (
          <line key={`v${x}`} x1={sx(x)} y1={sy(3.3)} x2={sx(x)} y2={sy(-3.3)} stroke={C.grid} strokeWidth={6} />
        ))}
        {Array.from({ length: 7 }, (_, i) => i - 3).map((y) => (
          <line key={`h${y}`} x1={sx(-5.3)} y1={sy(y)} x2={sx(5.3)} y2={sy(y)} stroke={C.grid} strokeWidth={6} />
        ))}
        <polyline points={[...drawn, cur].map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} fill="none" stroke={C.accent} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={sx(0)} cy={sy(0)} r={7} fill={C.ink} />
        <circle cx={sx(cur[0]!)} cy={sy(cur[1]!)} r={7} fill={C.warm} />
        <g transform="translate(505 60)">
          <circle r={26} fill={C.paper} stroke={C.faint} />
          <Vec x1={0} y1={8} x2={0} y2={-22} color={C.red} />
          {(['N', 'E', 'S', 'W'] as const).map((d, i) => (
            <Label key={d} x={[0, 36, 0, -36][i]!} y={[-30, 4, 40, 4][i]!} anchor="middle" size={11} weight={700} color={d === 'N' ? C.red : C.dim}>
              {d}
            </Label>
          ))}
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ─── Solar system ───────────────────────────────────────────────────────────

const PLANETS = [
  { en: 'Mercury', th: 'ดาวพุธ', yr: 0.24, c: '#9ca3af', r: 4, fact: ['ใกล้ดวงอาทิตย์ที่สุด เล็กที่สุด', 'Closest to the Sun, smallest'] },
  { en: 'Venus', th: 'ดาวศุกร์', yr: 0.62, c: '#eab308', r: 6, fact: ['ร้อนที่สุด (เรือนกระจก) สว่างที่สุดบนท้องฟ้า', 'Hottest (greenhouse), brightest in the sky'] },
  { en: 'Earth', th: 'โลก', yr: 1, c: '#2563eb', r: 6, fact: ['ดาวเคราะห์ดวงเดียวที่รู้ว่ามีสิ่งมีชีวิต', 'The only planet known to have life'] },
  { en: 'Mars', th: 'ดาวอังคาร', yr: 1.88, c: '#dc2626', r: 5, fact: ['ดาวเคราะห์สีแดง (เหล็กออกไซด์)', 'The Red Planet (iron oxide)'] },
  { en: 'Jupiter', th: 'ดาวพฤหัสบดี', yr: 11.9, c: '#d97706', r: 11, fact: ['ใหญ่ที่สุดในระบบสุริยะ', 'Largest planet'] },
  { en: 'Saturn', th: 'ดาวเสาร์', yr: 29.5, c: '#ca8a04', r: 9, fact: ['วงแหวนเด่นที่สุด', 'Most famous rings'] },
  { en: 'Uranus', th: 'ดาวยูเรนัส', yr: 84, c: '#06b6d4', r: 7, fact: ['แกนเอียงเกือบนอนตะแคง', 'Spins tipped on its side'] },
  { en: 'Neptune', th: 'ดาวเนปจูน', yr: 165, c: '#4f46e5', r: 7, fact: ['ไกลที่สุด ลมแรงที่สุด', 'Farthest, strongest winds'] },
];

function Planets({ lang, params }: FigureProps) {
  const [sel, setSel] = useState(clamp(Math.round(params?.planet ?? 3), 1, 8));
  const anim = useAnim({ loop: true, duration: 3600 });
  const pl = PLANETS[sel - 1]!;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ระบบสุริยะ: เรียงดาวเคราะห์จากดวงอาทิตย์', en: 'The solar system, in order from the Sun' }}
      anim={anim}
      controls={<Slider label={L(lang, 'ดาวเคราะห์ลำดับที่', 'Planet number')} value={sel} min={1} max={8} onChange={setSel} />}
      readout={
        <Readout
          rows={[
            { label: '#', value: sel },
            { label: 'English', value: pl.en, strong: true },
            { label: 'ไทย', value: pl.th },
            { label: L(lang, 'โคจรรอบละ', 'Orbit'), value: `${pl.yr} ${L(lang, 'ปีโลก', 'Earth yr')}` },
            { label: L(lang, 'จำ', 'Note'), value: pl.fact[lang === 'th' ? 0 : 1] },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label="solar system">
        <circle cx={280} cy={130} r={16} fill="#facc15" />
        {PLANETS.map((p, i) => {
          const rx = 34 + (i + 1) * 29;
          const ry = rx * 0.4;
          const a = (anim.t * 2.4) / Math.sqrt(p.yr) + i;
          const x = 280 + rx * Math.cos(a);
          const y = 130 + ry * Math.sin(a);
          const on = i === sel - 1;
          return (
            <g key={p.en} onClick={() => setSel(i + 1)} style={{ cursor: 'pointer' }}>
              <ellipse cx={280} cy={130} rx={rx} ry={ry} fill="none" stroke={on ? C.accent : C.grid} strokeWidth={on ? 1.5 : 1} />
              {p.en === 'Saturn' && <ellipse cx={x} cy={y} rx={p.r + 6} ry={3} fill="none" stroke={p.c} />}
              <circle cx={x} cy={y} r={p.r} fill={p.c} stroke={on ? C.ink : 'none'} strokeWidth={1.5} />
              {on && (
                <Label x={x} y={y - p.r - 6} anchor="middle" size={12} weight={700}>
                  {lang === 'th' ? p.th : p.en}
                </Label>
              )}
            </g>
          );
        })}
        <Label x={16} y={250} size={11} color={C.dim}>
          {L(lang, 'ไม่ตามสเกล · ดาวพลูโตเป็นดาวเคราะห์แคระ (2006)', 'Not to scale · Pluto is a dwarf planet (since 2006)')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Electromagnetic spectrum ───────────────────────────────────────────────

const BANDS = [
  { to: -11, en: 'Gamma rays', th: 'รังสีแกมมา' },
  { to: -8, en: 'X-rays', th: 'รังสีเอกซ์' },
  { to: Math.log10(4e-7), en: 'Ultraviolet', th: 'อัลตราไวโอเลต' },
  { to: Math.log10(7e-7), en: 'Visible light', th: 'แสงที่ตามองเห็น' },
  { to: -3, en: 'Infrared', th: 'อินฟราเรด' },
  { to: 0, en: 'Microwaves', th: 'ไมโครเวฟ' },
  { to: 4, en: 'Radio waves', th: 'คลื่นวิทยุ' },
];

function visibleColor(nm: number) {
  if (nm < 450) return '#7c3aed';
  if (nm < 495) return '#2563eb';
  if (nm < 570) return '#16a34a';
  if (nm < 590) return '#eab308';
  if (nm < 620) return '#f97316';
  return '#dc2626';
}

function Spectrum({ lang, params }: FigureProps) {
  const [ex, setEx] = useState(params?.exp ?? -6.3);
  const anim = useAnim({ loop: true, duration: 4 });
  const lam = Math.pow(10, ex);
  const f = 3e8 / lam;
  const band = BANDS.find((b) => ex <= b.to) ?? BANDS[BANDS.length - 1]!;
  const bx = (e: number) => 30 + ((e + 12) / 15) * 500;
  const waveLen = 10 + ((ex + 12) / 15) * 180;
  const color = band.en === 'Visible light' ? visibleColor(lam * 1e9) : C.accent;
  const pts = Array.from({ length: 200 }, (_, i) => {
    const x = 30 + i * 2.5;
    return `${x},${190 + 30 * Math.sin(((x - anim.t * 60) / waveLen) * Math.PI * 2)}`;
  }).join(' ');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สเปกตรัมคลื่นแม่เหล็กไฟฟ้า', en: 'The electromagnetic spectrum' }}
      anim={anim}
      controls={<Slider label={L(lang, 'ความยาวคลื่น λ = 10ˣ m', 'Wavelength λ = 10ˣ {m}')} value={ex} min={-12} max={3} step={0.1} onChange={setEx} digits={1} />}
      readout={
        <Readout
          rows={[
            { label: 'λ', value: `${lam.toExponential(1)} m` },
            { label: 'f = c / λ', value: `${f.toExponential(1)} Hz` },
            { label: L(lang, 'ชนิด', 'Band'), value: L(lang, `${band.th} (${band.en})`, band.en), strong: true, color },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label="spectrum">
        {BANDS.map((b, i) => {
          const from = i === 0 ? -12 : BANDS[i - 1]!.to;
          const to = Math.min(3, b.to);
          return (
            <g key={b.en}>
              <rect x={bx(from)} y={50} width={bx(to) - bx(from)} height={40} fill={b.en === 'Visible light' ? '#fde68a' : i % 2 ? '#dbeafe' : '#e0edff'} stroke={C.paper} />
              <Label x={(bx(from) + bx(to)) / 2} y={b.en === 'Visible light' ? 42 : 76} anchor="middle" size={9.5} color={C.ink}>
                {b.en === 'Visible light' ? L(lang, 'แสง', 'Visible') : b.en.replace(' rays', '').replace(' waves', '')}
              </Label>
            </g>
          );
        })}
        <polygon points={`${bx(ex)},96 ${bx(ex) - 7},108 ${bx(ex) + 7},108`} fill={color} />
        <Label x={30} y={122} size={10} color={C.dim}>
          {L(lang, '← สั้น · ความถี่สูง · พลังงานสูง', '← short · high frequency · high energy')}
        </Label>
        <Label x={530} y={122} anchor="end" size={10} color={C.dim}>
          {L(lang, 'ยาว · ความถี่ต่ำ →', 'long · low frequency →')}
        </Label>
        <polyline points={pts} fill="none" stroke={color} strokeWidth={2.5} />
        <Label x={30} y={244} size={10} color={C.dim}>
          {L(lang, 'ทุกชนิดเดินทางด้วยความเร็วแสง c = 3 × 10⁸ m/s ในสุญญากาศ', 'All travel at c = 3 × 10⁸ m/s in a vacuum')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── States of matter (water) ───────────────────────────────────────────────

const SEEDS = Array.from({ length: 24 }, (_, i) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  const r = s - Math.floor(s);
  const s2 = Math.sin(i * 78.233) * 12345.678;
  const r2 = s2 - Math.floor(s2);
  return { r, r2, col: i % 6, row: Math.floor(i / 6) };
});

const tri = (v: number) => {
  const m = ((v % 2) + 2) % 2;
  return m < 1 ? m : 2 - m;
};

function States({ lang, params }: FigureProps) {
  const [temp, setTemp] = useState(params?.temp ?? 25);
  const anim = useAnim({ loop: true, duration: 600 });
  const t = anim.t;
  const state = temp < 0 ? 'solid' : temp < 100 ? 'liquid' : 'gas';
  const box = { x: 40, y: 40, w: 260, h: 220 };
  const pos = SEEDS.map((s, i) => {
    if (state === 'solid') {
      const amp = 1.5 + (temp + 30) / 20;
      return [box.x + 45 + s.col * 34 + amp * Math.sin(t * 9 + i), box.y + box.h - 30 - s.row * 34 + amp * Math.cos(t * 11 + i * 2)];
    }
    if (state === 'liquid') {
      return [box.x + 14 + tri(s.r + t * 0.12 * (0.5 + s.r2)) * (box.w - 28), box.y + box.h - 14 - tri(s.r2 + t * 0.08 * (0.5 + s.r)) * 100];
    }
    const sp = 0.25 + (temp - 100) / 200;
    return [box.x + 10 + tri(s.r * 2 + t * sp * (0.6 + s.r2)) * (box.w - 20), box.y + 10 + tri(s.r2 * 2 + t * sp * (0.6 + s.r)) * (box.h - 20)];
  });
  const names = {
    solid: [L(lang, 'ของแข็ง (Solid): น้ำแข็ง', 'Solid: ice'), L(lang, 'อนุภาคสั่นอยู่กับที่', 'particles vibrate in place')],
    liquid: [L(lang, 'ของเหลว (Liquid): น้ำ', 'Liquid: water'), L(lang, 'อนุภาคไหลผ่านกันได้', 'particles slide past each other')],
    gas: [L(lang, 'แก๊ส (Gas): ไอน้ำ', 'Gas: steam'), L(lang, 'อนุภาคเคลื่อนที่อิสระและเร็ว', 'particles move fast and freely')],
  }[state];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สถานะของสาร: น้ำแข็ง → น้ำ → ไอน้ำ', en: 'States of matter: ice → water → steam' }}
      anim={anim}
      controls={<Slider label={L(lang, 'อุณหภูมิ (ที่ความดัน 1 atm)', 'Temperature (at 1 atm)')} value={temp} min={-30} max={130} unit="°C" onChange={setTemp} />}
      readout={
        <Readout
          rows={[
            { label: L(lang, 'สถานะ', 'State'), value: names[0], strong: true },
            { label: L(lang, 'อนุภาค', 'Particles'), value: names[1] },
            { label: '0 °C', value: L(lang, 'หลอมเหลว (melting) / แข็งตัว (freezing)', 'melting / freezing') },
            { label: '100 °C', value: L(lang, 'เดือด (boiling) / ควบแน่น (condensation)', 'boiling / condensation') },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label="states of matter">
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={C.paper} stroke={C.ink} strokeWidth={1.5} rx={6} />
        {state === 'liquid' && <rect x={box.x + 2} y={box.y + box.h - 120} width={box.w - 4} height={118} fill="#bfdbfe" opacity={0.5} />}
        {pos.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={9} fill={state === 'solid' ? '#93c5fd' : state === 'liquid' ? C.accent : '#60a5fa'} stroke={C.paper} />
        ))}
        <g transform="translate(340 40)">
          <rect x={0} y={0} width={20} height={220} rx={10} fill={C.paper} stroke={C.ink} />
          <rect x={4} y={220 - ((temp + 30) / 160) * 212 - 4} width={12} height={((temp + 30) / 160) * 212} rx={6} fill={C.red} />
          {[0, 100].map((v) => (
            <g key={v}>
              <line x1={20} y1={220 - ((v + 30) / 160) * 212} x2={40} y2={220 - ((v + 30) / 160) * 212} stroke={C.dim} />
              <Label x={46} y={224 - ((v + 30) / 160) * 212} size={11} color={C.dim}>
                {v} °C
              </Label>
            </g>
          ))}
        </g>
        <Label x={420} y={80} size={11} color={C.dim}>
          {L(lang, 'ของแข็ง → แก๊ส โดยตรง:', 'Solid → gas directly:')}
        </Label>
        <Label x={420} y={96} size={11} weight={600}>
          {L(lang, 'ระเหิด (Sublimation)', 'Sublimation')}
        </Label>
        <Label x={420} y={124} size={11} color={C.dim}>
          {L(lang, 'แก๊ส → ของแข็ง โดยตรง:', 'Gas → solid directly:')}
        </Label>
        <Label x={420} y={140} size={11} weight={600}>
          {L(lang, 'การตกผลึก (Deposition)', 'Deposition')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 1997 baht float ────────────────────────────────────────────────────────

/** Approximate monthly THB per USD, Jan 1996 – Dec 1999. */
const BAHT: number[] = [
  25.2, 25.3, 25.3, 25.3, 25.3, 25.3, 25.4, 25.4, 25.4, 25.4, 25.5, 25.6,
  25.7, 25.9, 26.0, 26.0, 25.9, 25.8, 30.4, 32.5, 36.3, 37.7, 39.7, 45.3,
  53.7, 46.6, 41.4, 39.5, 39.2, 42.0, 41.2, 41.6, 40.2, 38.3, 36.5, 36.3,
  36.9, 37.4, 37.7, 37.4, 37.0, 37.2, 37.4, 39.0, 40.3, 39.4, 39.0, 37.9,
];

function Baht1997({ lang }: FigureProps) {
  const anim = useAnim({ duration: 6 });
  const n = Math.max(1, Math.round((BAHT.length - 1) * ease(anim.t / 6))) + 1;
  const x = (i: number) => 60 + (i / (BAHT.length - 1)) * 470;
  const y = (v: number) => 250 - ((v - 20) / 40) * 210;
  const cur = BAHT[n - 1]!;
  const yr = 1996 + Math.floor((n - 1) / 12);
  const mo = ((n - 1) % 12) + 1;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วิกฤตต้มยำกุ้ง 1997: ค่าเงินบาทหลังลอยตัว', en: 'The 1997 Tom Yum Kung crisis: the baht after the float' }}
      anim={anim}
      readout={
        <Readout
          rows={[
            { label: L(lang, 'เดือน', 'Month'), value: `${String(mo).padStart(2, '0')}/${yr}` },
            { label: 'THB / USD', value: fmt(cur, 1), strong: true, color: cur > 30 ? C.red : C.ink },
            { label: L(lang, 'ก่อนลอยตัว', 'Before the float'), value: '≈ 25' },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label="baht chart">
        <Axes x={60} y={40} w={470} h={210} xLabel={L(lang, 'ปี', 'year')} yLabel="THB / USD" />
        {[25, 35, 45, 55].map((v) => (
          <Label key={v} x={54} y={y(v) + 4} anchor="end" size={10} color={C.dim}>
            {v}
          </Label>
        ))}
        {[1996, 1997, 1998, 1999].map((yy, i) => (
          <Label key={yy} x={x(i * 12) + 4} y={266} size={10} color={C.dim}>
            {yy}
          </Label>
        ))}
        <line x1={x(18)} y1={40} x2={x(18)} y2={250} stroke={C.red} strokeDasharray="4 4" />
        <Label x={x(18) + 4} y={56} size={11} color={C.red} weight={600}>
          {L(lang, '2 ก.ค. 1997 ลอยตัวค่าเงินบาท', '2 Jul 1997: baht floated')}
        </Label>
        <polyline points={BAHT.slice(0, n).map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <circle cx={x(n - 1)} cy={y(cur)} r={5} fill={C.accent} />
        <Label x={530} y={30} anchor="end" size={10} color={C.dim}>
          {L(lang, 'ค่าเฉลี่ยรายเดือนโดยประมาณ', 'approximate monthly averages')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const gkFigures: Record<string, ComponentType<FigureProps>> = {
  'gk-tg-timeline': TgTimeline,
  'gk-control-surfaces': ControlSurfaces,
  'gk-adverse-yaw': AdverseYaw,
  'gk-atmosphere': Atmosphere,
  'gk-dew-point': DewPoint,
  'gk-storms': Storms,
  'gk-latlong': LatLong,
  'gk-time-zones': TimeZones,
  'gk-tuc': Tuc,
  'gk-gz': Gz,
  'gk-one-in-sixty': OneInSixty,
  'gk-gears': Gears,
  'gk-grid-walk': GridWalk,
  'gk-planets': Planets,
  'gk-spectrum': Spectrum,
  'gk-states': States,
  'gk-baht-1997': Baht1997,
};
