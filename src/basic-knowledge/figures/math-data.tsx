import { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, fmt, useAnim } from './kit';

// Figures for Tang Data, probability & statistics (College Panda ch. 23–26); ids start with mda-
// Every figure: sliders change the inputs, the readout shows the rule with the
// live numbers, and the animation replays when an input changes.

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p, 0, 1), 3);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Replays the animation whenever one of the inputs changes. */
function useReplay(reset: () => void, deps: unknown[]) {
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** The value a number had on the previous render (for sliding from old to new). */
function usePrevious<T>(value: T): T {
  const cur = useRef(value);
  const prev = useRef(value);
  if (cur.current !== value) {
    prev.current = cur.current;
    cur.current = value;
  }
  return prev.current;
}

const pct = (v: number, digits = 1) => `${fmt(v * 100, digits)}%`;

// ── 1. Reading a bar or line graph, then doing the arithmetic ──────────────

const MONTHS = {
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
};
const PAX = [24, 18, 30, 36, 27, 45];

function ChartFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [kind, setKind] = useState<'bar' | 'line'>('bar');
  const [a, setA] = useState(params?.a ?? 2);
  const [b, setB] = useState(params?.b ?? 5);
  const anim = useAnim({ duration: 2.4 });
  useReplay(anim.reset, [kind, a, b]);
  const grow = ease(anim.t / 1.2);
  const mark = clamp((anim.t - 1.1) / 0.8, 0, 1);
  const X0 = 64, Y0 = 34, W = 450, H = 190, MAX = 50;
  const slot = W / PAX.length;
  const cx = (i: number) => X0 + slot * (i + 0.5);
  const py = (v: number) => Y0 + H - (v / MAX) * H;
  const va = PAX[a]!;
  const vb = PAX[b]!;
  const names = th ? MONTHS.th : MONTHS.en;
  const linePts = PAX.map((v, i) => `${i ? 'L' : 'M'} ${cx(i).toFixed(1)} ${py(v * grow).toFixed(1)}`).join(' ');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อ่านค่าจากกราฟให้ถูกก่อน แล้วค่อยคิดเลข', en: 'Read the values off the graph first, then do the arithmetic' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชนิดกราฟ' : 'Graph type'}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'bar', label: th ? 'กราฟแท่ง' : 'Bar graph' },
              { value: 'line', label: th ? 'กราฟเส้น' : 'Line graph' },
            ]}
          />
          <div />
          <Slider label={th ? `เดือน A: ${names[a]}` : `Month A: ${names[a]}`} value={a} min={0} max={5} onChange={setA} />
          <Slider label={th ? `เดือน B: ${names[b]}` : `Month B: ${names[b]}`} value={b} min={0} max={5} onChange={setB} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'A', value: th ? `${va} พันคน = ${fmt(va * 1000, 0)}` : `${va} thousand = ${fmt(va * 1000, 0)}`, color: C.accent },
            { label: 'B', value: th ? `${vb} พันคน = ${fmt(vb * 1000, 0)}` : `${vb} thousand = ${fmt(vb * 1000, 0)}`, color: C.warm },
            { label: 'B − A', value: `${vb - va} ${th ? 'พันคน' : 'thousand'}` },
            { label: th ? 'A เป็นกี่ % ของ B = A/B' : 'A is what % of B = A/B', value: `${va}/${vb} = ${pct(va / vb)}`, strong: true },
            { label: th ? '% เปลี่ยน A→B = (B−A)/A' : '% change A→B = (B−A)/A', value: `${vb - va}/${va} = ${vb >= va ? '+' : ''}${pct((vb - va) / va)}`, strong: true, color: vb >= va ? C.green : C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'จำนวนผู้โดยสารรายเดือน' : 'Monthly passengers'}>
        <Axes x={X0} y={Y0} w={W} h={H} />
        {[0, 10, 20, 30, 40, 50].map((v) => (
          <g key={v}>
            <line x1={X0} y1={py(v)} x2={X0 + W} y2={py(v)} stroke={C.grid} />
            <Label x={X0 - 8} y={py(v) + 4} anchor="end" size={11} color={C.dim}>
              {v}
            </Label>
          </g>
        ))}
        <Label x={X0} y={Y0 - 12} size={11} color={C.dim}>
          {th ? 'ผู้โดยสาร (พันคน)' : 'Passengers (thousands)'}
        </Label>
        {kind === 'bar'
          ? PAX.map((v, i) => {
              const h = (v / MAX) * H * grow;
              const fill = i === a ? C.accent : i === b ? C.warm : C.faint;
              return <rect key={i} x={cx(i) - 24} y={Y0 + H - h} width={48} height={h} rx={4} fill={fill} />;
            })
          : (
            <g>
              <path d={linePts} fill="none" stroke={C.dim} strokeWidth={2.5} />
              {PAX.map((v, i) => (
                <circle key={i} cx={cx(i)} cy={py(v * grow)} r={i === a || i === b ? 6 : 4} fill={i === a ? C.accent : i === b ? C.warm : C.dim} />
              ))}
            </g>
          )}
        {/* dashed reading lines from the chosen points to the axis */}
        {[a, b].map((i, k) => (
          <g key={k} opacity={mark}>
            <line x1={X0} y1={py(PAX[i]!)} x2={cx(i)} y2={py(PAX[i]!)} stroke={k ? C.warm : C.accent} strokeDasharray="5 4" strokeWidth={1.5} />
            <Label x={cx(i)} y={py(PAX[i]!) - 8} anchor="middle" size={12} weight={700} color={k ? C.warm : C.accent}>
              {PAX[i]}
            </Label>
          </g>
        ))}
        {PAX.map((_, i) => (
          <Label key={i} x={cx(i)} y={Y0 + H + 17} anchor="middle" size={11} color={i === a ? C.accent : i === b ? C.warm : C.dim} weight={i === a || i === b ? 700 : 500}>
            {names[i]}
          </Label>
        ))}
      </Stage>
    </FigureFrame>
  );
}

// ── 2. A rate graph: the total is the area under it ────────────────────────

// Climb, cruise and descent legs (hours); the rate is fuel flow in hundreds of kg per hour.
const DUR = [1, 4, 2];

function RateAreaFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [r1, setR1] = useState(params?.r1 ?? 8);
  const [r2, setR2] = useState(params?.r2 ?? 5);
  const [r3, setR3] = useState(params?.r3 ?? 3);
  const anim = useAnim({ duration: 4 });
  useReplay(anim.reset, [r1, r2, r3]);
  const rates = [r1, r2, r3];
  const T = DUR.reduce((s, d) => s + d, 0);
  const tNow = T * clamp(anim.t / 3.5, 0, 1);
  const X0 = 60, Y0 = 30, W = 330, H = 200, RMAX = 10;
  const px = (t: number) => X0 + (t / T) * W;
  const py = (r: number) => Y0 + H - (r / RMAX) * H;
  const starts = [0, DUR[0]!, DUR[0]! + DUR[1]!];
  let running = 0;
  for (let i = 0; i < 3; i++) running += rates[i]! * clamp(tNow - starts[i]!, 0, DUR[i]!);
  const total = rates.reduce((s, r, i) => s + r * DUR[i]!, 0);
  const avgWrong = (rates.reduce((s, r) => s + r, 0) / 3) * T;
  const colors = [C.accent, C.teal, C.warm];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟ "อัตรา" ต่อเวลา: ผลรวมทั้งหมด = พื้นที่ใต้กราฟ', en: 'A graph of a rate against time: the total is the area under it' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ชั่วโมง 0–1 ไต่ระดับ (×100 kg/h)' : 'Hour 0–1, climb (×100 kg/h)'} value={r1} min={1} max={10} onChange={setR1} />
          <Slider label={th ? 'ชั่วโมง 1–5 บินระดับ (×100 kg/h)' : 'Hours 1–5, cruise (×100 kg/h)'} value={r2} min={1} max={10} onChange={setR2} />
          <Slider label={th ? 'ชั่วโมง 5–7 ร่อนลง (×100 kg/h)' : 'Hours 5–7, descent (×100 kg/h)'} value={r3} min={1} max={10} onChange={setR3} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ทั้งหมด = Σ อัตรา × เวลา' : 'total = Σ rate × time', value: `${r1}·1 + ${r2}·4 + ${r3}·2 = ${total} (×100 kg)` },
            { label: '=', value: `${fmt(total * 100, 0)} kg`, strong: true, color: C.accent },
            { label: th ? 'ถึงตอนนี้' : 'so far', value: `${fmt(running * 100, 0)} kg (t = ${fmt(tNow, 1)} h)` },
            { label: th ? 'เฉลี่ยอัตราแล้ว × 7 h (ผิด)' : 'mean rate × 7 h (wrong)', value: `${fmt(avgWrong * 100, 0)} kg`, color: C.dim },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'กราฟขั้นบันไดของอัตราการใช้น้ำมัน' : 'Step graph of fuel flow'}>
        <Axes x={X0} y={Y0} w={W} h={H} />
        {[0, 2, 4, 6, 8, 10].map((r) => (
          <Label key={r} x={X0 - 8} y={py(r) + 4} anchor="end" size={11} color={C.dim}>
            {r}
          </Label>
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((t) => (
          <Label key={t} x={px(t)} y={Y0 + H + 16} anchor="middle" size={11} color={C.dim}>
            {t}
          </Label>
        ))}
        <Label x={X0} y={Y0 - 10} size={11} color={C.dim}>
          {th ? 'อัตราการใช้น้ำมัน (×100 kg/h)' : 'Fuel flow (×100 kg/h)'}
        </Label>
        <Label x={X0 + W} y={Y0 + H + 32} anchor="end" size={11} color={C.dim}>
          {th ? 'เวลา (ชั่วโมง)' : 'Time (hours)'}
        </Label>
        {rates.map((r, i) => {
          const done = clamp(tNow - starts[i]!, 0, DUR[i]!);
          return (
            <g key={i}>
              <rect x={px(starts[i]!)} y={py(r)} width={px(done) - px(0)} height={(r / RMAX) * H} fill={colors[i]} opacity={0.28} />
              <line x1={px(starts[i]!)} y1={py(r)} x2={px(starts[i]! + DUR[i]!)} y2={py(r)} stroke={colors[i]} strokeWidth={3.5} />
              <Label x={px(starts[i]! + DUR[i]! / 2)} y={Math.min(py(r) + 22, Y0 + H - 6)} anchor="middle" size={12} weight={700} color={colors[i]}>
                {`${r}×${DUR[i]} = ${r * DUR[i]!}`}
              </Label>
            </g>
          );
        })}
        <line x1={px(tNow)} y1={Y0} x2={px(tNow)} y2={Y0 + H} stroke={C.ink} strokeDasharray="3 3" />
        <g transform="translate(410 60)">
          <Label x={0} y={0} size={12} weight={700}>{th ? 'อ่านแกนก่อน:' : 'Read the axes:'}</Label>
          <Label x={0} y={22} size={12} color={C.dim}>{th ? 'แกนตั้ง = อัตรา' : 'y = {a} rate'}</Label>
          <Label x={0} y={42} size={12} color={C.dim}>{th ? '(kg ต่อชั่วโมง)' : '(kg per hour)'}</Label>
          <Label x={0} y={70} size={12} color={C.dim}>{th ? 'ผลรวม = พื้นที่' : 'total = area'}</Label>
          <Label x={0} y={98} size={20} weight={700} color={C.accent}>{`${fmt(running * 100, 0)} kg`}</Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ── 3. Two-way table: the question decides the denominator ─────────────────

type TableQ = 'and' | 'givenCol' | 'givenRow' | 'or';

function TwoWayFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 42); // morning, on time
  const [b, setB] = useState(params?.b ?? 30); // evening, on time
  const [c, setC] = useState(params?.c ?? 8); // morning, delayed
  const [d, setD] = useState(params?.d ?? 20); // evening, delayed
  const [q, setQ] = useState<TableQ>('givenCol');
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [a, b, c, d, q]);
  const glow = ease(anim.t / 1.2);
  const cells = [
    [a, b],
    [c, d],
  ];
  const rowT = [a + b, c + d];
  const colT = [a + c, b + d];
  const N = a + b + c + d;
  // target: Morning (col 0) and Delayed (row 1)
  const inDen = (r: number, k: number) => (q === 'givenCol' ? k === 0 : q === 'givenRow' ? r === 1 : true);
  const inTarget = (r: number, k: number) => (q === 'or' ? r === 1 || k === 0 : r === 1 && k === 0);
  let num = 0;
  let den = N;
  let numText = '';
  let denText = '';
  let name = '';
  if (q === 'and') {
    num = c;
    numText = `${c}`;
    denText = `${N}`;
    name = th ? 'P(เช้า และ ล่าช้า)' : 'P(morning and delayed)';
  } else if (q === 'givenCol') {
    num = c;
    den = colT[0]!;
    numText = `${c}`;
    denText = `${colT[0]}`;
    name = th ? 'P(ล่าช้า | เช้า)' : 'P(delayed | morning)';
  } else if (q === 'givenRow') {
    num = c;
    den = rowT[1]!;
    numText = `${c}`;
    denText = `${rowT[1]}`;
    name = th ? 'P(เช้า | ล่าช้า)' : 'P(morning | delayed)';
  } else {
    num = colT[0]! + rowT[1]! - c;
    numText = `${colT[0]} + ${rowT[1]} − ${c}`;
    denText = `${N}`;
    name = th ? 'P(เช้า หรือ ล่าช้า)' : 'P(morning or delayed)';
  }
  const X0 = 150, Y0 = 50, CW = 110, RH = 46;
  const colNames = th ? ['เช้า', 'เย็น', 'รวม'] : ['Morning', 'Evening', 'Total'];
  const rowNames = th ? ['ตรงเวลา', 'ล่าช้า', 'รวม'] : ['On time', 'Delayed', 'Total'];
  const cellBox = (r: number, k: number, value: number, isTotal = false) => {
    const x = X0 + k * CW;
    const y = Y0 + r * RH;
    const den0 = !isTotal && inDen(r, k);
    const tgt = !isTotal && inTarget(r, k);
    return (
      <g key={`${r}-${k}`}>
        <rect x={x} y={y} width={CW} height={RH} fill={isTotal ? C.sky : C.paper} stroke={C.faint} />
        {den0 && <rect x={x + 2} y={y + 2} width={CW - 4} height={RH - 4} fill={C.accent} opacity={0.14 * glow} />}
        {tgt && <rect x={x + 6} y={y + 6} width={CW - 12} height={RH - 12} rx={6} fill="none" stroke={C.warm} strokeWidth={3} opacity={glow} />}
        <Label x={x + CW / 2} y={y + RH / 2 + 5} anchor="middle" size={15} weight={tgt ? 700 : 500} color={tgt ? C.warm : isTotal ? C.dim : C.ink}>
          {value}
        </Label>
      </g>
    );
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตารางสองทาง: คำถามเป็นตัวบอกว่า "ตัวส่วน" คือกลุ่มไหน', en: 'Two-way table: the question tells you which group is the denominator' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'คำถาม' : 'Question'}
            value={q}
            onChange={setQ}
            options={[
              { value: 'and', label: th ? 'และ' : 'and' },
              { value: 'givenCol', label: th ? 'ล่าช้า | เช้า' : 'delayed | morning' },
              { value: 'givenRow', label: th ? 'เช้า | ล่าช้า' : 'morning | delayed' },
              { value: 'or', label: th ? 'หรือ' : 'or' },
            ]}
          />
          <div />
          <Slider label={th ? 'เช้า · ตรงเวลา' : 'Morning · on time'} value={a} min={0} max={60} onChange={setA} />
          <Slider label={th ? 'เย็น · ตรงเวลา' : 'Evening · on time'} value={b} min={0} max={60} onChange={setB} />
          <Slider label={th ? 'เช้า · ล่าช้า' : 'Morning · delayed'} value={c} min={1} max={60} onChange={setC} />
          <Slider label={th ? 'เย็น · ล่าช้า' : 'Evening · delayed'} value={d} min={0} max={60} onChange={setD} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'คำถาม' : 'asked', value: name },
            { label: th ? 'กลุ่มเป้าหมาย' : 'target', value: numText, color: C.warm },
            { label: th ? 'กลุ่มที่พิจารณา' : 'group considered', value: denText, color: C.accent },
            { label: 'P', value: `${num}/${den} = ${fmt(num / den, 3)}`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'ตารางเที่ยวบินตรงเวลาและล่าช้า' : 'Table of on-time and delayed flights'}>
        {colNames.map((n, k) => (
          <Label key={n} x={X0 + k * CW + CW / 2} y={Y0 - 12} anchor="middle" size={13} weight={700} color={k === 0 ? C.ink : C.dim}>
            {n}
          </Label>
        ))}
        {rowNames.map((n, r) => (
          <Label key={n} x={X0 - 12} y={Y0 + r * RH + RH / 2 + 5} anchor="end" size={13} weight={700} color={r === 1 ? C.ink : C.dim}>
            {n}
          </Label>
        ))}
        {cells.map((row, r) => row.map((v, k) => cellBox(r, k, v)))}
        {rowT.map((v, r) => cellBox(r, 2, v, true))}
        {colT.map((v, k) => cellBox(2, k, v, true))}
        {cellBox(2, 2, N, true)}
        <g transform={`translate(${X0} ${Y0 + 3 * RH + 26})`}>
          <rect x={0} y={-12} width={14} height={14} fill={C.accent} opacity={0.25} />
          <Label x={20} y={0} size={12} color={C.dim}>{th ? 'กลุ่มที่พิจารณา (ตัวส่วน)' : 'group under consideration (denominator)'}</Label>
          <rect x={0} y={10} width={14} height={14} rx={3} fill="none" stroke={C.warm} strokeWidth={2.5} />
          <Label x={20} y={22} size={12} color={C.dim}>{th ? 'กลุ่มเป้าหมาย (ตัวเศษ)' : 'target group (numerator)'}</Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ── 4. Probability tree: two draws, with or without replacement ────────────

type TreeEvent = 'both' | 'mixed' | 'atLeast';

function TreeFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [r, setR] = useState(params?.r ?? 3);
  const [bl, setBl] = useState(params?.b ?? 2);
  const [replace, setReplace] = useState<'with' | 'without'>('without');
  const [ev, setEv] = useState<TreeEvent>('both');
  const anim = useAnim({ duration: 2.6 });
  useReplay(anim.reset, [r, bl, replace, ev]);
  const n = r + bl;
  const p1 = { R: r / n, B: bl / n };
  const second = (first: 'R' | 'B') => {
    if (replace === 'with') return { R: r / n, B: bl / n, txt: { R: `${r}/${n}`, B: `${bl}/${n}` } };
    const rr = first === 'R' ? r - 1 : r;
    const bb = first === 'B' ? bl - 1 : bl;
    return { R: rr / (n - 1), B: bb / (n - 1), txt: { R: `${rr}/${n - 1}`, B: `${bb}/${n - 1}` } };
  };
  const paths = (['R', 'B'] as const).flatMap((f) =>
    (['R', 'B'] as const).map((s) => {
      const sec = second(f);
      return { key: f + s, f, s, p: p1[f] * sec[s], t1: f === 'R' ? `${r}/${n}` : `${bl}/${n}`, t2: sec.txt[s] };
    }),
  );
  const picked = (k: string) => (ev === 'both' ? k === 'RR' : ev === 'mixed' ? k === 'RB' || k === 'BR' : k !== 'BB');
  const P = paths.filter((p) => picked(p.key)).reduce((s, p) => s + p.p, 0);
  const pBB = paths.find((p) => p.key === 'BB')!.p;
  const s1 = clamp(anim.t / 0.8, 0, 1);
  const s2 = clamp((anim.t - 0.8) / 0.8, 0, 1);
  const s3 = clamp((anim.t - 1.6) / 0.6, 0, 1);
  const root = { x: 50, y: 135 };
  const lvl1 = { R: { x: 200, y: 70 }, B: { x: 200, y: 200 } };
  const leafY: Record<string, number> = { RR: 35, RB: 100, BR: 170, BB: 235 };
  const leafX = 350;
  const seg = (x1: number, y1: number, x2: number, y2: number, p: number, color: string, w: number) => (
    <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={color} strokeWidth={w} strokeLinecap="round" />
  );
  const color = (s: 'R' | 'B') => (s === 'R' ? C.red : C.accent);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แผนภาพต้นไม้: คูณตามกิ่ง แล้วบวกกิ่งที่ตรงเงื่อนไข', en: 'Tree diagram: multiply along a path, add the paths you want' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ป้ายสีแดง' : 'Red tags'} value={r} min={1} max={6} onChange={setR} />
          <Slider label={th ? 'ป้ายสีน้ำเงิน' : 'Blue tags'} value={bl} min={1} max={6} onChange={setBl} />
          <Toggle
            label={th ? 'การหยิบ' : 'Drawing'}
            value={replace}
            onChange={setReplace}
            options={[
              { value: 'without', label: th ? 'ไม่ใส่คืน' : 'without replacement' },
              { value: 'with', label: th ? 'ใส่คืน' : 'with replacement' },
            ]}
          />
          <Toggle
            label={th ? 'เหตุการณ์' : 'Event'}
            value={ev}
            onChange={setEv}
            options={[
              { value: 'both', label: th ? 'แดงทั้งคู่' : 'both red' },
              { value: 'mixed', label: th ? 'สีละใบ' : 'one of each' },
              { value: 'atLeast', label: th ? 'แดงอย่างน้อย 1' : 'at least one red' },
            ]}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            ...paths.map((p) => ({ label: p.key, value: `${p.t1} × ${p.t2} = ${fmt(p.p, 3)}`, color: picked(p.key) ? C.warm : undefined })),
            { label: 'P', value: fmt(P, 3), strong: true, color: C.warm },
            ...(ev === 'atLeast' ? [{ label: th ? '1 − P(BB)' : '1 − P(BB)', value: `1 − ${fmt(pBB, 3)} = ${fmt(1 - pBB, 3)}` }] : []),
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'แผนภาพต้นไม้การหยิบสองครั้ง' : 'Tree diagram for two draws'}>
        <circle cx={root.x} cy={root.y} r={7} fill={C.ink} />
        <Label x={root.x} y={root.y + 24} anchor="middle" size={11} color={C.dim}>{th ? `${r} แดง ${bl} น้ำเงิน` : `${r} red, ${bl} blue`}</Label>
        {(['R', 'B'] as const).map((f) => (
          <g key={f}>
            {seg(root.x, root.y, lvl1[f].x, lvl1[f].y, s1, color(f), 3)}
            <Label x={(root.x + lvl1[f].x) / 2 - 6} y={(root.y + lvl1[f].y) / 2 + (f === 'R' ? -8 : 18)} anchor="middle" size={12} weight={700} color={color(f)}>
              {f === 'R' ? `${r}/${n}` : `${bl}/${n}`}
            </Label>
            <circle cx={lvl1[f].x} cy={lvl1[f].y} r={9 * s1} fill={color(f)} />
            {(['R', 'B'] as const).map((s) => {
              const key = f + s;
              const ly = leafY[key]!;
              const sec = second(f);
              const on = picked(key);
              return (
                <g key={key}>
                  {seg(lvl1[f].x, lvl1[f].y, leafX, ly, s2, color(s), on ? 3.5 : 2)}
                  <Label x={(lvl1[f].x + leafX) / 2} y={(lvl1[f].y + ly) / 2 - 5} anchor="middle" size={11} weight={600} color={color(s)}>
                    {sec.txt[s]}
                  </Label>
                  <circle cx={leafX} cy={ly} r={8 * s2} fill={color(s)} />
                  <g opacity={s3}>
                    <rect x={leafX + 16} y={ly - 13} width={170} height={24} rx={6} fill={on ? C.warm : C.paper} opacity={on ? 0.15 : 1} stroke={on ? C.warm : C.grid} />
                    <Label x={leafX + 24} y={ly + 4} size={12} weight={on ? 700 : 500} color={on ? C.warm : C.ink}>
                      {`${key}: ${fmt(paths.find((p) => p.key === key)!.p, 3)}`}
                    </Label>
                  </g>
                </g>
              );
            })}
          </g>
        ))}
      </Stage>
    </FigureFrame>
  );
}

// ── 5. Dot plot: move one value and watch mean, median, mode, range, SD ────

const BASE = [2, 3, 3, 4, 4, 4, 5, 6];

function DotPlotFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [x, setX] = useState(params?.x ?? 14);
  const [band, setBand] = useState<'off' | 'on'>('off');
  const prevX = usePrevious(x);
  const anim = useAnim({ duration: 1.6 });
  useReplay(anim.reset, [x]);
  const xShown = lerp(prevX, x, ease(anim.t / 1.2));
  const data = [...BASE, x].sort((p, q) => p - q);
  const n = data.length;
  const mean = data.reduce((s, v) => s + v, 0) / n;
  const median = data[(n - 1) / 2]!;
  const counts = new Map<number, number>();
  for (const v of data) counts.set(v, (counts.get(v) ?? 0) + 1);
  const top = Math.max(...counts.values());
  const modes = [...counts.entries()].filter(([, k]) => k === top).map(([v]) => v);
  const range = data[n - 1]! - data[0]!;
  const sd = Math.sqrt(data.reduce((s, v) => s + (v - mean) ** 2, 0) / n);
  const X0 = 40, W = 480, AX = 200;
  const px = (v: number) => X0 + (v / 15) * W;
  // stack the fixed dots; the moving dot sits on top of whatever is at its value
  const stack = new Map<number, number>();
  const dots = BASE.map((v) => {
    const k = stack.get(v) ?? 0;
    stack.set(v, k + 1);
    return { v, k };
  });
  const movK = stack.get(x) ?? 0;
  const R = 9;
  const dy = 2 * R + 3;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'จุดที่ห่างออกไปดึงค่าเฉลี่ยและ SD แต่แทบไม่ขยับมัธยฐาน', en: 'An outlier drags the mean and the SD but barely moves the median' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ค่าของจุดสีส้ม' : 'Value of the orange dot'} value={x} min={0} max={15} onChange={setX} />
          <Toggle
            label={th ? 'แถบ SD' : 'SD band'}
            value={band}
            onChange={setBand}
            options={[
              { value: 'off', label: th ? 'ซ่อน mean ± SD' : 'hide mean ± SD' },
              { value: 'on', label: th ? 'แสดง mean ± SD' : 'show mean ± SD' },
            ]}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ข้อมูล (เรียงแล้ว)' : 'data (sorted)', value: data.join(', ') },
            { label: th ? 'ค่าเฉลี่ย = Σx/n' : 'mean = Σx/n', value: `${data.reduce((s, v) => s + v, 0)}/${n} = ${fmt(mean, 2)}`, color: C.accent, strong: true },
            { label: th ? 'มัธยฐาน (ตัวที่ 5)' : 'median (5th value)', value: fmt(median, 0), color: C.green, strong: true },
            { label: th ? 'ฐานนิยม' : 'mode', value: modes.join(', '), color: C.amber },
            { label: th ? 'พิสัย = max − min' : 'range = maximum − minimum', value: `${data[n - 1]} − ${data[0]} = ${range}` },
            { label: th ? 'SD σ (หารด้วย n)' : 'SD σ (divide by n)', value: fmt(sd, 2), color: C.violet },
          ]}
        />
      }
    >
      <Stage w={560} h={285} label={th ? 'แผนภาพจุด' : 'Dot plot'}>
        {band === 'on' && <rect x={px(Math.max(0, mean - sd))} y={60} width={px(Math.min(15, mean + sd)) - px(Math.max(0, mean - sd))} height={AX - 60} fill={C.violet} opacity={0.1} />}
        <line x1={X0} y1={AX} x2={X0 + W} y2={AX} stroke={C.dim} strokeWidth={1.5} />
        {Array.from({ length: 16 }, (_, v) => (
          <g key={v}>
            <line x1={px(v)} y1={AX} x2={px(v)} y2={AX + 5} stroke={C.dim} />
            <Label x={px(v)} y={AX + 17} anchor="middle" size={11} color={C.dim}>
              {v}
            </Label>
          </g>
        ))}
        {dots.map((d, i) => (
          <circle key={i} cx={px(d.v)} cy={AX - R - 2 - d.k * dy} r={R} fill={C.dim} opacity={0.75} />
        ))}
        <circle cx={px(xShown)} cy={AX - R - 2 - movK * dy} r={R} fill={C.warm} />
        {/* range bar */}
        <line x1={px(data[0]!)} y1={AX + 50} x2={px(data[n - 1]!)} y2={AX + 50} stroke={C.ink} strokeWidth={2} />
        <line x1={px(data[0]!)} y1={AX + 44} x2={px(data[0]!)} y2={AX + 56} stroke={C.ink} strokeWidth={2} />
        <line x1={px(data[n - 1]!)} y1={AX + 44} x2={px(data[n - 1]!)} y2={AX + 56} stroke={C.ink} strokeWidth={2} />
        <Label x={(px(data[0]!) + px(data[n - 1]!)) / 2} y={AX + 72} anchor="middle" size={11} color={C.ink}>
          {th ? `พิสัย ${range}` : `range ${range}`}
        </Label>
        {/* median line and mean balance point */}
        <line x1={px(median)} y1={50} x2={px(median)} y2={AX} stroke={C.green} strokeWidth={2.5} strokeDasharray="6 4" />
        <Label x={px(median)} y={44} anchor="middle" size={12} weight={700} color={C.green}>
          {th ? 'มัธยฐาน' : 'median'}
        </Label>
        <path d={`M ${px(mean)} ${AX + 22} l -8 14 l 16 0 z`} fill={C.accent} />
        <line x1={px(mean)} y1={70} x2={px(mean)} y2={AX} stroke={C.accent} strokeWidth={2} />
        <Label x={px(mean)} y={64} anchor="middle" size={12} weight={700} color={C.accent}>
          {th ? 'ค่าเฉลี่ย' : 'mean'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 6. Scatterplot, line of best fit, residuals, extrapolation ─────────────

const SX = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SY = [2.1, 2.2, 3.6, 4.7, 4.7, 5.9, 6.1, 7.8, 8.0, 9.0];

function ScatterFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [pick, setPick] = useState(params?.pick ?? 8);
  const [shift, setShift] = useState(params?.shift ?? 0);
  const [xq, setXq] = useState(params?.x ?? 6);
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [pick, shift]);
  const ys = SY.map((y, i) => (i === pick - 1 ? y + shift : y));
  const n = SX.length;
  const mx = SX.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  const sxy = SX.reduce((s, x, i) => s + (x - mx) * (ys[i]! - my), 0);
  const sxx = SX.reduce((s, x) => s + (x - mx) ** 2, 0);
  const m = sxy / sxx;
  const b = my - m * mx;
  const yhat = (x: number) => m * x + b;
  const resid = ys.map((y, i) => y - yhat(SX[i]!));
  const far = resid.reduce((best, r, i) => (Math.abs(r) > Math.abs(resid[best]!) ? i : best), 0);
  const X0 = 50, Y0 = 20, W = 360, H = 220, XMAX = 12, YMIN = -2, YMAX = 14;
  const px = (x: number) => X0 + (x / XMAX) * W;
  const py = (y: number) => Y0 + H - ((clamp(y, YMIN, YMAX) - YMIN) / (YMAX - YMIN)) * H;
  const draw = ease(anim.t / 1.2);
  const extrap = xq < 1 || xq > 10;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เส้นแนวโน้ม: ทำนายจากเส้น ส่วนเหลือ = ค่าจริง − ค่าทำนาย', en: 'Line of best fit: predict from the line; residual = actual − predicted' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'เลือกจุดที่ (x)' : 'Pick the point {at} x ='} value={pick} min={1} max={10} onChange={setPick} />
          <Slider label={th ? 'ยกจุดนั้นขึ้น/ลง' : 'Move that point up/down'} value={shift} min={-4} max={4} step={0.5} onChange={setShift} />
          <Slider label={th ? 'ทำนายที่ x =' : 'Predict {at} x ='} value={xq} min={0} max={12} step={0.5} onChange={setXq} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'เส้นแนวโน้ม' : 'best-fit line', value: `ŷ = ${fmt(m, 2)}x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b), 2)}`, strong: true, color: C.accent },
            { label: th ? 'ความชัน' : 'slope', value: th ? `${m < 0 ? '−' : '+'}${fmt(Math.abs(m), 2)} ต่อ x เพิ่ม 1` : `${m < 0 ? '−' : '+'}${fmt(Math.abs(m), 2)} per 1 unit of x` },
            { label: `ŷ(${fmt(xq, 1)})`, value: `${fmt(yhat(xq), 2)}${extrap ? (th ? '  นอกช่วงข้อมูล!' : '  outside the data!') : ''}`, color: extrap ? C.red : C.ink },
            { label: th ? `ส่วนเหลือที่ x = ${pick}` : `residual {at} x = ${pick}`, value: `${fmt(ys[pick - 1]!, 1)} − ${fmt(yhat(pick), 2)} = ${fmt(resid[pick - 1]!, 2)}`, color: C.warm },
            { label: th ? 'ไกลเส้นที่สุด' : 'farthest point', value: `x = ${SX[far]}` },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'แผนภาพการกระจายและเส้นแนวโน้ม' : 'Scatterplot and best-fit line'}>
        <Axes x={X0} y={Y0} w={W} h={H} />
        {[0, 2, 4, 6, 8, 10, 12].map((x) => (
          <Label key={x} x={px(x)} y={Y0 + H + 15} anchor="middle" size={11} color={C.dim}>
            {x}
          </Label>
        ))}
        {[0, 4, 8, 12].map((y) => (
          <Label key={y} x={X0 - 6} y={py(y) + 4} anchor="end" size={11} color={C.dim}>
            {y}
          </Label>
        ))}
        <rect x={px(1)} y={Y0} width={px(10) - px(1)} height={H} fill={C.accent} opacity={0.05} />
        <line x1={px(0)} y1={py(yhat(0))} x2={px(lerp(0, XMAX, draw))} y2={py(yhat(lerp(0, XMAX, draw)))} stroke={C.accent} strokeWidth={2.5} />
        {SX.map((x, i) => (
          <line key={`r${i}`} x1={px(x)} y1={py(ys[i]!)} x2={px(x)} y2={py(yhat(x))} stroke={i === pick - 1 ? C.warm : C.faint} strokeWidth={i === pick - 1 ? 2.5 : 1.5} strokeDasharray="3 3" opacity={draw} />
        ))}
        {SX.map((x, i) => (
          <circle key={i} cx={px(x)} cy={py(ys[i]!)} r={i === pick - 1 ? 7 : 5} fill={i === pick - 1 ? C.warm : C.ink} />
        ))}
        <line x1={px(xq)} y1={Y0} x2={px(xq)} y2={py(yhat(xq))} stroke={extrap ? C.red : C.green} strokeDasharray="5 4" />
        <circle cx={px(xq)} cy={py(yhat(xq))} r={6} fill="none" stroke={extrap ? C.red : C.green} strokeWidth={2.5} />
        <g transform="translate(425 50)">
          <Label x={0} y={0} size={12} weight={700} color={C.accent}>{th ? 'เส้นแนวโน้ม' : 'best-fit line'}</Label>
          <Label x={0} y={22} size={12} weight={700} color={C.warm}>{th ? 'ส่วนเหลือ' : 'residual'}</Label>
          <Label x={0} y={44} size={12} weight={700} color={C.green}>{th ? 'ค่าทำนาย' : 'prediction'}</Label>
          <Label x={0} y={74} size={11} color={C.dim}>{th ? 'แถบฟ้า = ช่วงข้อมูล' : 'shaded = data range'}</Label>
          <Label x={0} y={92} size={11} color={C.dim}>{th ? 'นอกแถบ = เดาเกินข้อมูล' : 'outside = extrapolation'}</Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ── 7. Margin of error: sample size and spread decide the width ────────────

// 20 fixed standard-normal draws; exactly one lies beyond ±1.96.
const Z = [0.3, -1.1, 0.8, -0.2, 1.5, -0.7, 0.1, 2.2, -1.6, 0.5, -0.4, 1.0, -0.9, 0.0, 1.3, -1.4, 0.6, -0.1, -1.8, 0.9];

function MarginFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [n, setN] = useState(params?.n ?? 25);
  const [sd, setSd] = useState(params?.sd ?? 5);
  const anim = useAnim({ duration: 3 });
  useReplay(anim.reset, [n, sd]);
  const MU = 20;
  const se = sd / Math.sqrt(n);
  const moe = 1.96 * se;
  const X0 = 40, W = 340, LO = 6, HI = 34;
  const px = (v: number) => X0 + ((clamp(v, LO, HI) - LO) / (HI - LO)) * W;
  const shown = Math.floor(clamp(anim.t / 2.4, 0, 1) * Z.length + 0.0001);
  const hits = Z.filter((z) => Math.abs(z * se) <= moe).length;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ช่วงความเชื่อมั่น 20 ช่วงจาก 20 การสุ่ม: ขนาดตัวอย่างใหญ่ขึ้น ช่วงแคบลง', en: '20 confidence intervals from 20 samples: a bigger sample gives narrower intervals' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ขนาดตัวอย่าง n' : 'Sample size n'} value={n} min={10} max={400} step={5} onChange={setN} />
          <Slider label={th ? 'ความแปรปรวนของข้อมูล (SD)' : 'Spread of the data (SD)'} value={sd} min={2} max={10} step={0.5} unit="kg" onChange={setSd} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ค่าคลาดเคลื่อน ≈ 1.96·SD/√n' : 'margin of error ≈ 1.96·SD/√n', value: `1.96·${fmt(sd, 1)}/√${n} = ${fmt(moe, 2)} kg`, strong: true, color: C.accent },
            { label: th ? 'ช่วง = ค่าเฉลี่ยตัวอย่าง ± MOE' : 'interval = sample mean ± {MOE}', value: th ? `กว้าง ${fmt(2 * moe, 2)} kg` : `width ${fmt(2 * moe, 2)} kg` },
            { label: th ? 'ครอบค่าจริง μ' : 'contain the true μ', value: `${hits}/20 = ${fmt((hits / 20) * 100, 0)}%`, color: C.green },
            { label: th ? 'n × 4' : 'n × 4', value: th ? 'MOE เหลือครึ่งเดียว' : 'MOE halves' },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ช่วงความเชื่อมั่นหลายช่วง' : 'Many confidence intervals'}>
        <line x1={px(MU)} y1={16} x2={px(MU)} y2={262} stroke={C.green} strokeWidth={2} strokeDasharray="6 4" />
        <Label x={px(MU)} y={278} anchor="middle" size={12} weight={700} color={C.green}>
          {th ? `ค่าจริง μ = ${MU} kg` : `true mean μ = ${MU} kg`}
        </Label>
        {[10, 15, 20, 25, 30].map((v) => (
          <Label key={v} x={px(v)} y={294} anchor="middle" size={10} color={C.dim}>
            {v}
          </Label>
        ))}
        {Z.slice(0, shown).map((z, i) => {
          const m = MU + z * se;
          const miss = Math.abs(z * se) > moe;
          const y = 22 + i * 12;
          return (
            <g key={i}>
              <line x1={px(m - moe)} y1={y} x2={px(m + moe)} y2={y} stroke={miss ? C.red : C.accent} strokeWidth={3} strokeLinecap="round" />
              <circle cx={px(m)} cy={y} r={3.5} fill={miss ? C.red : C.ink} />
            </g>
          );
        })}
        <g transform="translate(400 50)">
          <Label x={0} y={0} size={12} weight={700}>{th ? 'แต่ละเส้น = 1 การสุ่ม' : 'each {bar} = one sample'}</Label>
          <Label x={0} y={22} size={12} color={C.accent}>{th ? 'ครอบ μ' : 'contains μ'}</Label>
          <Label x={0} y={42} size={12} color={C.red}>{th ? 'พลาด μ' : 'misses μ'}</Label>
          <Label x={0} y={72} size={11} color={C.dim}>{th ? '"95%" = อัตราที่วิธีนี้' : '"95%" = {how} often the'}</Label>
          <Label x={0} y={88} size={11} color={C.dim}>{th ? 'ครอบค่าจริงในระยะยาว' : 'method catches μ'}</Label>
          <Label x={0} y={104} size={11} color={C.dim}>{th ? 'ไม่ใช่โอกาสของช่วงเดียว' : 'in the long run'}</Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

export const mathDataFigures: Record<string, ComponentType<FigureProps>> = {
  'mda-chart': ChartFigure,
  'mda-rate-area': RateAreaFigure,
  'mda-two-way': TwoWayFigure,
  'mda-tree': TreeFigure,
  'mda-dotplot': DotPlotFigure,
  'mda-scatter': ScatterFigure,
  'mda-moe': MarginFigure,
};
