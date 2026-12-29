import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, fmt, useAnim } from './kit';

// Figures for Tang Electricity (Schaum's ch. 24–29); ids start with pel-.
// Constants match the lessons: k = 8.99×10⁹ N·m²/C², e = 1.60×10⁻¹⁹ C, ε₀ = 8.85×10⁻¹² C²/(N·m²).

const K = 8.99e9;
const E_CHARGE = 1.6e-19;
const EPS0 = 8.85e-12;
const M_E = 9.11e-31;
const M_P = 1.67e-27;
const M_ALPHA = 6.64e-27;

type Pt = [number, number];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) =>
  String(n)
    .split('')
    .map((c) => (c === '-' ? '⁻' : SUPS[Number(c)]))
    .join('');

/** Number in scientific notation (plain decimals for 0.01 … 9999). */
function sci(n: number, sig = 3) {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(n)));
  let ms = (n / 10 ** e).toFixed(sig - 1);
  if (Math.abs(Number(ms)) >= 10) {
    e += 1;
    ms = (n / 10 ** e).toFixed(sig - 1);
  }
  if (e >= -2 && e <= 3) return fmt(n, Math.max(0, sig - 1 - e));
  return `${ms}×10${sup(e)}`;
}

const PREFIX: [number, string][] = [
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
];

/** Number with an SI prefix, e.g. 88.5 pF. */
function eng(n: number, unit: string, sig = 3) {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return `0 ${unit}`;
  const a = Math.abs(n);
  const p = PREFIX.find(([f]) => a >= f * 0.9995) ?? PREFIX[PREFIX.length - 1];
  const v = n / p[0];
  const dg = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(v))));
  return `${fmt(v, dg)} ${p[1]}${unit}`;
}

// ─── Polyline helpers for moving charge dots ─────────────────────────────────

function polyLen(pts: Pt[]) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}

function along(pts: Pt[], s: number): Pt {
  const L = polyLen(pts);
  let d = ((s % L) + L) % L;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg) {
      const f = seg ? d / seg : 0;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
    }
    d -= seg;
  }
  return pts[pts.length - 1];
}

/**
 * Distance travelled along a path by dots moving at `speed` px/s, integrated frame by frame
 * so that a speed change does not make the dots jump.
 */
function usePhase(t: number, speed: number) {
  const ref = useRef({ t, s: 0 });
  const st = ref.current;
  const dt = t - st.t;
  if (dt > 0) st.s += speed * dt;
  st.t = t;
  return st.s;
}

/** Evenly spaced dots shifted `shift` px along a path (negative = backwards). */
function Dots({ pts, shift, gap = 34, color = C.accent, r = 3.5, opacity = 1 }: { pts: Pt[]; shift: number; gap?: number; color?: string; r?: number; opacity?: number }) {
  const L = polyLen(pts);
  const n = Math.max(1, Math.floor(L / gap));
  const g = L / n;
  return (
    <g opacity={opacity}>
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = along(pts, i * g + shift);
        return <circle key={i} cx={x} cy={y} r={r} fill={color} />;
      })}
    </g>
  );
}

const pathD = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Wire polyline. */
function Wire({ pts, color = C.ink, width = 2 }: { pts: Pt[]; color?: string; width?: number }) {
  return <path d={pathD(pts)} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />;
}

/** Zig-zag resistor centred at (x, y), drawn over a wire. */
function Resistor({ x, y, vertical, len = 60, label, color = C.ink, labelSide = 1 }: { x: number; y: number; vertical?: boolean; len?: number; label?: string; color?: string; labelSide?: 1 | -1 }) {
  const n = 6;
  const amp = 8;
  const pts: Pt[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const u = -len / 2 + (len * i) / (n * 2);
    const v = i === 0 || i === n * 2 ? 0 : i % 2 ? -amp : amp;
    pts.push(vertical ? [x + v, y + u] : [x + u, y + v]);
  }
  return (
    <g>
      {vertical ? (
        <rect x={x - 10} y={y - len / 2} width={20} height={len} fill={C.sky} />
      ) : (
        <rect x={x - len / 2} y={y - 10} width={len} height={20} fill={C.sky} />
      )}
      <path d={pathD(pts)} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      {label &&
        (vertical ? (
          <Label x={x + labelSide * 16} y={y + 4} anchor={labelSide > 0 ? 'start' : 'end'} size={12} weight={600} color={color}>
            {label}
          </Label>
        ) : (
          <Label x={x} y={y - 16 * labelSide + (labelSide < 0 ? 10 : 0)} anchor="middle" size={12} weight={600} color={color}>
            {label}
          </Label>
        ))}
    </g>
  );
}

/** Battery cell; vertical cells have + on top, horizontal cells have + on the right. */
function Cell({ x, y, vertical = true, label, labelSide = -1 }: { x: number; y: number; vertical?: boolean; label?: string; labelSide?: 1 | -1 }) {
  return (
    <g>
      {vertical ? (
        <>
          <rect x={x - 18} y={y - 9} width={36} height={18} fill={C.sky} />
          <line x1={x - 16} y1={y - 5} x2={x + 16} y2={y - 5} stroke={C.red} strokeWidth={2} />
          <line x1={x - 8} y1={y + 5} x2={x + 8} y2={y + 5} stroke={C.ink} strokeWidth={4} />
          <Label x={x + 20} y={y - 6} size={12} weight={700} color={C.red}>
            +
          </Label>
          {label && (
            <Label x={x + labelSide * 24} y={y + 16} anchor={labelSide > 0 ? 'start' : 'end'} size={12} weight={600}>
              {label}
            </Label>
          )}
        </>
      ) : (
        <>
          <rect x={x - 9} y={y - 18} width={18} height={36} fill={C.sky} />
          <line x1={x + 5} y1={y - 16} x2={x + 5} y2={y + 16} stroke={C.red} strokeWidth={2} />
          <line x1={x - 5} y1={y - 8} x2={x - 5} y2={y + 8} stroke={C.ink} strokeWidth={4} />
          {label && (
            <Label x={x} y={y - 22} anchor="middle" size={12} weight={600}>
              {label}
            </Label>
          )}
        </>
      )}
    </g>
  );
}

// ─── Ch. 24 · Coulomb's law and field lines ──────────────────────────────────

type PointCharge = { x: number; y: number; q: number };

function fieldLines(charges: PointCharge[], w: number, h: number) {
  const pos = charges.filter((c) => c.q > 0);
  const sources = pos.length ? pos : charges.filter((c) => c.q < 0);
  const dir = pos.length ? 1 : -1;
  const lines: { pts: Pt[]; dir: number }[] = [];
  for (const c of sources) {
    const n = clamp(Math.round(Math.abs(c.q)) * 2, 6, 16);
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n + 0.15;
      let x = c.x + 14 * Math.cos(a);
      let y = c.y + 14 * Math.sin(a);
      const pts: Pt[] = [[x, y]];
      for (let s = 0; s < 320; s++) {
        let ex = 0;
        let ey = 0;
        for (const o of charges) {
          const dx = x - o.x;
          const dy = y - o.y;
          const d2 = dx * dx + dy * dy;
          const d = Math.sqrt(d2);
          ex += (o.q * dx) / (d2 * d);
          ey += (o.q * dy) / (d2 * d);
        }
        const m = Math.hypot(ex, ey);
        if (!m) break;
        x += (dir * 4 * ex) / m;
        y += (dir * 4 * ey) / m;
        if (x < 2 || x > w - 2 || y < 2 || y > h - 2) break;
        pts.push([x, y]);
        if (charges.some((o) => o !== c && Math.hypot(x - o.x, y - o.y) < 13)) break;
      }
      lines.push({ pts, dir });
    }
  }
  return lines;
}

function CoulombFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [q1, setQ1] = useState(params?.q1 ?? 4);
  const [q2, setQ2] = useState(params?.q2 ?? -6);
  const [r, setR] = useState(params?.r ?? 30);
  const anim = useAnim({ duration: 2.5 });
  const { reset } = anim;
  useEffect(() => reset(), [q1, q2, r, reset]);

  const W = 560;
  const H = 280;
  const sep = r * 6.5;
  const x1 = W / 2 - sep / 2;
  const x2 = W / 2 + sep / 2;
  const cy = 140;
  const charges: PointCharge[] = useMemo(
    () =>
      [
        { x: x1, y: cy, q: q1 },
        { x: x2, y: cy, q: q2 },
      ].filter((c) => c.q !== 0),
    [x1, x2, q1, q2],
  );
  const lines = useMemo(() => fieldLines(charges, W, H), [charges]);

  const rm = r / 100;
  const F = (K * Math.abs(q1 * 1e-6 * q2 * 1e-6)) / (rm * rm);
  const attract = q1 * q2 < 0;
  const L = F > 0 ? clamp(18 + 12 * Math.log10(F / 0.02), 10, Math.min(80, x1 - 30)) : 0;
  const grow = ease(clamp(anim.t / 1.2, 0, 1));
  const Ex = (K * (q1 - q2) * 1e-6) / ((rm / 2) * (rm / 2));
  const frac = ease(clamp(anim.t / 2.2, 0, 1));

  const chargeFill = (q: number) => (q > 0 ? C.red : q < 0 ? C.accent : C.dim);

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของคูลอมบ์ (Coulomb’s law): แรงระหว่างประจุสองตัวและเส้นสนามไฟฟ้า', en: 'Coulomb’s law: the force between two charges and their field lines' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ประจุ q₁' : 'Charge q₁'} value={q1} min={-10} max={10} step={1} unit="µC" onChange={setQ1} />
          <Slider label={th ? 'ประจุ q₂' : 'Charge q₂'} value={q2} min={-10} max={10} step={1} unit="µC" onChange={setQ2} />
          <Slider label={th ? 'ระยะห่าง r' : 'Separation r'} value={r} min={6} max={60} step={1} unit="cm" onChange={setR} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'r', value: `${fmt(rm, 2)} m` },
            {
              label: 'F = k|q₁q₂|/r²',
              value: F > 0 ? `${sci(F)} N` : '0 N',
              strong: true,
              color: attract ? C.green : F > 0 ? C.red : C.dim,
            },
            {
              label: th ? 'ชนิดของแรง' : 'Type',
              value: F === 0 ? (th ? 'ไม่มีแรง' : 'no force') : attract ? (th ? 'ดูดกัน' : 'attract') : th ? 'ผลักกัน' : 'repel',
            },
            {
              label: th ? 'E ที่จุดกึ่งกลาง' : 'E at midpoint',
              value: Ex === 0 ? '0 N/C' : `${sci(Math.abs(Ex))} N/C ${Ex > 0 ? '→' : '←'}`,
            },
          ]}
        />
      }
    >
      <Stage w={W} h={H} label={th ? 'ประจุสองตัว แรงที่กระทำ และเส้นสนามไฟฟ้า' : 'Two charges, the forces on them and the field lines'}>
        {lines.map((ln, i) => {
          const n = Math.max(2, Math.ceil(ln.pts.length * frac));
          const shown = ln.pts.slice(0, n);
          const k = 18;
          const head = ln.pts.length > k + 2 && n > k + 2;
          let arrow = null;
          if (head) {
            const [ax, ay] = ln.pts[k];
            const [bx, by] = ln.pts[k + 2];
            const ux = ((bx - ax) * ln.dir) / Math.hypot(bx - ax, by - ay);
            const uy = ((by - ay) * ln.dir) / Math.hypot(bx - ax, by - ay);
            const px = -uy * 4;
            const py = ux * 4;
            const tx = ax + ux * 5;
            const ty = ay + uy * 5;
            arrow = <path d={`M ${tx} ${ty} L ${tx - ux * 9 + px} ${ty - uy * 9 + py} L ${tx - ux * 9 - px} ${ty - uy * 9 - py} Z`} fill={C.violet} opacity={0.75} />;
          }
          return (
            <g key={i}>
              <path d={pathD(shown)} fill="none" stroke={C.violet} strokeWidth={1.2} opacity={0.45} />
              {arrow}
            </g>
          );
        })}
        <line x1={x1} y1={cy + 34} x2={x2} y2={cy + 34} stroke={C.dim} strokeDasharray="4 4" />
        <Label x={W / 2} y={cy + 50} anchor="middle" size={12} color={C.dim}>
          {`r = ${r} cm`}
        </Label>
        {F > 0 && (
          <>
            {attract ? (
              <>
                <Vec x1={x1 - 16 - L * grow} y1={cy} x2={x1 - 16} y2={cy} color={C.green} label="F" labelDx={-L * grow - 4} labelDy={-10} />
                <Vec x1={x2 + 16 + L * grow} y1={cy} x2={x2 + 16} y2={cy} color={C.green} label="F" labelDx={L * grow - 6} labelDy={-10} />
              </>
            ) : (
              <>
                <Vec x1={x1 - 16} y1={cy} x2={x1 - 16 - L * grow} y2={cy} color={C.red} label="F" labelDx={-4} labelDy={-10} />
                <Vec x1={x2 + 16} y1={cy} x2={x2 + 16 + L * grow} y2={cy} color={C.red} label="F" labelDx={-6} labelDy={-10} />
              </>
            )}
          </>
        )}
        {[
          { x: x1, q: q1, name: 'q₁' },
          { x: x2, q: q2, name: 'q₂' },
        ].map((c) => (
          <g key={c.name}>
            <circle cx={c.x} cy={cy} r={13} fill={chargeFill(c.q)} stroke={C.paper} strokeWidth={2} />
            <Label x={c.x} y={cy + 5} anchor="middle" size={15} weight={700} color={C.paper}>
              {c.q > 0 ? '+' : c.q < 0 ? '−' : '0'}
            </Label>
            <Label x={c.x} y={cy - 22} anchor="middle" size={12} weight={600} color={chargeFill(c.q)}>
              {`${c.name} = ${c.q < 0 ? `−${Math.abs(c.q)}` : c.q} μC`}
            </Label>
          </g>
        ))}
        <Label x={12} y={22} size={12} color={C.dim}>
          {th ? 'เส้นสนามออกจากประจุบวก เข้าหาประจุลบ' : 'Field lines leave + charges and end on − charges'}
        </Label>
        <Label x={W - 12} y={H - 12} anchor="end" size={12} color={attract ? C.green : C.red}>
          {F === 0 ? '' : attract ? (th ? 'ต่างชนิดกัน → ดูดกัน' : 'Unlike charges → attract') : th ? 'ชนิดเดียวกัน → ผลักกัน' : 'Like charges → repel'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 25 · A charge accelerated between two plates ───────────────────────

type Particle = 'e' | 'p' | 'a';

function AccelFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [V, setV] = useState(params?.V ?? 2000);
  const [d, setD] = useState(params?.d ?? 10);
  const [kind, setKind] = useState<Particle>((['e', 'p', 'a'] as Particle[])[params?.particle ?? 0] ?? 'e');
  const T = 2.4;
  const anim = useAnim({ duration: T + 0.6 });
  const { reset } = anim;
  useEffect(() => reset(), [V, d, kind, reset]);

  const N = kind === 'a' ? 2 : 1;
  const m = kind === 'e' ? M_E : kind === 'p' ? M_P : M_ALPHA;
  const q = N * E_CHARGE;
  const dm = d / 1000;
  const E = V / dm;
  const F = q * E;
  const a = F / m;
  const KE = q * V;
  const v = Math.sqrt((2 * KE) / m);
  const time = (2 * dm) / v;

  const left = 150;
  const right = 410;
  const p = clamp(anim.t / T, 0, 1);
  const x = left + 14 + (right - left - 28) * p * p;
  const leftPlus = kind !== 'e';
  const col = kind === 'e' ? C.accent : C.red;
  const name = kind === 'e' ? (th ? 'อิเล็กตรอน' : 'electron') : kind === 'p' ? (th ? 'โปรตอน' : 'proton') : th ? 'อนุภาคแอลฟา' : 'alpha particle';

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ประจุถูกเร่งด้วยความต่างศักย์: ได้พลังงานจลน์ qV', en: 'A charge accelerated through a potential difference gains KE = qV' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความต่างศักย์ V' : 'Potential difference V'} value={V} min={100} max={5000} step={100} unit="V" onChange={setV} />
          <Slider label={th ? 'ระยะห่างแผ่น d' : 'Plate gap d'} value={d} min={2} max={30} step={1} unit="mm" onChange={setD} />
          <Toggle
            label="particle"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'e', label: th ? 'อิเล็กตรอน' : 'Electron' },
              { value: 'p', label: th ? 'โปรตอน' : 'Proton' },
              { value: 'a', label: th ? 'แอลฟา (2e)' : 'Alpha (2e)' },
            ]}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'E = V/d', value: `${sci(E)} V/m` },
            { label: 'F = qE', value: `${sci(F)} N` },
            { label: 'a = F/m', value: `${sci(a)} m/s²` },
            { label: 'KE = qV', value: `${fmt(N * V, 0)} eV = ${sci(KE)} J`, strong: true, color: C.green },
            { label: 'v = √(2qV/m)', value: `${sci(v)} m/s`, strong: true },
            { label: th ? 'เวลาในช่อง' : 'Time in gap', value: `${sci(time)} s` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'อนุภาคมีประจุวิ่งจากแผ่นหนึ่งไปอีกแผ่นหนึ่ง' : 'A charged particle crossing from one plate to the other'}>
        <rect x={left - 8} y={40} width={8} height={170} fill={leftPlus ? C.red : C.accent} />
        <rect x={right} y={40} width={8} height={170} fill={leftPlus ? C.accent : C.red} />
        <Label x={left - 4} y={32} anchor="middle" size={16} weight={700} color={leftPlus ? C.red : C.accent}>
          {leftPlus ? '+' : '−'}
        </Label>
        <Label x={right + 4} y={32} anchor="middle" size={16} weight={700} color={leftPlus ? C.accent : C.red}>
          {leftPlus ? '−' : '+'}
        </Label>
        {[70, 110, 150, 190].map((y) =>
          leftPlus ? (
            <Vec key={y} x1={left + 30} y1={y} x2={right - 30} y2={y} color={C.violet} width={1.2} dashed />
          ) : (
            <Vec key={y} x1={right - 30} y1={y} x2={left + 30} y2={y} color={C.violet} width={1.2} dashed />
          ),
        )}
        <Label x={(left + right) / 2} y={60} anchor="middle" size={12} color={C.violet}>
          {th ? 'สนาม E ชี้จาก + ไป −' : 'Field E points from + to −'}
        </Label>
        <circle cx={x} cy={130} r={kind === 'a' ? 9 : kind === 'p' ? 7 : 5} fill={col} />
        <rect x={left + 20} y={190} width={(right - left - 40) * p} height={8} rx={4} fill={C.green} opacity={0.8} />
        <Label x={left + 20} y={184} size={11} color={C.green}>
          {th ? 'อัตราเร็ว v (เพิ่มเชิงเส้นตามเวลา)' : 'speed v (grows linearly with time)'}
        </Label>
        <Label x={x} y={160} anchor="middle" size={12} color={col} weight={600}>
          {name}
        </Label>
        <line x1={left} y1={226} x2={right} y2={226} stroke={C.dim} />
        <Label x={(left + right) / 2} y={242} anchor="middle" size={12} color={C.dim}>
          {`d = ${d} mm · V = ${V} V`}
        </Label>
        <Label x={548} y={110} anchor="end" size={12} color={C.dim}>
          {kind === 'e' ? (th ? 'ประจุลบวิ่ง' : 'Negative charge') : th ? 'ประจุบวกวิ่ง' : 'Positive charge'}
        </Label>
        <Label x={548} y={126} anchor="end" size={12} color={C.dim}>
          {kind === 'e' ? (th ? 'สวนทิศ E' : 'moves against E') : th ? 'ตามทิศ E' : 'moves along E'}
        </Label>
        <Label x={12} y={110} size={12} color={C.dim}>
          x ∝ t²
        </Label>
        <Label x={12} y={126} size={12} color={C.dim}>
          {th ? '(เร่งสม่ำเสมอ)' : '(uniform a)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 25 · Parallel-plate capacitor ───────────────────────────────────────

type CapMode = 'on' | 'off';

function CapacitorFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [A, setA] = useState(params?.A ?? 150);
  const [d, setD] = useState(params?.d ?? 1.5);
  const [Kd, setKd] = useState(params?.K ?? 1);
  const [Vb, setVb] = useState(params?.V ?? 200);
  const [mode, setMode] = useState<CapMode>('on');
  const [Q0, setQ0] = useState(0);

  const Cap = (Kd * EPS0 * (A * 1e-4)) / (d * 1e-3);
  const Q = mode === 'on' ? Cap * Vb : Q0;
  const V = mode === 'on' ? Vb : Q0 / Cap;
  const E = V / (d * 1e-3);
  const U = 0.5 * Cap * V * V;

  const switchMode = (m: CapMode) => {
    if (m === 'off' && mode === 'on') setQ0(Cap * Vb);
    setMode(m);
  };

  const anim = useAnim({ duration: 2 });
  const { reset } = anim;
  const prevQ = useRef(Q);
  const [flow, setFlow] = useState(0);
  useEffect(() => {
    const dq = Q - prevQ.current;
    prevQ.current = Q;
    if (Math.abs(dq) > 1e-15) {
      setFlow(Math.sign(dq));
      reset();
    }
  }, [Q, reset]);

  const gap = 20 + d * 30;
  const yt = 140 - gap / 2;
  const yb = 140 + gap / 2;
  const pw = 120 + A * 0.5;
  const cx = 330;
  const n = clamp(Math.round(6 * Math.sqrt(Q / 1e-8)), 0, 24);
  const nArrows = gap > 46 && E > 0 ? clamp(Math.round(3 * Math.sqrt(E / 1e5)), 1, 10) : 0;
  const topWire: Pt[] = [
    [70, 131],
    [70, 24],
    [cx, 24],
    [cx, yt - 3],
  ];
  const botWire: Pt[] = [
    [cx, yb + 3],
    [cx, 262],
    [70, 262],
    [70, 149],
  ];
  const flowing = mode === 'on' && flow !== 0 && anim.t < 1.6;
  const flowOpacity = flowing ? 1 - anim.t / 1.6 : 0;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตัวเก็บประจุแผ่นขนาน (parallel-plate capacitor): C = Kε₀A/d', en: 'Parallel-plate capacitor: C = Kε₀A/d' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'พื้นที่แผ่น A' : 'Plate area A'} value={A} min={50} max={500} step={10} unit="cm²" onChange={setA} />
          <Slider label={th ? 'ระยะห่าง d' : 'Gap d'} value={d} min={0.5} max={5} step={0.5} unit="mm" onChange={setD} digits={1} />
          <Slider label={th ? 'ค่าคงที่ไดอิเล็กทริก K' : 'Dielectric constant K'} value={Kd} min={1} max={8} step={0.5} onChange={setKd} digits={1} />
          {mode === 'on' && <Slider label={th ? 'แรงดันแบตเตอรี่ V' : 'Battery voltage V'} value={Vb} min={0} max={500} step={10} unit="V" onChange={setVb} />}
          <Toggle
            label="battery"
            value={mode}
            onChange={switchMode}
            options={[
              { value: 'on', label: th ? 'ต่อแบตเตอรี่ไว้ (V คงที่)' : 'Battery connected (V fixed)' },
              { value: 'off', label: th ? 'ถอดแบตเตอรี่ (Q คงที่)' : 'Battery removed (Q fixed)' },
            ]}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'C = Kε₀A/d', value: eng(Cap, 'F'), strong: true, color: C.accent },
            { label: 'Q = CV', value: eng(Q, 'C'), color: mode === 'off' ? C.amber : undefined },
            { label: 'V', value: `${fmt(V, 1)} V`, color: mode === 'on' ? C.amber : undefined },
            { label: 'E = V/d', value: `${sci(E)} V/m` },
            { label: 'U = ½CV²', value: eng(U, 'J'), strong: true, color: C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'ตัวเก็บประจุแผ่นขนานต่อกับแบตเตอรี่' : 'A parallel-plate capacitor and a battery'}>
        {mode === 'on' ? (
          <Wire pts={topWire} />
        ) : (
          <>
            <Wire pts={[topWire[0], topWire[1], [180, 24]]} />
            <line x1={180} y1={24} x2={208} y2={8} stroke={C.ink} strokeWidth={2} />
            <Wire pts={[[214, 24], topWire[2], topWire[3]]} />
            <circle cx={180} cy={24} r={2.5} fill={C.ink} />
            <circle cx={214} cy={24} r={2.5} fill={C.ink} />
          </>
        )}
        <Wire pts={botWire} />
        <Cell x={70} y={140} label={mode === 'on' ? `${Vb} V` : undefined} />
        {flowing && (
          <>
            <Dots pts={topWire} shift={flow * 120 * anim.t} color={C.red} opacity={flowOpacity} />
            <Dots pts={botWire} shift={flow * 120 * anim.t} color={C.red} opacity={flowOpacity} />
          </>
        )}
        {Kd > 1 && (
          <>
            <rect x={cx - pw / 2} y={yt + 3} width={pw} height={yb - yt - 6} fill={C.amber} opacity={clamp(0.06 + 0.035 * Kd, 0, 0.35)} />
            <Label x={cx + pw / 2} y={yb + 18} anchor="end" size={12} color={C.amber}>
              {`K = ${fmt(Kd, 1)}`}
            </Label>
          </>
        )}
        <rect x={cx - pw / 2} y={yt - 3} width={pw} height={6} fill={C.red} />
        <rect x={cx - pw / 2} y={yb - 3} width={pw} height={6} fill={C.accent} />
        {Array.from({ length: n }, (_, i) => {
          const xx = cx - pw / 2 + ((i + 0.5) * pw) / n;
          return (
            <g key={i}>
              <Label x={xx} y={yt + 14} anchor="middle" size={11} weight={700} color={C.red}>
                +
              </Label>
              <Label x={xx} y={yb - 6} anchor="middle" size={11} weight={700} color={C.accent}>
                −
              </Label>
            </g>
          );
        })}
        {Array.from({ length: nArrows }, (_, i) => {
          const xx = cx - pw / 2 + ((i + 0.5) * pw) / nArrows;
          return <Vec key={i} x1={xx} y1={yt + 20} x2={xx} y2={yb - 16} color={C.violet} width={1.3} />;
        })}
        <Label x={cx + pw / 2 + 8} y={yt + 4} size={12} color={C.red}>
          +Q
        </Label>
        <Label x={cx + pw / 2 + 8} y={yb + 4} size={12} color={C.accent}>
          −Q
        </Label>
        <Label x={cx - pw / 2} y={yb + 18} size={12} color={C.dim}>
          {`d = ${fmt(d, 1)} mm`}
        </Label>
        <Label x={548} y={276} anchor="end" size={11} color={C.dim}>
          {mode === 'on' ? (th ? 'ต่อแบตไว้: V คงที่ Q เปลี่ยนตาม C' : 'Connected: V fixed, Q follows C') : th ? 'ถอดแบต: Q คงที่ V = Q/C เปลี่ยน' : 'Isolated: Q fixed, V = Q/C changes'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 26 · Ohm's law with moving charges ─────────────────────────────────

type Flow = 'conv' | 'elec';

function OhmFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [V, setV] = useState(params?.V ?? 24);
  const [R, setR] = useState(params?.R ?? 4);
  const [flowKind, setFlowKind] = useState<Flow>('conv');
  const anim = useAnim({ loop: true, duration: 600 });
  const I = V / R;
  const P = V * I;
  const speed = Math.min(240, 6 * I) * (flowKind === 'conv' ? 1 : -1);
  const phase = usePhase(anim.t, speed);
  const loop: Pt[] = [
    [60, 60],
    [280, 60],
    [280, 220],
    [60, 220],
    [60, 60],
  ];
  // I–V graph
  const gx = 340;
  const gy = 40;
  const gw = 200;
  const gh = 170;
  const Vmax = 48;
  const Imax = 24;
  const Vend = Math.min(Vmax, Imax * R);
  const px = (v: number) => gx + (v / Vmax) * gw;
  const py = (i: number) => gy + gh - (clamp(i, 0, Imax) / Imax) * gh;
  const off = I > Imax;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของโอห์ม (Ohm’s law): I = V/R — ยิ่ง R น้อย กระแสยิ่งมาก', en: 'Ohm’s law: I = V/R — less resistance, more current' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรงดัน V' : 'Voltage V'} value={V} min={0} max={48} step={1} unit="V" onChange={setV} />
          <Slider label={th ? 'ความต้านทาน R' : 'Resistance R'} value={R} min={1} max={50} step={1} unit="Ω" onChange={setR} />
          <Toggle
            label="flow"
            value={flowKind}
            onChange={setFlowKind}
            options={[
              { value: 'conv', label: th ? 'กระแสสมมติ (+ → −)' : 'Conventional (+ → −)' },
              { value: 'elec', label: th ? 'อิเล็กตรอน (− → +)' : 'Electrons (− → +)' },
            ]}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'I = V/R', value: `${fmt(I, 2)} A`, strong: true, color: C.accent },
            { label: 'P = VI', value: `${fmt(P, 1)} W` },
            { label: th ? 'ประจุต่อวินาที' : 'Charge per second', value: `${fmt(I, 2)} C/s` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'วงจรแบตเตอรี่กับตัวต้านทาน และกราฟ I–V' : 'A battery and resistor circuit with its I–V graph'}>
        <Wire pts={loop} />
        <Cell x={60} y={140} label={`${V} V`} />
        <Resistor x={280} y={140} vertical len={70} label={`R = ${R} Ω`} />
        {I > 0 && <Dots pts={loop} shift={phase} color={flowKind === 'conv' ? C.red : C.accent} gap={30} />}
        {I > 0 && (
          <Vec
            x1={flowKind === 'conv' ? 140 : 200}
            y1={42}
            x2={flowKind === 'conv' ? 200 : 140}
            y2={42}
            color={flowKind === 'conv' ? C.red : C.accent}
            width={2}
            label={flowKind === 'conv' ? 'I' : 'e⁻'}
            labelDx={flowKind === 'conv' ? 4 : -18}
            labelDy={4}
          />
        )}
        <Label x={170} y={244} anchor="middle" size={11} color={C.dim}>
          {th ? 'ความเร็วจุด ∝ I (ภาพจำลอง)' : 'Dot speed ∝ I (schematic)'}
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="V (V)" yLabel="I (A)" />
        <line x1={px(0)} y1={py(0)} x2={px(Vend)} y2={py(Vend / R)} stroke={C.accent} strokeWidth={2} />
        <circle cx={px(V)} cy={py(I)} r={5} fill={off ? C.amber : C.red} />
        <Label x={gx + gw} y={gy + gh + 30} anchor="end" size={11} color={C.dim}>
          {th ? `ความชัน = 1/R = ${fmt(1 / R, 3)} A/V` : `slope = 1/R = ${fmt(1 / R, 3)} A/V`}
        </Label>
        <Label x={gx - 4} y={gy + 4} anchor="end" size={10} color={C.dim}>
          {Imax}
        </Label>
        <Label x={gx + gw} y={gy + gh + 14} anchor="middle" size={10} color={C.dim}>
          {Vmax}
        </Label>
        {off && (
          <Label x={gx + gw - 4} y={gy + 14} anchor="end" size={10} color={C.amber}>
            {th ? 'เกินสเกล' : 'off scale'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 26 · Terminal voltage and internal resistance ──────────────────────

function TerminalFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [emf, setEmf] = useState(params?.emf ?? 24);
  const [r, setR] = useState(params?.r ?? 0.5);
  const [R, setRL] = useState(params?.R ?? 5.5);
  const anim = useAnim({ loop: true, duration: 600 });
  const I = emf / (R + r);
  const Vt = emf - I * r;
  const Isc = emf / r;
  const PL = I * I * R;
  const phase = usePhase(anim.t, Math.min(220, 8 * I));

  const loop: Pt[] = [
    [60, 60],
    [240, 60],
    [240, 220],
    [60, 220],
    [60, 60],
  ];
  const gx = 320;
  const gy = 30;
  const gw = 220;
  const gh = 190;
  const ImaxG = 50;
  const VmaxG = 32;
  const px = (i: number) => gx + (clamp(i, 0, ImaxG) / ImaxG) * gw;
  const py = (v: number) => gy + gh - (clamp(v, 0, VmaxG) / VmaxG) * gh;
  const Iend = Math.min(Isc, ImaxG);
  const IloadEnd = Math.min(ImaxG, VmaxG / R);

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แรงดันที่ขั้ว (terminal voltage): V = ℰ − Ir ลดลงเมื่อดึงกระแสมาก', en: 'Terminal voltage V = ℰ − Ir drops as the battery delivers more current' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรงเคลื่อนไฟฟ้า ℰ' : 'EMF ℰ'} value={emf} min={6} max={30} step={1} unit="V" onChange={setEmf} />
          <Slider label={th ? 'ความต้านทานภายใน r' : 'Internal resistance r'} value={r} min={0.1} max={3} step={0.1} unit="Ω" onChange={setR} digits={1} />
          <Slider label={th ? 'ความต้านทานภายนอก R' : 'Load resistance R'} value={R} min={0.5} max={20} step={0.5} unit="Ω" onChange={setRL} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'I = ℰ/(R + r)', value: `${fmt(I, 2)} A`, strong: true, color: C.accent },
            { label: th ? 'แรงดันตกภายใน Ir' : 'Internal drop Ir', value: `${fmt(I * r, 2)} V`, color: C.red },
            { label: 'V = ℰ − Ir', value: `${fmt(Vt, 2)} V`, strong: true, color: C.green },
            { label: th ? 'กระแสลัดวงจร ℰ/r' : 'Short-circuit ℰ/r', value: `${fmt(Isc, 1)} A` },
            { label: 'P = I²R', value: `${fmt(PL, 1)} W` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'แบตเตอรี่ที่มีความต้านทานภายในต่อกับโหลด และกราฟ V–I' : 'A battery with internal resistance driving a load, with its V–I graph'}>
        <Wire pts={loop} />
        <rect x={28} y={84} width={64} height={116} rx={8} fill="none" stroke={C.dim} strokeDasharray="5 4" />
        <Label x={60} y={78} anchor="middle" size={11} color={C.dim}>
          {th ? 'แบตเตอรี่' : 'battery'}
        </Label>
        <Cell x={60} y={112} label="ℰ" labelSide={1} />
        <Resistor x={60} y={166} vertical len={40} label="r" labelSide={1} color={C.red} />
        <Resistor x={240} y={140} vertical len={70} label={`R = ${fmt(R, 1)} Ω`} />
        <Dots pts={loop} shift={phase} color={C.red} gap={30} />
        <line x1={150} y1={60} x2={150} y2={124} stroke={C.green} strokeWidth={1.2} />
        <line x1={150} y1={156} x2={150} y2={220} stroke={C.green} strokeWidth={1.2} />
        <circle cx={150} cy={140} r={16} fill={C.paper} stroke={C.green} strokeWidth={2} />
        <Label x={150} y={145} anchor="middle" size={13} weight={700} color={C.green}>
          V
        </Label>
        <Label x={150} y={244} anchor="middle" size={12} weight={600} color={C.green}>
          {fmt(Vt, 2)} V
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="I (A)" yLabel="V (V)" />
        <line x1={px(0)} y1={py(emf)} x2={px(Iend)} y2={py(emf - Iend * r)} stroke={C.green} strokeWidth={2} />
        <line x1={px(0)} y1={py(0)} x2={px(IloadEnd)} y2={py(IloadEnd * R)} stroke={C.dim} strokeWidth={1.5} strokeDasharray="5 4" />
        <circle cx={px(I)} cy={py(Vt)} r={5} fill={C.red} />
        <Label x={gx + 6} y={py(emf) - 6} size={11} color={C.green}>
          ℰ
        </Label>
        <Label x={gx + gw - 4} y={gy + 14} anchor="end" size={10} color={C.dim}>
          {th ? 'เส้นประ: V = IR ของโหลด' : 'dashed: load V = IR'}
        </Label>
        <Label x={gx - 4} y={gy + 4} anchor="end" size={10} color={C.dim}>
          {VmaxG}
        </Label>
        <Label x={gx + gw} y={gy + gh + 28} anchor="end" size={10} color={C.dim}>
          {th ? `เต็มสเกล ${ImaxG} A` : `full scale ${ImaxG} A`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 27 · Power: a lamp on a lower voltage ──────────────────────────────

function PowerFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [Pr, setPr] = useState(params?.Pr ?? 60);
  const [Vr, setVr] = useState(params?.Vr ?? 120);
  const [V, setV] = useState(params?.V ?? 100);
  const anim = useAnim({ duration: 10 });
  const { reset } = anim;
  useEffect(() => reset(), [Pr, Vr, V, reset]);
  const gid = `pel-glow-${useId().replace(/:/g, '')}`;

  const R = (Vr * Vr) / Pr;
  const I = V / R;
  const P = (V * V) / R;
  const ratio = P / Pr;
  const hours = anim.t;
  const Wh = P * hours;
  const over = ratio > 1.25;

  const bx = 170;
  const by = 110;
  const glowR = 46 + 60 * clamp(ratio, 0, 1.6);

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กำลังไฟฟ้า (electrical power): หลอดที่ใช้แรงดันต่ำกว่าพิกัดสว่างน้อยลงตาม V²', en: 'Electrical power: a lamp below its rated voltage glows less, as V²' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'กำลังพิกัด' : 'Rated power'} value={Pr} min={10} max={200} step={5} unit="W" onChange={setPr} />
          <Slider label={th ? 'แรงดันพิกัด' : 'Rated voltage'} value={Vr} min={12} max={240} step={2} unit="V" onChange={setVr} />
          <Slider label={th ? 'แรงดันที่ใช้จริง V' : 'Actual voltage V'} value={V} min={0} max={250} step={5} unit="V" onChange={setV} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'R = V_rated²/P_rated', value: `${fmt(R, 1)} Ω` },
            { label: 'I = V/R', value: `${fmt(I, 3)} A` },
            { label: 'P = V²/R', value: `${fmt(P, 1)} W`, strong: true, color: over ? C.red : C.green },
            { label: th ? 'เทียบพิกัด' : 'vs rated', value: `${fmt(ratio * 100, 0)} %` },
            { label: th ? 'พลังงานใน 1 ชั่วโมง' : 'Energy in 1 h', value: `${fmt(P / 1000, 4)} kW·h` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'หลอดไฟกับมิเตอร์พลังงาน' : 'A lamp and an energy meter'}>
        <defs>
          <radialGradient id={gid}>
            <stop offset="0%" stopColor={C.amber} stopOpacity={clamp(0.15 + 0.6 * ratio, 0, 0.95)} />
            <stop offset="100%" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
        </defs>
        {P > 0 && <circle cx={bx} cy={by} r={glowR} fill={`url(#${gid})`} />}
        <circle cx={bx} cy={by} r={40} fill={C.paper} fillOpacity={0.6} stroke={C.ink} strokeWidth={1.5} />
        <path
          d={`M ${bx - 14} ${by + 30} L ${bx - 14} ${by} L ${bx - 8} ${by - 10} L ${bx - 2} ${by} L ${bx + 4} ${by - 10} L ${bx + 10} ${by} L ${bx + 14} ${by - 6} L ${bx + 14} ${by + 30}`}
          fill="none"
          stroke={ratio > 0.05 ? C.warm : C.dim}
          strokeWidth={ratio > 0.05 ? 2 + clamp(ratio, 0, 1.5) : 1.5}
        />
        <rect x={bx - 18} y={by + 38} width={36} height={24} rx={3} fill={C.dim} />
        <Wire pts={[[bx - 8, by + 62], [bx - 8, 200], [80, 200], [80, 159]]} />
        <Wire pts={[[80, 141], [80, 40], [260, 40], [260, 222], [bx + 8, 222], [bx + 8, by + 62]]} />
        <Cell x={80} y={150} label={`${V} V`} />
        <Label x={bx} y={242} anchor="middle" size={12} color={C.dim}>
          {th ? `พิกัด ${Pr} W, ${Vr} V` : `Rated ${Pr} W, ${Vr} V`}
        </Label>
        {over && (
          <Label x={bx} y={24} anchor="middle" size={12} weight={600} color={C.red}>
            {th ? 'เกินพิกัด: ไส้หลอดอาจขาด' : 'Over rating: the filament may burn out'}
          </Label>
        )}
        <rect x={330} y={50} width={200} height={140} rx={10} fill={C.paper} stroke={C.grid} />
        <Label x={430} y={74} anchor="middle" size={12} color={C.dim}>
          {th ? 'มิเตอร์พลังงาน (1 วินาที = 1 ชั่วโมง)' : 'Energy meter (1 s = 1 h)'}
        </Label>
        <Label x={430} y={112} anchor="middle" size={22} weight={700} color={C.ink}>
          {fmt(Wh / 1000, 3)} kW·h
        </Label>
        <Label x={430} y={140} anchor="middle" size={12} color={C.dim}>
          {`t = ${fmt(hours, 1)} h`}
        </Label>
        <Label x={430} y={166} anchor="middle" size={12} color={C.dim}>
          {th ? 'พลังงาน = P × t' : 'Energy = P × t'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 28 · Series–parallel network ───────────────────────────────────────

function NetworkFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [emf, setEmf] = useState(params?.emf ?? 12);
  const [r, setR] = useState(params?.r ?? 0.5);
  const [R1, setR1] = useState(params?.R1 ?? 3.5);
  const [R2, setR2] = useState(params?.R2 ?? 6);
  const [R3, setR3] = useState(params?.R3 ?? 12);
  const anim = useAnim({ loop: true, duration: 600 });

  const Rp = (R2 * R3) / (R2 + R3);
  const Rext = R1 + Rp;
  const I = emf / (Rext + r);
  const Vt = emf - I * r;
  const V1 = I * R1;
  const Vp = I * Rp;
  const I2 = Vp / R2;
  const I3 = Vp / R3;
  const sp = (i: number) => Math.min(200, 40 * i);
  const ph0 = usePhase(anim.t, sp(I));
  const ph2 = usePhase(anim.t, sp(I2));
  const ph3 = usePhase(anim.t, sp(I3));

  const main: Pt[] = [
    [380, 220],
    [60, 220],
    [60, 60],
    [380, 60],
  ];
  const b2: Pt[] = [
    [380, 60],
    [380, 220],
  ];
  const b3: Pt[] = [
    [380, 60],
    [480, 60],
    [480, 220],
    [380, 220],
  ];

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วงจรผสม: R₁ อนุกรมกับ (R₂ ขนาน R₃)', en: 'Combination circuit: R₁ in series with (R₂ parallel R₃)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรงเคลื่อนไฟฟ้า ℰ' : 'EMF ℰ'} value={emf} min={6} max={28} step={1} unit="V" onChange={setEmf} />
          <Slider label={th ? 'ความต้านทานภายใน r' : 'Internal resistance r'} value={r} min={0} max={2} step={0.1} unit="Ω" onChange={setR} digits={1} />
          <Slider label="R₁" value={R1} min={1} max={20} step={0.5} unit="Ω" onChange={setR1} digits={1} />
          <Slider label="R₂" value={R2} min={1} max={30} step={1} unit="Ω" onChange={setR2} />
          <Slider label="R₃" value={R3} min={1} max={30} step={1} unit="Ω" onChange={setR3} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'R∥ = R₂R₃/(R₂+R₃)', value: `${fmt(Rp, 2)} Ω` },
            { label: 'R_eq = R₁ + R∥ + r', value: `${fmt(Rext + r, 2)} Ω`, strong: true },
            { label: 'I = ℰ/R_eq', value: `${fmt(I, 2)} A`, strong: true, color: C.red },
            { label: th ? 'แรงดันที่ขั้ว' : 'Terminal V', value: `${fmt(Vt, 2)} V` },
            { label: 'V₁ = IR₁', value: `${fmt(V1, 2)} V` },
            { label: 'V∥ = IR∥', value: `${fmt(Vp, 2)} V` },
            { label: 'I₂ = V∥/R₂', value: `${fmt(I2, 2)} A`, color: C.accent },
            { label: 'I₃ = V∥/R₃', value: `${fmt(I3, 2)} A`, color: C.teal },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'วงจรตัวต้านทานแบบผสม' : 'A series–parallel resistor network'}>
        <Wire pts={main} />
        <Wire pts={b2} />
        <Wire pts={b3} />
        <rect x={28} y={90} width={64} height={110} rx={8} fill="none" stroke={C.dim} strokeDasharray="5 4" />
        <Cell x={60} y={118} label="ℰ" labelSide={1} />
        {r > 0 && <Resistor x={60} y={168} vertical len={36} label="r" labelSide={1} color={C.red} />}
        <Resistor x={220} y={60} len={70} label={`R₁ = ${fmt(R1, 1)} Ω`} />
        <Resistor x={380} y={140} vertical len={64} label={`R₂ = ${R2} Ω`} labelSide={-1} />
        <Resistor x={480} y={140} vertical len={64} label={`R₃ = ${R3} Ω`} labelSide={-1} />
        <circle cx={380} cy={60} r={4} fill={C.ink} />
        <circle cx={380} cy={220} r={4} fill={C.ink} />
        <Dots pts={main} shift={ph0} color={C.red} gap={32} />
        <Dots pts={b2} shift={ph2} color={C.accent} gap={32} />
        <Dots pts={b3} shift={ph3} color={C.teal} gap={32} />
        <Label x={220} y={92} anchor="middle" size={11} color={C.dim}>
          {`V₁ = ${fmt(V1, 2)} V`}
        </Label>
        <Label x={430} y={244} anchor="middle" size={11} color={C.dim}>
          {`V∥ = ${fmt(Vp, 2)} V`}
        </Label>
        <Label x={220} y={244} anchor="middle" size={11} color={C.dim}>
          {th ? `โหนด: I = I₂ + I₃ = ${fmt(I2 + I3, 2)} A` : `Node: I = I₂ + I₃ = ${fmt(I2 + I3, 2)} A`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 29 · Kirchhoff two-loop circuit ────────────────────────────────────

function KirchhoffFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [E1, setE1] = useState(params?.E1 ?? 12);
  const [E2, setE2] = useState(params?.E2 ?? 6);
  const [R1, setR1] = useState(params?.R1 ?? 2);
  const [R2, setR2] = useState(params?.R2 ?? 2);
  const [R3, setR3] = useState(params?.R3 ?? 4);
  const anim = useAnim({ loop: true, duration: 600 });

  // Node voltage of the top rail (bottom rail = 0 V); both cells have + towards the top.
  const V = (E1 / R1 + E2 / R2) / (1 / R1 + 1 / R2 + 1 / R3);
  const I1 = (E1 - V) / R1; // upward in branch 1
  const I2 = (E2 - V) / R2; // upward in branch 2
  const I3 = V / R3; // downward in branch 3
  const node = I1 + I2 - I3;
  const loop1 = E1 - I1 * R1 - I3 * R3;
  const loop2 = E2 - I2 * R2 - I3 * R3;
  const sp = (i: number) => Math.sign(i) * Math.min(200, 40 * Math.abs(i));
  const ph1 = usePhase(anim.t, sp(I1));
  const ph2 = usePhase(anim.t, sp(I2));
  const ph3 = usePhase(anim.t, sp(I3));
  const zero = (x: number) => (Math.abs(x) < 5e-9 ? 0 : x);

  const p1: Pt[] = [
    [280, 220],
    [100, 220],
    [100, 60],
    [280, 60],
  ];
  // Layout as in the lesson: ℰ₁ + R₁ left, R₃ in the middle, ℰ₂ + R₂ on the right.
  const p2: Pt[] = [
    [280, 220],
    [460, 220],
    [460, 60],
    [280, 60],
  ];
  const p3: Pt[] = [
    [280, 60],
    [280, 220],
  ];
  /** Arrow beside a branch at x = ax; positive i means up (branches 1, 2) or down (branch 3). */
  const arrow = (ax: number, i: number, up: boolean, color: string, name: string) => {
    if (Math.abs(i) < 1e-9) return null;
    const goesUp = up ? i > 0 : i < 0;
    return (
      <g>
        <Vec x1={ax} y1={goesUp ? 156 : 124} x2={ax} y2={goesUp ? 124 : 156} color={color} width={2} />
        <Label x={ax} y={116} anchor="middle" size={12} weight={600} color={color}>
          {name}
        </Label>
        <Label x={ax} y={172} anchor="middle" size={11} color={color}>
          {fmt(Math.abs(i), 2)} A
        </Label>
      </g>
    );
  };

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของเคอร์ชอฟฟ์ (Kirchhoff’s rules): ผลรวมกระแสที่โหนดและผลรวมแรงดันในลูปเป็นศูนย์', en: 'Kirchhoff’s rules: currents balance at a node, voltages sum to zero round a loop' }}
      anim={anim}
      controls={
        <>
          <Slider label="ℰ₁" value={E1} min={0} max={24} step={1} unit="V" onChange={setE1} />
          <Slider label="ℰ₂" value={E2} min={0} max={24} step={1} unit="V" onChange={setE2} />
          <Slider label="R₁" value={R1} min={1} max={20} step={1} unit="Ω" onChange={setR1} />
          <Slider label="R₂" value={R2} min={1} max={20} step={1} unit="Ω" onChange={setR2} />
          <Slider label="R₃" value={R3} min={1} max={20} step={1} unit="Ω" onChange={setR3} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ศักย์โหนดบน V' : 'Top node V', value: `${fmt(V, 2)} V` },
            { label: th ? 'I₁ (ขึ้นบวก)' : 'I₁ (up +)', value: `${fmt(I1, 2)} A`, color: C.red },
            { label: th ? 'I₂ (ขึ้นบวก)' : 'I₂ (up +)', value: `${fmt(I2, 2)} A`, color: C.accent },
            { label: th ? 'I₃ (ลงบวก)' : 'I₃ (down +)', value: `${fmt(I3, 2)} A`, color: C.teal },
            { label: th ? 'โหนด: I₁ + I₂ − I₃' : 'Node: I₁ + I₂ − I₃', value: fmt(zero(node), 3), strong: true, color: C.green },
            { label: 'ℰ₁ − I₁R₁ − I₃R₃', value: fmt(zero(loop1), 3), strong: true, color: C.green },
            { label: 'ℰ₂ − I₂R₂ − I₃R₃', value: fmt(zero(loop2), 3), strong: true, color: C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'วงจรสองลูปที่มีแบตเตอรี่สองก้อน' : 'A two-loop circuit with two batteries'}>
        <Wire pts={p1} />
        <Wire pts={p2} />
        <Wire pts={p3} />
        <Cell x={100} y={175} label={`ℰ₁ = ${E1} V`} />
        <Resistor x={100} y={105} vertical len={50} label={`R₁ = ${R1} Ω`} labelSide={-1} />
        <Cell x={460} y={175} label={`ℰ₂ = ${E2} V`} />
        <Resistor x={460} y={105} vertical len={50} label={`R₂ = ${R2} Ω`} labelSide={-1} />
        <Resistor x={280} y={140} vertical len={64} label={`R₃ = ${R3} Ω`} labelSide={-1} />
        <circle cx={280} cy={60} r={4} fill={C.ink} />
        <circle cx={280} cy={220} r={4} fill={C.ink} />
        <Label x={280} y={48} anchor="middle" size={11} color={C.dim}>
          {th ? `โหนดบน ${fmt(V, 2)} V` : `top node ${fmt(V, 2)} V`}
        </Label>
        <Label x={280} y={244} anchor="middle" size={11} color={C.dim}>
          {th ? 'โหนดล่าง 0 V' : 'bottom node 0 V'}
        </Label>
        <Dots pts={p1} shift={ph1} color={C.red} gap={32} />
        <Dots pts={p2} shift={ph2} color={C.accent} gap={32} />
        <Dots pts={p3} shift={ph3} color={C.teal} gap={32} />
        {arrow(140, I1, true, C.red, 'I₁')}
        {arrow(512, I2, true, C.accent, 'I₂')}
        {arrow(320, I3, false, C.teal, 'I₃')}
      </Stage>
    </FigureFrame>
  );
}

export const phyElecFigures: Record<string, ComponentType<FigureProps>> = {
  'pel-coulomb': CoulombFigure,
  'pel-accel': AccelFigure,
  'pel-capacitor': CapacitorFigure,
  'pel-ohm': OhmFigure,
  'pel-terminal': TerminalFigure,
  'pel-power': PowerFigure,
  'pel-network': NetworkFigure,
  'pel-kirchhoff': KirchhoffFigure,
};
