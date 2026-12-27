import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { I3, axisAngle, mulMM, type M3, type V3 } from '@/net-folding/geom/vec';
import { CubeSvg } from './CubeSvg';
import { CAM1, cubeFaces } from './render';
import { ROTS, turnMatrix, type Turn } from './geom';
import type { CubeItem } from './generate';
import { AXIS_TH, LETTERS, explainOption, stepsOf, turnText } from './review';

const AXES: V3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const STEP_MS = 1100;
const HOLD_START_MS = 700;
const HOLD_END_MS = 1500;

/** Pose after `p` steps (fractional p turns part of the next step). */
export function poseAt(steps: Turn[], p: number): M3 {
  let m: M3 = I3;
  const whole = Math.min(steps.length, Math.floor(p));
  for (let i = 0; i < whole; i++) m = mulMM(turnMatrix(steps[i]!), m);
  const frac = p - whole;
  if (whole < steps.length && frac > 0) {
    const t = steps[whole]!;
    m = mulMM(axisAngle(AXES[t.axis]!, (t.sign * Math.PI * frac) / 2), m);
  }
  return m;
}

/** Reference view 1 turning into the answer's pose, one quarter turn at a time. */
export function TurnReplay({ item, autoPlay }: { item: CubeItem; autoPlay: boolean }) {
  const steps = useMemo(() => stepsOf(item), [item]);
  const n = steps.length;
  const total = HOLD_START_MS + n * STEP_MS + HOLD_END_MS;
  const [p, setP] = useState(autoPlay ? 0 : n);
  const [playing, setPlaying] = useState(autoPlay);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now() - (startRef.current ?? 0);
    const tick = (now: number) => {
      const ms = (now - t0) % total;
      startRef.current = ms;
      const s = Math.max(0, ms - HOLD_START_MS) / STEP_MS;
      const k = Math.min(n, Math.floor(s));
      const f = s - k;
      const ease = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      setP(Math.min(n, k + (k < n ? ease : 0)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, n, total]);

  const pose = useMemo(() => poseAt(steps, p), [steps, p]);
  const faces = useMemo(() => cubeFaces(item.cube, pose), [item.cube, pose]);
  const cur = Math.min(n - 1, Math.floor(p));
  const moving = p < n && p > 0 && p !== Math.floor(p);

  return (
    <div className="rounded-xl border border-accent/30 bg-bg p-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-text">มุมมอง 1 → คำตอบ {LETTERS[item.correctIndex]}</span>
        <span className="font-mono text-[11px] text-accent tabular-nums">
          {Math.min(n, Math.floor(p))}/{n}
        </span>
      </div>
      <CubeSvg
        faces={faces}
        cam={CAM1}
        continuous
        axis={n > 0 && p < n ? AXES[steps[cur]!.axis]! : null}
        className="block w-full aspect-square max-w-[230px] mx-auto"
        label="Reference turning into the answer"
      />
      <div className="mt-1 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (!playing && p >= n) startRef.current = 0;
            setPlaying((x) => !x);
          }}
          className="shrink-0 rounded-md border border-border px-2.5 py-1 text-[11px] text-text-dim hover:bg-bg-card-hover hover:text-text"
        >
          {playing ? 'หยุด' : 'เล่น'}
        </button>
        <input
          type="range"
          min={0}
          max={n * 100}
          value={Math.round(p * 100)}
          onChange={(e) => {
            setPlaying(false);
            setP(Number(e.target.value) / 100);
          }}
          className="w-full accent-[var(--color-accent)]"
          aria-label="Rotation progress"
        />
      </div>
      <ol className="mt-1.5 space-y-0.5 text-[11px] leading-snug">
        {steps.map((t, i) => (
          <li key={i} className={clsx(i === cur && moving ? 'text-accent' : 'text-text-dim')}>
            {i + 1}. {AXIS_TH[t.axis]} 90° — {turnText(t).split(' — ')[1]}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The reference cube in 3D: drag to turn it, or jump to view 1 / the answer's pose. */
export function DragCube({ item }: { item: CubeItem }) {
  const [m, setM] = useState<M3>(I3);
  const last = useRef<{ x: number; y: number } | null>(null);
  const faces = useMemo(() => cubeFaces(item.cube, m), [item.cube, m]);
  const turn = useCallback((dx: number, dy: number) => {
    const k = Math.PI / 300;
    setM((cur) => mulMM(axisAngle(CAM1.R, dy * k), mulMM(axisAngle(CAM1.U, dx * k), cur)));
  }, []);
  return (
    <div className="rounded-xl border border-border bg-bg p-2.5">
      <div className="text-xs font-medium text-text">ลูกบาศก์ต้นแบบแบบ 3 มิติ — ลากเพื่อหมุน</div>
      <div
        className="touch-none select-none cursor-grab active:cursor-grabbing"
        data-drag-cube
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
        <CubeSvg faces={faces} cam={CAM1} continuous className="block w-full aspect-square max-w-[230px] mx-auto" label="Draggable reference cube" />
      </div>
      <div className="mt-1 flex flex-wrap justify-center gap-1.5">
        <button
          type="button"
          onClick={() => setM(I3)}
          className="rounded-md border border-border px-2.5 py-1 text-[11px] text-text-dim hover:bg-bg-card-hover hover:text-text"
        >
          มุมมอง 1
        </button>
        <button
          type="button"
          onClick={() => setM(ROTS[item.answerRot]!)}
          className="rounded-md border border-correct/40 px-2.5 py-1 text-[11px] text-correct hover:bg-correct/5"
        >
          ท่าของคำตอบ
        </button>
      </div>
    </div>
  );
}

/** Teaching review under an item: animation / 3D cube, then one line per option. */
export function ReviewPanel({ item, selected, autoPlay }: { item: CubeItem; selected: number | null; autoPlay: boolean }) {
  const [tab, setTab] = useState<'turn' | 'drag'>('turn');
  const correct = selected === item.correctIndex;
  return (
    <div data-review aria-label="Review" className="mt-3 rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[250px_1fr]">
      <div className="w-full max-w-[260px] mx-auto md:mx-0">
        <div className="mb-1.5 flex gap-1 text-[11px]" role="tablist">
          {(
            [
              ['turn', 'ดูการหมุน'],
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
        {tab === 'turn' ? <TurnReplay item={item} autoPlay={autoPlay} /> : <DragCube item={item} />}
      </div>
      <div className="min-w-0">
        <div className={clsx('text-sm font-medium', correct ? 'text-correct' : selected === null ? 'text-text-dim' : 'text-wrong')}>
          {selected === null ? 'ไม่ได้ตอบ' : correct ? 'ถูกต้อง' : 'ยังไม่ถูก'}
          <span className="ml-2 font-mono text-xs text-text-dim">
            เฉลย <span className="text-correct">{LETTERS[item.correctIndex]}</span>
          </span>
        </div>
        <p className="mt-1 text-xs text-text-dim leading-relaxed">
          วิธีคิด: เลือกสัญลักษณ์หนึ่งที่เห็นในตัวเลือก หาว่าอยู่หน้าไหนของต้นแบบ แล้วเช็กว่าหน้าข้างเคียงทั้งสองอยู่ถูกฝั่ง และทุกสัญลักษณ์ชี้ไปทางเดียวกับต้นแบบ
        </p>
        <ul className="mt-2 grid gap-1.5 text-xs">
          {item.options.map((o, i) => (
            <li
              key={i}
              className={clsx(
                'rounded-md border px-2 py-1.5 leading-snug',
                o.correct
                  ? 'border-correct/30 bg-correct/5 text-text'
                  : selected === i
                    ? 'border-wrong/30 bg-wrong/5 text-text'
                    : 'border-border text-text-dim',
              )}
            >
              <span className={clsx('mr-1.5 font-mono font-semibold', o.correct ? 'text-correct' : selected === i ? 'text-wrong' : '')}>
                {LETTERS[i]}
              </span>
              {explainOption(item, o)}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-text-dim/80">กรอบสีส้มบนตัวเลือก = หน้าที่ผิด</p>
      </div>
    </div>
  );
}
