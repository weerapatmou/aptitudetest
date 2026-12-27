import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { matMul, quatAxisAngle, quatToMat } from '@/rotated-block-puzzle/generate/vec';
import type { AsmItem } from './generate';
import { centroidOf, rotQuat, sceneCamera, sceneDrawing, slerp } from './drawing';
import { UNIT, toneSwatch, type Inst, type Mat3, type Vec3 } from './render';
import { LETTERS, METHOD_TIP, TONE_ORDER, TONE_TH, countsMatch, explainOption, optionCounts } from './review';
import { toneCounts } from './poly';

const ID: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const CENTRE: Vec3 = [1.5, 1.5, 1.5];
/** Box of moving scenes, cube units (holds the cube with the parts pulled apart). */
const SCENE_HALF = 4.4;

/** Per-colour count table in the booklet's "9 − a − b" style, with every option's counts. */
export function CountTable({ item, selected }: { item: AsmItem; selected: number | null }) {
  const a = toneCounts(item.parts[0]);
  const b = toneCounts(item.parts[1]);
  const cell = 'px-1.5 py-0.5 text-center tabular-nums';
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse text-[11px]" data-count-table>
        <thead>
          <tr className="text-text-dim">
            <th className="px-1.5 py-0.5 text-left font-normal">นับสี</th>
            {TONE_ORDER.map((t) => (
              <th key={t} className={clsx(cell, 'font-normal')}>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm border border-[#1a2332]" style={{ background: toneSwatch(t) }} />
                  {TONE_TH[t]}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-border">
            <td className="px-1.5 py-0.5 text-text-dim">แต่ละชั้นมี</td>
            {TONE_ORDER.map((t) => (
              <td key={t} className={cell}>
                9
              </td>
            ))}
          </tr>
          <tr>
            <td className="px-1.5 py-0.5 text-text-dim">− ชิ้นที่ 1 (a)</td>
            {TONE_ORDER.map((t) => (
              <td key={t} className={cell}>
                {a[t]}
              </td>
            ))}
          </tr>
          <tr>
            <td className="px-1.5 py-0.5 text-text-dim">− ชิ้นที่ 2 (b)</td>
            {TONE_ORDER.map((t) => (
              <td key={t} className={cell}>
                {b[t]}
              </td>
            ))}
          </tr>
          <tr className="border-t border-border font-semibold">
            <td className="px-1.5 py-0.5">ชิ้นที่ 3 ต้องมี</td>
            {TONE_ORDER.map((t) => (
              <td key={t} className={clsx(cell, 'text-accent')}>
                {item.need[t]}
              </td>
            ))}
          </tr>
          {item.options.map((o, i) => {
            const c = optionCounts(o);
            const ok = countsMatch(item, o);
            return (
              <tr key={i} className="border-t border-border/60 text-text-dim">
                <td className={clsx('px-1.5 py-0.5', o.correct ? 'text-correct' : selected === i && 'text-wrong')}>
                  ตัวเลือก {LETTERS[i]}
                  {selected === i && ' (ที่เลือก)'} <span className={ok ? 'text-correct' : 'text-wrong'}>{ok ? 'นับตรง' : 'นับไม่ตรง'}</span>
                </td>
                {TONE_ORDER.map((t) => (
                  <td key={t} className={clsx(cell, c[t] !== item.need[t] && 'font-semibold text-wrong')}>
                    {c[t]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SceneSvg({ insts, cam, label }: { insts: Inst[]; cam: Mat3; label: string }) {
  const polys = useMemo(() => sceneDrawing(insts, cam), [insts, cam]);
  const h = SCENE_HALF * UNIT;
  return (
    <svg viewBox={`${-h} ${-h} ${2 * h} ${2 * h}`} className="block w-full aspect-square max-w-[260px] mx-auto" role="img" aria-label={label}>
      {polys.map((p) => (
        <polygon key={p.key} points={p.pts} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** Direction each part slides in from: away from the cube centre. */
function explodeDirs(item: AsmItem): Vec3[] {
  const fallback: Vec3[] = [
    [-1, 0.3, 0],
    [1, 0.3, 0],
    [0, 0.6, 1],
  ];
  return item.parts.map((p, i) => {
    const c = centroidOf(p);
    const d: Vec3 = [c[0] - CENTRE[0], c[1] - CENTRE[1], c[2] - CENTRE[2]];
    const n = Math.hypot(...d);
    return n < 0.25 ? fallback[i]! : [d[0] / n, d[1] / n, d[2] / n];
  });
}

/**
 * The three parts as instances in the cube frame, each turned from its drawn
 * pose (turn = 0) to its place (turn = 1) and pulled out by `apart` cube units.
 */
function assemblyInsts(item: AsmItem, turn: number, apart: number, accentAnswer: boolean): Inst[] {
  const dirs = explodeDirs(item);
  const shownRots = [item.p1.rot, item.p2.rot, item.options[item.correctIndex]!.drawing.rot];
  return item.parts.map((piece, i) => {
    const q = slerp(rotQuat(shownRots[i]!), [1, 0, 0, 0], turn);
    const c = centroidOf(piece);
    const d = dirs[i]!;
    return {
      piece,
      m: quatToMat(q),
      pivot: c,
      offset: [d[0] * apart - CENTRE[0], d[1] * apart - CENTRE[1], d[2] * apart - CENTRE[2]] as Vec3,
      accent: accentAnswer && i === 2,
    };
  });
}

const PHASES = [
  { ms: 700, text: 'ท่าที่เห็นในโจทย์' },
  { ms: 1600, text: 'หมุนแต่ละชิ้นให้สีอ่อนอยู่บน' },
  { ms: 1400, text: 'เลื่อนเข้าประกอบ' },
  { ms: 1300, text: 'ครบ 3×3×3 ทุกชั้นสีเดียวกัน' },
];
const TOTAL = PHASES.reduce((s, p) => s + p.ms, 0);
const ease = (f: number) => (f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2);

/** Progress p ∈ [0, 1] → (turn, apart). */
export function assemblyAt(p: number): { turn: number; apart: number; phase: number } {
  let t = p * TOTAL;
  for (let i = 0; i < PHASES.length; i++) {
    const ms = PHASES[i]!.ms;
    if (t <= ms || i === PHASES.length - 1) {
      const f = Math.max(0, Math.min(1, t / ms));
      if (i === 0) return { turn: 0, apart: 2.2, phase: 0 };
      if (i === 1) return { turn: ease(f), apart: 2.2, phase: 1 };
      if (i === 2) return { turn: 1, apart: 2.2 * (1 - ease(f)), phase: 2 };
      return { turn: 1, apart: 0, phase: 3 };
    }
    t -= ms;
  }
  return { turn: 1, apart: 0, phase: 3 };
}

/** The three parts turning onto their layers and sliding together (reduced motion: shown assembled). */
export function AssemblyReplay({ item, autoPlay }: { item: AsmItem; autoPlay: boolean }) {
  const [p, setP] = useState(autoPlay ? 0 : 1);
  const [playing, setPlaying] = useState(autoPlay);
  const startRef = useRef<number>(0);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now() - startRef.current * TOTAL;
    const tick = (now: number) => {
      const q = ((now - t0) % (TOTAL + 900)) / TOTAL;
      const v = Math.min(1, q);
      startRef.current = v;
      setP(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const s = assemblyAt(p);
  const insts = useMemo(() => assemblyInsts(item, s.turn, s.apart, true), [item, s.turn, s.apart]);
  const cam = useMemo(() => sceneCamera(), []);
  return (
    <div className="rounded-xl border border-accent/30 bg-bg p-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-text">ประกอบชิ้น 1 + 2 + {LETTERS[item.correctIndex]}</span>
        <span className="text-[11px] text-accent">{PHASES[s.phase]!.text}</span>
      </div>
      <SceneSvg insts={insts} cam={cam} label="Assembly animation" />
      <div className="mt-1 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (!playing && p >= 1) startRef.current = 0;
            setPlaying((x) => !x);
          }}
          className="shrink-0 rounded-md border border-border px-2.5 py-1 text-[11px] text-text-dim hover:bg-bg-card-hover hover:text-text"
        >
          {playing ? 'หยุด' : 'เล่น'}
        </button>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(p * 1000)}
          onChange={(e) => {
            setPlaying(false);
            startRef.current = Number(e.target.value) / 1000;
            setP(Number(e.target.value) / 1000);
          }}
          className="w-full accent-[var(--color-accent)]"
          aria-label="Assembly progress"
        />
      </div>
      <p className="mt-1 text-[11px] text-text-dim">ขอบสีฟ้า = ชิ้นที่ 3 (คำตอบ)</p>
    </div>
  );
}

/** The assembled cube in 3D: drag to turn it, slide to pull the parts apart. */
export function DragView({ item }: { item: AsmItem }) {
  const [m, setM] = useState<Mat3>(ID);
  const [apart, setApart] = useState(1.2);
  const last = useRef<{ x: number; y: number } | null>(null);
  const insts = useMemo(() => assemblyInsts(item, 1, apart, true), [item, apart]);
  const cam = useMemo(() => sceneCamera(m), [m]);
  const turn = useCallback((dx: number, dy: number) => {
    const k = Math.PI / 280;
    setM((cur) => {
      const yaw = quatToMat(quatAxisAngle([0, 1, 0], dx * k));
      const pitch = quatToMat(quatAxisAngle([1, 0, 0], dy * k));
      return matMul(pitch, matMul(yaw, cur));
    });
  }, []);
  return (
    <div className="rounded-xl border border-border bg-bg p-2.5">
      <div className="text-xs font-medium text-text">ลูกบาศก์ 3 มิติ — ลากเพื่อหมุน</div>
      <div
        className="touch-none select-none cursor-grab active:cursor-grabbing"
        data-drag-view
        onPointerDown={(e) => {
          last.current = { x: e.clientX, y: e.clientY };
          (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!last.current) return;
          turn(e.clientX - last.current.x, e.clientY - last.current.y);
          last.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
      >
        <SceneSvg insts={insts} cam={cam} label="Draggable assembled cube" />
      </div>
      <label className="mt-1 flex items-center gap-2 text-[11px] text-text-dim">
        แยกชิ้น
        <input
          type="range"
          min={0}
          max={250}
          value={Math.round(apart * 100)}
          onChange={(e) => setApart(Number(e.target.value) / 100)}
          className="w-full accent-[var(--color-accent)]"
          aria-label="Pull parts apart"
        />
      </label>
      <div className="mt-1 flex justify-center">
        <button
          type="button"
          onClick={() => setM(ID)}
          className="rounded-md border border-border px-2.5 py-1 text-[11px] text-text-dim hover:bg-bg-card-hover hover:text-text"
        >
          มุมเริ่มต้น
        </button>
      </div>
    </div>
  );
}

/** Teaching review under an item: count table, animation / 3D view, one line per option. */
export function ReviewPanel({ item, selected, autoPlay }: { item: AsmItem; selected: number | null; autoPlay: boolean }) {
  const [tab, setTab] = useState<'build' | 'drag'>('build');
  const correct = selected === item.correctIndex;
  return (
    <div data-review aria-label="Review" className="mt-3 rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[270px_1fr]">
      <div className="w-full max-w-[280px] mx-auto md:mx-0">
        <div className="mb-1.5 flex gap-1 text-[11px]" role="tablist">
          {(
            [
              ['build', 'ดูการประกอบ'],
              ['drag', 'ลากหมุนเอง'],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={clsx(
                'rounded-full border px-2.5 py-0.5',
                tab === k ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
              )}
            >
              {l}
            </button>
          ))}
        </div>
        {tab === 'build' ? <AssemblyReplay item={item} autoPlay={autoPlay} /> : <DragView item={item} />}
      </div>
      <div className="min-w-0">
        <div className={clsx('text-sm font-medium', correct ? 'text-correct' : selected === null ? 'text-text-dim' : 'text-wrong')}>
          {selected === null ? 'ไม่ได้ตอบ' : correct ? 'ถูกต้อง' : 'ยังไม่ถูก'}
          <span className="ml-2 font-mono text-xs text-text-dim">
            เฉลย <span className="text-correct">{LETTERS[item.correctIndex]}</span>
          </span>
        </div>
        <p className="mt-1 text-xs text-text-dim leading-relaxed">{METHOD_TIP}</p>
        <div className="mt-2">
          <CountTable item={item} selected={selected} />
        </div>
        <ul className="mt-2 grid gap-1.5 text-xs">
          {item.options.map((o, i) => (
            <li
              key={i}
              className={clsx(
                'rounded-md border px-2 py-1.5 leading-snug',
                o.correct ? 'border-correct/30 bg-correct/5 text-text' : selected === i ? 'border-wrong/30 bg-wrong/5 text-text' : 'border-border text-text-dim',
              )}
            >
              <span className={clsx('mr-1.5 font-mono font-semibold', o.correct ? 'text-correct' : selected === i ? 'text-wrong' : '')}>{LETTERS[i]}</span>
              {explainOption(item, o)}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-text-dim/80">จุดสีส้มบนตัวเลือก = ก้อนที่ลงช่องว่างไม่ได้</p>
      </div>
    </div>
  );
}
