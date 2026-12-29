import { useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, fmt, useAnim } from './kit';

// Figures for Tang Waves & sound (Schaum's ch. 22–23); ids start with pwv-

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
/** 7.96e-4 → "7.96 × 10⁻⁴" */
const sci = (x: number, digits = 2) => {
  if (!Number.isFinite(x) || x <= 0) return '—';
  let e = Math.floor(Math.log10(x));
  let m = x / 10 ** e;
  if (Number(m.toFixed(digits)) >= 10) {
    m /= 10;
    e += 1;
  }
  return `${m.toFixed(digits)} × 10${String(e).split('').map((ch) => SUP[ch] ?? ch).join('')}`;
};
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

// ─── Ch. 22 · Phase along a travelling wave (transverse or longitudinal) ─────

function PhaseFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'tr' | 'lo'>(params?.long ? 'lo' : 'tr');
  const [d, setD] = useState(params?.d ?? 1);
  const anim = useAnim({});
  const lam = 200; // px per wavelength
  const f = 0.5; // visual frequency (slow motion)
  const x0 = 30;
  const x1 = 80;
  const x2 = x1 + d * lam;
  const cy = mode === 'tr' ? 120 : 112;
  const A = 42;
  const ph = (x: number) => (TAU * (x - x0)) / lam - TAU * f * anim.t;
  const frac = ((d % 1) + 1) % 1;
  const phase = Math.round(frac * 360);
  const inPhase = frac < 1e-9 || frac > 1 - 1e-9;
  const opposite = Math.abs(frac - 0.5) < 1e-9;
  const status = inPhase
    ? th
      ? 'สั่นตรงเฟส (in phase): ขึ้นพร้อมกัน ลงพร้อมกัน'
      : 'In phase: they move together'
    : opposite
      ? th
        ? 'ต่างเฟส 180° (out of phase): เคลื่อนสวนทางกันตลอด'
        : '180° out of phase: always moving opposite ways'
      : th
        ? `ต่างเฟส ${phase}°: ไม่ตรงเฟสและไม่ตรงข้าม`
        : `${phase}° apart: neither in step nor opposite`;

  // Longitudinal: particles sit every 10 px and slide along x.
  const Al = 14;
  const compressions: number[] = [];
  if (mode === 'lo') {
    // ξ = −Al·cos(phase), so dξ/dx ∝ sin(phase). Particles crowd together (compression)
    // where dξ/dx is most negative: phase = −π/2 + 2πn, i.e. x = x0 + λ(n − ¼ + f·t).
    const base = x0 + lam * ((((f * anim.t - 0.25) % 1) + 1) % 1);
    for (let n = -1; n < 4; n++) {
      const x = base + n * lam;
      if (x > 20 && x < 540) compressions.push(x);
    }
  }
  const xi = (x: number) => -Al * Math.cos(ph(x));

  return (
    <FigureFrame
      lang={lang}
      title={{
        th: 'สองจุดบนคลื่นที่ห่างกัน d: ห่างเป็นจำนวนเต็มเท่าของ λ จะสั่นตรงเฟส ห่างครึ่ง λ จะสั่นตรงข้าม',
        en: 'Two points a distance d apart: whole wavelengths apart move in phase, half a wavelength apart move opposite',
      }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชนิดคลื่น' : 'Wave type'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'tr', label: th ? 'ตามขวาง (transverse)' : 'Transverse' },
              { value: 'lo', label: th ? 'ตามยาว (longitudinal)' : 'Longitudinal' },
            ]}
          />
          <Slider label={th ? 'ระยะห่างของสองจุด d (หน่วย λ)' : 'Separation d (in λ)'} value={d} min={0.25} max={2} step={0.25} unit="λ" onChange={setD} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'd / λ', value: fmt(d, 2) },
            { label: th ? 'เฟสต่างกัน = 360° × d/λ' : '{phase gap} = 360° × d/λ', value: `${fmt(d * 360, 0)}° ≡ ${phase}°`, strong: true, color: inPhase ? C.green : opposite ? C.red : C.amber },
            { label: 'v = fλ', value: th ? 'ทุกจุดใช้ f เดียวกัน' : 'same f at every point' },
          ]}
        />
      }
    >
      <Stage w={560} h={240} label={th ? 'คลื่นเคลื่อนที่ไปทางขวา' : 'A wave travelling to the right'}>
        {mode === 'tr' ? (
          <g>
            <line x1={20} y1={cy} x2={540} y2={cy} stroke={C.faint} strokeDasharray="4 4" />
            <path
              d={linePath(Array.from({ length: 128 }, (_, i) => {
                const x = 30 + i * 4;
                return [x, cy - A * Math.sin(ph(x))] as [number, number];
              }))}
              fill="none"
              stroke={C.accent}
              strokeWidth={3}
            />
            {[x1, x2].map((x, i) => {
              const y = cy - A * Math.sin(ph(x));
              return (
                <g key={i}>
                  <line x1={x} y1={cy - A - 8} x2={x} y2={cy + A + 8} stroke={i ? C.warm : C.red} strokeDasharray="3 3" opacity={0.6} />
                  <circle cx={x} cy={y} r={8} fill={i ? C.warm : C.red} stroke={C.paper} strokeWidth={2} />
                </g>
              );
            })}
            <Label x={45} y={cy - A - 12} size={11} color={C.dim}>
              {th ? 'แอมพลิจูด y₀' : 'amplitude y₀'}
            </Label>
            <Vec x1={40} y1={cy} x2={40} y2={cy - A} color={C.dim} width={1.5} />
          </g>
        ) : (
          <g>
            {Array.from({ length: 52 }, (_, i) => {
              const xe = 30 + i * 10;
              const x = xe + xi(xe);
              return <line key={i} x1={x} y1={cy - 40} x2={x} y2={cy + 40} stroke={C.accent} strokeWidth={2} opacity={0.75} />;
            })}
            {[x1, x2].map((xe, i) => {
              const x = xe + xi(xe);
              return (
                <g key={i}>
                  <line x1={xe} y1={cy - 52} x2={xe} y2={cy + 52} stroke={i ? C.warm : C.red} strokeDasharray="3 3" opacity={0.5} />
                  <circle cx={x} cy={cy} r={8} fill={i ? C.warm : C.red} stroke={C.paper} strokeWidth={2} />
                </g>
              );
            })}
            {compressions.map((x, i) => (
              <g key={i}>
                <Label x={x} y={cy - 50} anchor="middle" size={11} color={C.ink} weight={700}>
                  {th ? 'อัด' : 'C'}
                </Label>
                {x + lam / 2 < 540 && x + lam / 2 > 20 && (
                  <Label x={x + lam / 2} y={cy - 50} anchor="middle" size={11} color={C.dim}>
                    {th ? 'ขยาย' : 'R'}
                  </Label>
                )}
              </g>
            ))}
            <Label x={30} y={cy + 66} size={11} color={C.dim}>
              {th ? 'อัด = ส่วนอัด (compression) · ขยาย = ส่วนขยาย (rarefaction) · อนุภาคสั่นซ้าย–ขวา ตามแนวคลื่น' : 'C = compression · R = rarefaction · particles shake left–right, along the wave'}
            </Label>
          </g>
        )}
        <Vec x1={430} y1={24} x2={520} y2={24} color={C.ink} width={2} label="v" labelDx={4} labelDy={4} />
        <Label x={30} y={28} size={12} weight={600} color={inPhase ? C.green : opposite ? C.red : C.amber}>
          {status}
        </Label>
        <line x1={x1} y1={222} x2={x2} y2={222} stroke={C.ink} strokeWidth={1.5} />
        <line x1={x1} y1={216} x2={x1} y2={228} stroke={C.ink} />
        <line x1={x2} y1={216} x2={x2} y2={228} stroke={C.ink} />
        <Label x={(x1 + x2) / 2} y={216} anchor="middle" size={11}>
          {`d = ${fmt(d, 2)}λ`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 22 · Standing waves: string, closed pipe, open pipe ─────────────────

const ORD_EN = ['fundamental', '1st overtone', '2nd overtone', '3rd overtone', '4th overtone', '5th overtone'];
const ORD_TH = ['มูลฐาน (fundamental)', 'โอเวอร์โทนที่ 1', 'โอเวอร์โทนที่ 2', 'โอเวอร์โทนที่ 3', 'โอเวอร์โทนที่ 4', 'โอเวอร์โทนที่ 5'];

function StandingFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const kinds = ['string', 'closed', 'open'] as const;
  const [kind, setKind] = useState<(typeof kinds)[number]>(kinds[clamp(Math.round(params?.kind ?? 0), 0, 2)]!);
  const [m, setM] = useState(params?.m ?? 1);
  const [L, setL] = useState(params?.L ?? (params?.kind ? 0.85 : 0.6));
  const [v, setV] = useState(params?.v ?? (params?.kind ? 340 : 245));
  const anim = useAnim({});
  const closed = kind === 'closed';
  const n = closed ? 2 * m - 1 : m; // harmonic number
  const lamN = closed ? (4 * L) / n : (2 * L) / n;
  const fN = v / lamN;
  const f1 = closed ? v / (4 * L) : v / (2 * L);
  const left = 60;
  const right = 500;
  const W = right - left;
  const cy = 120;
  const A = 56;
  const swing = Math.cos(TAU * 0.6 * anim.t);
  // Displacement envelope along the length (x from 0 at the left to 1 at the right).
  const env = (u: number) => {
    if (kind === 'string') return Math.sin(n * Math.PI * u);
    if (kind === 'open') return Math.cos(n * Math.PI * u);
    return Math.cos(((n * Math.PI) / 2) * u); // open at left (antinode), closed at right (node)
  };
  const nodes: number[] = [];
  const antis: number[] = [];
  for (let i = 0; i <= 400; i++) {
    const u = i / 400;
    const e = Math.abs(env(u));
    const prev = Math.abs(env((i - 1) / 400));
    const next = Math.abs(env((i + 1) / 400));
    if (e < 0.1 && e <= prev && e <= next) nodes.push(u);
    if (e > 0.9 && e >= prev && e >= next) antis.push(u);
  }
  const dedupe = (a: number[]) => a.filter((u, i) => i === 0 || u - a[i - 1]! > 0.01);
  const ns = dedupe(nodes);
  const as = dedupe(antis);
  const curve = (s: number) =>
    linePath(Array.from({ length: 111 }, (_, i) => {
      const u = i / 110;
      return [left + u * W, cy - s * A * env(u)] as [number, number];
    }));
  const name = th ? ORD_TH[m - 1] : ORD_EN[m - 1];

  return (
    <FigureFrame
      lang={lang}
      title={{
        th: 'คลื่นนิ่ง (standing wave): ปลายตรึงหรือปลายปิดเป็นบัพ ปลายเปิดหรือปลายอิสระเป็นปฏิบัพ',
        en: 'Standing waves: fixed or closed ends are nodes, open or free ends are antinodes',
      }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ระบบ' : 'System'}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'string', label: th ? 'เชือกตรึงสองปลาย' : 'String, both ends fixed' },
              { value: 'closed', label: th ? 'ท่อปิดหนึ่งปลาย' : 'Pipe closed at one end' },
              { value: 'open', label: th ? 'ท่อเปิดสองปลาย' : 'Pipe open at both ends' },
            ]}
          />
          <Slider label={th ? 'โหมดที่ (1 = มูลฐาน)' : 'Mode (1 = fundamental)'} value={m} min={1} max={6} step={1} onChange={setM} />
          <Slider label={th ? 'ความยาว L' : 'Length L'} value={L} min={0.2} max={2} step={0.05} unit="m" onChange={setL} />
          <Slider label={th ? 'อัตราเร็วคลื่น v' : 'Wave speed v'} value={v} min={100} max={500} step={5} unit="m/s" onChange={setV} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ฮาร์มอนิกที่ n' : 'harmonic n', value: `${n} (${name})` },
            { label: closed ? 'λₙ = 4L/n' : 'λₙ = 2L/n', value: `${fmt(lamN, 3)} m` },
            { label: closed ? 'f₁ = v/(4L)' : 'f₁ = v/(2L)', value: `${fmt(f1, 1)} Hz` },
            { label: 'fₙ = n·f₁ = v/λₙ', value: `${fmt(fN, 1)} Hz`, strong: true, color: C.accent },
            { label: th ? 'จำนวนบัพ / ปฏิบัพ' : 'nodes / antinodes', value: `${ns.length} / ${as.length}` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'รูปแบบคลื่นนิ่ง' : 'Standing-wave pattern'}>
        {kind === 'string' ? (
          <g>
            <rect x={left - 22} y={cy - 70} width={22} height={140} fill={C.faint} />
            <rect x={right} y={cy - 70} width={22} height={140} fill={C.faint} />
          </g>
        ) : (
          <g>
            <line x1={left} y1={cy - 72} x2={right} y2={cy - 72} stroke={C.ink} strokeWidth={3} />
            <line x1={left} y1={cy + 72} x2={right} y2={cy + 72} stroke={C.ink} strokeWidth={3} />
            {closed && <line x1={right} y1={cy - 74} x2={right} y2={cy + 74} stroke={C.ink} strokeWidth={6} />}
            <Label x={left - 6} y={cy + 92} size={11} color={C.dim} anchor="middle">
              {th ? 'เปิด' : 'open'}
            </Label>
            <Label x={right + 6} y={cy + 92} size={11} color={C.dim} anchor="middle">
              {closed ? (th ? 'ปิด' : 'closed') : th ? 'เปิด' : 'open'}
            </Label>
          </g>
        )}
        <path d={curve(1)} fill="none" stroke={C.faint} strokeWidth={1.5} />
        <path d={curve(-1)} fill="none" stroke={C.faint} strokeWidth={1.5} />
        <path d={curve(swing)} fill="none" stroke={C.accent} strokeWidth={3} />
        {ns.map((u, i) => (
          <g key={`n${i}`}>
            <circle cx={left + u * W} cy={cy} r={5} fill={C.red} />
            <Label x={left + u * W} y={cy + 26} anchor="middle" size={11} color={C.red} weight={700}>
              N
            </Label>
          </g>
        ))}
        {as.map((u, i) => (
          <Label key={`a${i}`} x={left + u * W} y={cy - 64} anchor="middle" size={11} color={C.green} weight={700}>
            A
          </Label>
        ))}
        <line x1={left} y1={226} x2={right} y2={226} stroke={C.ink} />
        <Label x={(left + right) / 2} y={242} anchor="middle" size={11}>
          {`L = ${fmt(L, 2)} m = ${n} × λ/${closed ? 4 : 2}`}
        </Label>
        <Label x={20} y={22} size={11} color={C.dim}>
          {kind === 'string' || kind === 'open'
            ? th
              ? 'ได้ทุกฮาร์มอนิก n = 1, 2, 3, …'
              : 'every harmonic n = 1, 2, 3, …'
            : th
              ? 'ได้เฉพาะฮาร์มอนิกคี่ n = 1, 3, 5, …'
              : '{odd harmonics only,} n = 1, 3, 5, …'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 23 · Intensity and decibels: inverse square + adding sources ────────

const LEVELS: { db: number; en: string; th: string }[] = [
  { db: 0, en: 'threshold of hearing', th: 'เริ่มได้ยิน' },
  { db: 20, en: 'whisper', th: 'เสียงกระซิบ' },
  { db: 60, en: 'conversation', th: 'คุยกันปกติ' },
  { db: 80, en: 'cabin at cruise', th: 'ห้องโดยสาร บินระดับ' },
  { db: 120, en: 'threshold of pain', th: 'เริ่มเจ็บหู' },
  { db: 140, en: 'jet engine, close', th: 'ใกล้เครื่องยนต์เจ็ท' },
];

function DecibelFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [e, setE] = useState(params?.logP ?? 0);
  const [r, setR] = useState(params?.r ?? 10);
  const [N, setN] = useState(params?.n ?? 1);
  const anim = useAnim({ duration: 2, loop: true });
  const P = 10 ** e;
  const I = (N * P) / (4 * Math.PI * r * r);
  const beta = 10 * Math.log10(I / 1e-12);
  const barX = 372;
  const barTop = 30;
  const barH = 200;
  const yOf = (db: number) => barTop + barH - (clamp(db, 0, 160) / 160) * barH;
  const srcX = 60;
  const cy = 130;
  const lx = srcX + 30 + (Math.log10(r) / Math.log10(500)) * 240;
  return (
    <FigureFrame
      lang={lang}
      title={{
        th: 'ความเข้มเสียงลดลงตามกำลังสองของระยะ และระดับความเข้มเสียงวัดเป็นเดซิเบล (log)',
        en: 'Intensity falls as 1/r², and the intensity level is measured in decibels (a log scale)',
      }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'กำลังเสียงของแหล่งกำเนิด P = 10ˣ W, x' : 'Source power P = 10ˣ {W}, x'} value={e} min={-3} max={3} step={0.5} onChange={setE} digits={1} />
          <Slider label={th ? 'ระยะผู้ฟัง r' : 'Listener distance r'} value={r} min={1} max={500} step={1} unit="m" onChange={setR} />
          <Slider label={th ? 'จำนวนแหล่งกำเนิดที่เหมือนกัน N' : 'Number of identical sources N'} value={N} min={1} max={10} step={1} onChange={setN} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'P', value: `${P >= 10 ? fmt(P, 0) : P >= 1 ? fmt(P, 2) : P.toPrecision(2)} W` },
            { label: 'I = N·P / 4πr²', value: `${sci(I)} W/m²` },
            { label: 'β = 10 log(I / 10⁻¹²)', value: `${fmt(beta, 1)} dB`, strong: true, color: beta >= 120 ? C.red : beta >= 85 ? C.amber : C.green },
            { label: th ? 'เพิ่มจาก N แหล่ง: +10 log N' : 'from N sources: +10 log N', value: `+${fmt(10 * Math.log10(N), 1)} dB` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'แหล่งกำเนิดเสียงกับผู้ฟัง และสเกลเดซิเบล' : 'A sound source, a listener and the decibel scale'}>
        {[0, 1, 2, 3].map((k) => {
          const rr = ((anim.t / 2 + k / 4) % 1) * 300;
          return <circle key={k} cx={srcX} cy={cy} r={rr} fill="none" stroke={C.accent} strokeWidth={2} opacity={Math.max(0, 0.7 - rr / 430)} />;
        })}
        <rect x={350} y={0} width={210} height={260} fill={C.sky} />
        <circle cx={srcX} cy={cy} r={12} fill={C.ink} />
        <Label x={srcX} y={cy + 32} anchor="middle" size={11}>
          {N > 1 ? `${N} × P` : 'P'}
        </Label>
        <circle cx={lx} cy={cy} r={9} fill={C.warm} />
        <rect x={lx - 7} y={cy + 10} width={14} height={26} rx={5} fill={C.warm} />
        <line x1={srcX} y1={cy + 56} x2={lx} y2={cy + 56} stroke={C.ink} />
        <Label x={(srcX + lx) / 2} y={cy + 72} anchor="middle" size={11}>
          {`r = ${r} m`}
        </Label>
        <Label x={20} y={24} size={11} color={C.dim}>
          {th ? 'ระยะ ×2 → I ÷ 4 → ลด 6 dB · I ×10 → เพิ่ม 10 dB' : 'r ×2 → I ÷ 4 → −6 dB · I ×10 → +10 dB'}
        </Label>
        <rect x={barX} y={barTop} width={16} height={barH} rx={8} fill={C.paper} stroke={C.dim} />
        <rect x={barX + 3} y={yOf(beta)} width={10} height={barTop + barH - yOf(beta)} rx={5} fill={beta >= 120 ? C.red : beta >= 85 ? C.amber : C.green} />
        {LEVELS.map((l) => (
          <g key={l.db}>
            <line x1={barX - 4} y1={yOf(l.db)} x2={barX + 20} y2={yOf(l.db)} stroke={C.dim} />
            <Label x={barX + 24} y={yOf(l.db) + 4} size={10} color={C.dim}>
              {l.db} · {th ? l.th : l.en}
            </Label>
          </g>
        ))}
        <Label x={barX + 8} y={barTop + barH + 20} anchor="middle" size={11} weight={700}>
          {fmt(beta, 0)} dB
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 23 · Beats from two close frequencies ───────────────────────────────

function BeatsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [f1, setF1] = useState(params?.f1 ?? 12);
  const [f2, setF2] = useState(params?.f2 ?? 14);
  const anim = useAnim({});
  const df = Math.abs(f1 - f2);
  const x0 = 40;
  const w = 480;
  const span = 1.5; // seconds shown
  const t0 = anim.t * 0.25; // slow motion ×¼
  const rows = [
    { cy: 50, A: 18, fn: (t: number) => Math.sin(TAU * f1 * t), color: C.accent },
    { cy: 110, A: 18, fn: (t: number) => Math.sin(TAU * f2 * t), color: C.warm },
    { cy: 195, A: 18, fn: (t: number) => Math.sin(TAU * f1 * t) + Math.sin(TAU * f2 * t), color: C.violet },
  ];
  const path = (row: (typeof rows)[number]) =>
    linePath(Array.from({ length: 481 }, (_, i) => {
      const t = t0 + (i / 480) * span;
      return [x0 + i, row.cy - row.A * row.fn(t)] as [number, number];
    }));
  const envPath = (sgn: number) =>
    linePath(Array.from({ length: 121 }, (_, i) => {
      const t = t0 + (i / 120) * span;
      return [x0 + i * 4, 195 - sgn * 36 * Math.abs(Math.cos(Math.PI * df * t))] as [number, number];
    }));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'บีตส์ (beats): สองเสียงความถี่ใกล้กันรวมกัน ดังค่อยสลับกัน |f₁ − f₂| ครั้งต่อวินาที', en: 'Beats: two close frequencies add up and swell |f₁ − f₂| times a second' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความถี่ f₁' : 'Frequency f₁'} value={f1} min={8} max={20} step={0.5} unit="Hz" digits={1} onChange={setF1} />
          <Slider label={th ? 'ความถี่ f₂' : 'Frequency f₂'} value={f2} min={8} max={20} step={0.5} unit="Hz" digits={1} onChange={setF2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'f_beat = |f₁ − f₂|', value: `${fmt(df, 1)} Hz`, strong: true, color: C.violet },
            { label: th ? 'คาบบีตส์ = 1/f_beat' : 'beat period = 1/f_beat', value: df > 0 ? `${fmt(1 / df, 2)} s` : '—' },
            { label: th ? 'เสียงที่ได้ยิน ≈ (f₁ + f₂)/2' : 'pitch heard ≈ (f₁ + f₂)/2', value: `${fmt((f1 + f2) / 2, 2)} Hz` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'คลื่นสองขบวนกับผลรวม' : 'Two waves and their sum'}>
        {rows.map((row, i) => (
          <g key={i}>
            <line x1={x0} y1={row.cy} x2={x0 + w} y2={row.cy} stroke={C.faint} strokeDasharray="3 4" />
            <path d={path(row)} fill="none" stroke={row.color} strokeWidth={i === 2 ? 2 : 1.6} />
          </g>
        ))}
        <path d={envPath(1)} fill="none" stroke={C.ink} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.7} />
        <path d={envPath(-1)} fill="none" stroke={C.ink} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.7} />
        <Label x={x0} y={22} size={11} color={C.accent}>
          {`f₁ = ${fmt(f1, 1)} Hz`}
        </Label>
        <Label x={x0} y={82} size={11} color={C.warm}>
          {`f₂ = ${fmt(f2, 1)} Hz`}
        </Label>
        <Label x={x0} y={146} size={11} color={C.violet}>
          {th ? 'ผลรวม (ภาพช้าลง ×¼ ช่วงเวลา 1.5 s)' : 'sum (slowed ×¼, 1.5 s window)'}
        </Label>
        <Label x={x0 + w} y={244} anchor="end" size={11} color={C.dim}>
          {df === 0 ? (th ? 'ความถี่เท่ากัน: ไม่มีบีตส์' : 'equal frequencies: no beats') : th ? `ดังสุด ${fmt(df * span, 1)} ครั้งในกรอบนี้` : `${fmt(df * span, 1)} loud swells in this window`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 23 · Doppler effect and the Mach cone ───────────────────────────────

function DopplerFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [M, setM] = useState(params?.mach ?? 0.5);
  const [fs, setFs] = useState(params?.fs ?? 400);
  const vs = 340;
  const c = 55; // px per second (visual)
  const Te = 0.45; // emission interval (visual)
  const xStart = 70;
  const sp = M * c;
  const D = sp > 0 ? clamp(420 / sp, 4, 10) : 8;
  const anim = useAnim({ duration: D, loop: true });
  const t = anim.t;
  const xs = xStart + sp * t;
  const cy = 125;
  const circles: { x: number; r: number }[] = [];
  for (let k = 0; k * Te <= t; k++) {
    const te = k * Te;
    const r = c * (t - te);
    if (r < 640) circles.push({ x: xStart + sp * te, r });
  }
  const vSrc = M * vs;
  const ahead = M < 1 ? (fs * vs) / (vs - vSrc) : NaN;
  const behind = (fs * vs) / (vs + vSrc);
  const cone = M > 1 ? Math.asin(1 / M) : 0;
  return (
    <FigureFrame
      lang={lang}
      title={{
        th: 'ปรากฏการณ์ดอปเพลอร์: หน้าคลื่นอัดกันด้านหน้าแหล่งกำเนิด เมื่อเร็วกว่าเสียงเกิดกรวยมัค (Mach cone)',
        en: 'Doppler effect: wavefronts bunch up ahead of the source; faster than sound, they form a Mach cone',
      }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'เลขมัคของแหล่งกำเนิด M = v_s / v' : 'Source Mach number M = v_s / v'} value={M} min={0} max={2} step={0.05} onChange={setM} />
          <Slider label={th ? 'ความถี่ที่แหล่งปล่อย f_s' : 'Emitted frequency f_s'} value={fs} min={100} max={1000} step={10} unit="Hz" onChange={setFs} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'v (เสียง)' : 'v (sound)', value: `${vs} m/s` },
            { label: 'v_s = M·v', value: `${fmt(vSrc, 0)} m/s` },
            { label: th ? 'ข้างหน้า f_s·v/(v − v_s)' : 'ahead f_s·v/(v − v_s)', value: M < 1 ? `${fmt(ahead, 0)} Hz` : th ? 'ไม่มี (คลื่นกระแทก)' : 'none (shock wave)', color: C.red },
            { label: th ? 'ข้างหลัง f_s·v/(v + v_s)' : 'behind f_s·v/(v + v_s)', value: `${fmt(behind, 0)} Hz`, color: C.accent },
            { label: th ? 'มุมกรวย sinθ = 1/M' : 'cone sinθ = 1/M', value: M > 1 ? `${fmt((cone * 180) / Math.PI, 1)}°` : '—', strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'หน้าคลื่นจากแหล่งกำเนิดที่เคลื่อนที่' : 'Wavefronts from a moving source'}>
        <defs>
          <clipPath id="pwv-dop-clip">
            <rect x={0} y={0} width={560} height={250} rx={12} />
          </clipPath>
        </defs>
        <g clipPath="url(#pwv-dop-clip)">
          {circles.map((ci, i) => (
            <circle key={i} cx={ci.x} cy={cy} r={ci.r} fill="none" stroke={C.accent} strokeWidth={1.6} opacity={0.75} />
          ))}
          {M > 1 && (
            <g>
              <line x1={xs} y1={cy} x2={xs - 400 * Math.cos(cone)} y2={cy - 400 * Math.sin(cone)} stroke={C.red} strokeWidth={2.5} />
              <line x1={xs} y1={cy} x2={xs - 400 * Math.cos(cone)} y2={cy + 400 * Math.sin(cone)} stroke={C.red} strokeWidth={2.5} />
            </g>
          )}
        </g>
        <path d={`M ${xs + 14} ${cy} L ${xs - 10} ${cy - 7} L ${xs - 6} ${cy} L ${xs - 10} ${cy + 7} Z`} fill={C.ink} />
        <path d={`M ${xs - 2} ${cy} L ${xs - 8} ${cy - 16} L ${xs - 2} ${cy - 16} L ${xs + 4} ${cy} Z`} fill={C.ink} />
        <path d={`M ${xs - 2} ${cy} L ${xs - 8} ${cy + 16} L ${xs - 2} ${cy + 16} L ${xs + 4} ${cy} Z`} fill={C.ink} />
        <Label x={548} y={236} anchor="end" size={11} color={C.dim}>
          {M === 0
            ? th
              ? 'หยุดนิ่ง: หน้าคลื่นเป็นวงกลมร่วมศูนย์'
              : 'At rest: concentric wavefronts'
            : M < 1
              ? th
                ? 'ข้างหน้าหน้าคลื่นถี่ = เสียงสูง · ข้างหลังห่าง = เสียงต่ำ'
                : 'Crowded ahead = higher pitch · spread behind = lower pitch'
              : M === 1
                ? th
                  ? 'M = 1: หน้าคลื่นซ้อนกันที่จมูกเครื่อง (กำแพงเสียง)'
                  : 'M = 1: fronts pile up at the nose (the "sound barrier")'
                : th
                  ? 'M > 1: หน้าคลื่นรวมเป็นกรวยมัค ได้ยินเป็นเสียงบูม (sonic boom)'
                  : 'M > 1: fronts merge into a Mach cone, heard as a sonic boom'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 23 · Interference of two in-phase sources ───────────────────────────

function InterferenceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [lam, setLam] = useState(params?.lambda ?? 0.5);
  const [py, setPy] = useState(params?.py ?? 0);
  const anim = useAnim({});
  const S = 100; // px per metre
  const s1 = { x: 60, y: 40 };
  const s2 = { x: 60, y: 200 };
  const P = { x: 400, y: 120 - py * S };
  const L1 = Math.hypot(P.x - s1.x, P.y - s1.y) / S;
  const L2 = Math.hypot(P.x - s2.x, P.y - s2.y) / S;
  const dL = L1 - L2;
  const ratio = dL / lam;
  const amp = Math.abs(Math.cos((Math.PI * dL) / lam));
  const f = 0.5; // visual
  const tt = anim.t;
  const crests = () => {
    const out: number[] = [];
    const lp = lam * S;
    const shift = (f * tt) % 1;
    for (let k = 0; k * lp < 460; k++) out.push((k + shift) * lp);
    return out;
  };
  const near = (x: number) => Math.abs(x - Math.round(x)) < 0.05;
  const status = near(ratio)
    ? th
      ? 'เสริมกัน (constructive): ดัง'
      : 'Constructive: loud'
    : near(ratio - 0.5)
      ? th
        ? 'หักล้างกัน (destructive): เงียบ'
        : 'Destructive: quiet'
      : th
        ? 'กึ่งกลาง: ดังบ้าง'
        : 'In between: partly loud';
  const trace = (phase: number, a: number, cy: number) =>
    linePath(Array.from({ length: 91 }, (_, i) => {
      const x = 40 + i * 4.8;
      return [x, cy - a * Math.sin(TAU * (i / 25) - TAU * f * tt + phase)] as [number, number];
    }));
  return (
    <FigureFrame
      lang={lang}
      title={{
        th: 'การแทรกสอด (interference): ผลต่างระยะทาง = nλ ได้เสียงดัง, = (n + ½)λ ได้เสียงเงียบ',
        en: 'Interference: path difference nλ gives a loud spot, (n + ½)λ a quiet spot',
      }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความยาวคลื่น λ' : 'Wavelength λ'} value={lam} min={0.2} max={1} step={0.05} unit="m" onChange={setLam} />
          <Slider label={th ? 'ตำแหน่งจุด P (สูงจากแนวกลาง)' : 'Point P (height above centre line)'} value={py} min={-1} max={1} step={0.05} unit="m" onChange={setPy} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'L₁ (S₁→P)', value: `${fmt(L1, 3)} m` },
            { label: 'L₂ (S₂→P)', value: `${fmt(L2, 3)} m` },
            { label: 'ΔL = L₁ − L₂', value: `${fmt(dL, 3)} m` },
            { label: 'ΔL / λ', value: fmt(ratio, 2), strong: true, color: near(ratio) ? C.green : near(ratio - 0.5) ? C.red : C.amber },
            { label: th ? 'แอมพลิจูดลัพธ์ (เท่าของ 2A)' : 'resultant amplitude (× 2A)', value: fmt(amp, 2) },
          ]}
        />
      }
    >
      <Stage w={560} h={330} label={th ? 'แหล่งกำเนิดเสียงสองแหล่งที่เฟสตรงกัน' : 'Two in-phase sound sources'}>
        <defs>
          <clipPath id="pwv-int-clip">
            <rect x={10} y={8} width={540} height={214} />
          </clipPath>
        </defs>
        <g clipPath="url(#pwv-int-clip)">
          {crests().map((r, i) => (
            <circle key={`a${i}`} cx={s1.x} cy={s1.y} r={r} fill="none" stroke={C.accent} strokeWidth={1.2} opacity={0.45} />
          ))}
          {crests().map((r, i) => (
            <circle key={`b${i}`} cx={s2.x} cy={s2.y} r={r} fill="none" stroke={C.warm} strokeWidth={1.2} opacity={0.45} />
          ))}
        </g>
        <line x1={s1.x} y1={s1.y} x2={P.x} y2={P.y} stroke={C.accent} strokeWidth={2} />
        <line x1={s2.x} y1={s2.y} x2={P.x} y2={P.y} stroke={C.warm} strokeWidth={2} />
        <circle cx={s1.x} cy={s1.y} r={8} fill={C.accent} />
        <circle cx={s2.x} cy={s2.y} r={8} fill={C.warm} />
        <Label x={s1.x - 30} y={s1.y + 4} size={12} weight={700} color={C.accent}>
          S₁
        </Label>
        <Label x={s2.x - 30} y={s2.y + 4} size={12} weight={700} color={C.warm}>
          S₂
        </Label>
        <circle cx={P.x} cy={P.y} r={7} fill={C.ink} />
        <Label x={P.x + 12} y={P.y + 4} size={12} weight={700}>
          P
        </Label>
        <Label x={548} y={22} anchor="end" size={12} weight={600} color={near(ratio) ? C.green : near(ratio - 0.5) ? C.red : C.amber}>
          {status}
        </Label>
        <line x1={10} y1={226} x2={550} y2={226} stroke={C.grid} />
        <path d={trace(0, 12, 246)} fill="none" stroke={C.accent} strokeWidth={1.5} />
        <path d={trace((-TAU * dL) / lam, 12, 274)} fill="none" stroke={C.warm} strokeWidth={1.5} />
        <path d={linePath(Array.from({ length: 91 }, (_, i) => {
          const x = 40 + i * 4.8;
          const a = TAU * (i / 25) - TAU * f * tt;
          return [x, 308 - 9 * (Math.sin(a) + Math.sin(a - (TAU * dL) / lam))] as [number, number];
        }))} fill="none" stroke={C.violet} strokeWidth={2} />
        <Label x={548} y={250} anchor="end" size={10} color={C.accent}>
          {th ? 'จาก S₁ ที่ P' : 'from S₁ at P'}
        </Label>
        <Label x={548} y={278} anchor="end" size={10} color={C.warm}>
          {th ? 'จาก S₂ ที่ P' : 'from S₂ at P'}
        </Label>
        <Label x={548} y={312} anchor="end" size={10} color={C.violet}>
          {th ? 'ผลรวมที่ P' : 'sum at P'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const phyWavesFigures: Record<string, ComponentType<FigureProps>> = {
  'pwv-phase': PhaseFigure,
  'pwv-standing': StandingFigure,
  'pwv-db': DecibelFigure,
  'pwv-beats': BeatsFigure,
  'pwv-doppler': DopplerFigure,
  'pwv-interf': InterferenceFigure,
};
