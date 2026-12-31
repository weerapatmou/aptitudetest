import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { randomSeed } from '@/shared/seed';
import { fmtClock } from '@/shared/exam';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import {
  DEFAULT_SETTINGS,
  DURATION_SEC,
  FIELD_H,
  FIELD_W,
  OBSTACLE_R,
  PLAYER_R,
  TARGET_R,
  covered,
  fire,
  joystickScore,
  newWorld,
  setObstacleSpeed,
  step,
  type Settings,
  type World,
} from './physics';

type Phase = 'ready' | 'run' | 'done';
const DEADZONE = 0.15;

function beep(ctx: AudioContext | null, freq: number, ms: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.value = freq;
  g.gain.value = 0.08;
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + ms / 1000);
}

export function JoystickPro3Test({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('joystick-pro3');
  const [stored, setSettings] = useLocalStorage<Settings>('joystickPro3:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const [sound, setSound] = useLocalStorage<boolean>('joystickPro3:sound', true);
  const [phase, setPhase] = useState<Phase>('ready');
  const [, setFrame] = useState(0);
  const [left, setLeft] = useState(DURATION_SEC);
  const [pad, setPad] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const rngRef = useRef<Rng>(makeRng(randomSeed()));
  const worldRef = useRef<World>(newWorld(rngRef.current, settings));
  const keys = useRef(new Set<string>());
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const audioRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;
  const padFireRef = useRef(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const shoot = () => {
    if (phaseRef.current !== 'run') return;
    const ok = fire(worldRef.current, rngRef.current);
    if (soundRef.current) beep(audioRef.current, ok ? 880 : 220, ok ? 90 : 50);
  };

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && phaseRef.current === 'run') e.preventDefault();
      if (e.key === ' ') {
        if (!e.repeat) shoot();
        return;
      }
      keys.current.add(e.key);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gamepad name
  useEffect(() => {
    const on = (e: GamepadEvent) => setPad(e.gamepad.id);
    const off = () => setPad(null);
    window.addEventListener('gamepadconnected', on);
    window.addEventListener('gamepaddisconnected', off);
    return () => {
      window.removeEventListener('gamepadconnected', on);
      window.removeEventListener('gamepaddisconnected', off);
    };
  }, []);

  // Game loop
  useEffect(() => {
    if (phase !== 'run') return;
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let ix = (keys.current.has('ArrowRight') ? 1 : 0) - (keys.current.has('ArrowLeft') ? 1 : 0);
      let iy = (keys.current.has('ArrowDown') ? 1 : 0) - (keys.current.has('ArrowUp') ? 1 : 0);
      const gp = navigator.getGamepads?.().find((g) => g);
      if (gp) {
        const ax = gp.axes[0] ?? 0;
        const ay = gp.axes[1] ?? 0;
        if (Math.abs(ax) > DEADZONE) ix = ax;
        if (Math.abs(ay) > DEADZONE) iy = ay;
        const pressed = !!gp.buttons[0]?.pressed;
        if (pressed && !padFireRef.current) shoot();
        padFireRef.current = pressed;
      }
      const ev = step(worldRef.current, dt, { x: ix, y: iy }, settingsRef.current, rngRef.current);
      if (ev === 'hit' && soundRef.current) beep(audioRef.current, 140, 200);
      const l = DURATION_SEC - (now - t0) / 1000;
      setLeft(Math.max(0, l));
      setFrame((f) => f + 1);
      if (l <= 0) {
        finish();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const start = () => {
    try {
      audioRef.current ??= new AudioContext();
    } catch {
      audioRef.current = null;
    }
    worldRef.current = newWorld(rngRef.current, settings);
    keys.current.clear();
    setLeft(DURATION_SEC);
    setPhase('run');
  };

  const finish = () => {
    const w = worldRef.current;
    setPhase('done');
    const elapsed = DURATION_SEC - left;
    reportScore(w.shoot, w.shoot + w.hit, {
      round: {
        right: w.shoot,
        wrong: w.hit,
        total: Math.max(1, w.shoot + w.hit),
        elapsedSec: elapsed > 0 ? elapsed : DURATION_SEC,
        limitSec: DURATION_SEC,
        extra: { score: joystickScore(w.shoot, w.hit), shoot: w.shoot, hit: w.hit },
      },
    });
  };

  const changeSetting = (patch: Partial<Settings>) => {
    const s = { ...settings, ...patch };
    setSettings(s);
    if (phase === 'run') return;
    if (patch.obstacles !== undefined) worldRef.current = newWorld(rngRef.current, s);
    else setObstacleSpeed(worldRef.current, s);
    setFrame((f) => f + 1);
  };

  const w = worldRef.current;
  const isCovered = phase === 'run' && covered(w);

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Joystick · Pro 3"
        onHome={onHome}
        right={
          <>
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-6xl mx-auto px-3 md:px-6 py-4 flex flex-col lg:flex-row gap-5 items-start">
        <aside className="w-full lg:w-72 shrink-0 space-y-4">
          <div className="rounded-2xl border border-border bg-bg-card p-4 font-mono text-sm text-text space-y-1">
            <div>
              SHOOT <strong className="tabular-nums text-correct">{w.shoot}</strong> · HIT <strong className="tabular-nums text-wrong">{w.hit}</strong>
            </div>
            <div>
              เป้า:{' '}
              <strong className={w.target === 'red' ? 'text-wrong' : 'text-correct'}>{w.target === 'red' ? 'RED (แดง)' : 'GREEN (เขียว)'}</strong>
            </div>
            <div className={clsx('tabular-nums', left <= 30 && phase === 'run' ? 'text-wrong' : 'text-text-dim')}>⏱ {fmtClock(left)}</div>
          </div>
          <div className="rounded-2xl border border-border bg-bg-card p-4 space-y-3 text-xs font-mono text-text-dim">
            <Slider label="ความเร็วสิ่งกีดขวาง" value={settings.obstacleSpeed} min={1} max={10} step={0.1} fmt={(v) => v.toFixed(1)} disabled={phase === 'run'} onChange={(v) => changeSetting({ obstacleSpeed: v })} />
            <Slider label="ความไวการตอบสนอง" value={settings.acceleration} min={100} max={5000} step={100} fmt={(v) => String(v)} disabled={phase === 'run'} onChange={(v) => changeSetting({ acceleration: v })} />
            <Slider label="จำนวนสิ่งกีดขวาง" value={settings.obstacles} min={1} max={10} step={1} fmt={(v) => String(v)} disabled={phase === 'run'} onChange={(v) => changeSetting({ obstacles: v })} />
            <button onClick={() => setSound(!sound)} className="w-full py-1.5 rounded-lg border border-border hover:text-text">
              เสียง: {sound ? 'เปิด' : 'ปิด'}
            </button>
            <p className="text-[11px]">{pad ? `จอยสติ๊ก: ${pad}` : 'ไม่พบจอยสติ๊ก · ใช้ลูกศร + Space ได้ (ขยับจอยหรือกดปุ่มเพื่อให้เบราว์เซอร์เห็น)'}</p>
          </div>
          {phase === 'run' ? (
            <button onClick={finish} className="w-full py-3 rounded-xl border border-border font-mono text-sm text-text">
              หยุด
            </button>
          ) : (
            <button onClick={start} className="w-full py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              {phase === 'done' ? 'เริ่มใหม่' : 'เริ่ม'} ({DURATION_SEC / 60} นาที)
            </button>
          )}
        </aside>

        <section className="flex-1 min-w-0 w-full space-y-4">
          {phase === 'done' && (
            <div className="rounded-2xl border border-border bg-bg-card p-5">
              <ResultHeader correct={w.shoot} total={w.shoot + w.hit * 2} title="ผล Joystick" className="mb-4" />
              <div className="grid grid-cols-3 gap-3">
                <Stat label="คะแนน" value={String(joystickScore(w.shoot, w.hit))} tone="text-accent" />
                <Stat label="SHOOT (ยิงโดน)" value={String(w.shoot)} tone="text-correct" />
                <Stat label="HIT (โดนชน)" value={String(w.hit)} tone="text-wrong" />
              </div>
              <p className="mt-3 text-[11px] text-text-dim">คะแนน = SHOOT − 2 × HIT (ไม่ต่ำกว่า 0)</p>
            </div>
          )}
          <svg viewBox={`0 0 ${FIELD_W} ${FIELD_H}`} className="w-full rounded-2xl border-2 border-border bg-white" role="img" aria-label="สนาม">
            <circle cx={w.red.x} cy={w.red.y} r={TARGET_R} fill="#dc2626" />
            <circle cx={w.green.x} cy={w.green.y} r={TARGET_R} fill="#16a34a" />
            {w.obstacles.map((o, i) => (
              <circle key={i} cx={o.p.x} cy={o.p.y} r={OBSTACLE_R} fill="#111827" />
            ))}
            <circle cx={w.player.x} cy={w.player.y} r={PLAYER_R - 2} fill="none" stroke={isCovered ? '#eab308' : '#1f2937'} strokeWidth={4} opacity={w.grace > 0 && phase === 'run' ? 0.5 : 1} />
          </svg>
        </section>
      </main>
    </div>
  );
}

function Slider({ label, value, min, max, step, fmt, disabled, onChange }: { label: string; value: number; min: number; max: number; step: number; fmt: (v: number) => string; disabled: boolean; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between">
        {label} <span className="text-text tabular-nums">{fmt(value)}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="w-full disabled:opacity-40" />
    </label>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีเล่น: Joystick (Pro 3)"
      onClose={onClose}
      steps={[
        <>บังคับวงแหวนด้วยจอยสติ๊กหรือปุ่มลูกศร หลบวงกลมดำที่วิ่งอยู่</>,
        <>ดูสีเป้าที่กำหนด (แดงหรือเขียว) แล้วพาวงแหวนไปทับจุดสีนั้น เมื่อทับพอดีขอบจะเป็นสีเหลือง</>,
        <>กดยิง (ไกจอย หรือ Space) ตอนขอบเหลือง ยิงโดนได้ SHOOT +1 แล้วจุดย้ายที่และสุ่มสีเป้าใหม่</>,
        <>โดนวงกลมดำชน: HIT +1 วงแหวนกลับไปกลางสนาม</>,
        <>เวลา 5 นาที คะแนน = SHOOT − 2 × HIT</>,
      ]}
      note={<>ปรับความเร็วสิ่งกีดขวาง ความไว และจำนวนสิ่งกีดขวางได้ก่อนเริ่ม · แนะนำจอยสติ๊กแบบ flight stick</>}
    />
  );
}
