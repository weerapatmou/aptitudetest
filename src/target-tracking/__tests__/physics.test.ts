import { describe, expect, it } from 'vitest';
import { seedCount } from '@/shared/testing/seeds';
import { COLLISION_PENALTY, HIT_POINTS, LEVEL_SPEC, PLAYER_R, STUN_MS } from '../difficulty';
import {
  DT_MS,
  START,
  WORLD_H,
  WORLD_W,
  applyDeadzone,
  bounce,
  colorAt,
  initialState,
  keysInput,
  makeWorld,
  obstacleAt,
  pointerInput,
  step,
  type ControlInput,
  type PhysState,
  type World,
} from '../physics';

const still: ControlInput = { x: 0, y: 0 };
/** A world with no obstacles in play (parked far away), for isolated checks. */
function calm(seed = 1, level: 'easy' | 'normal' | 'hard' = 'normal'): World {
  const w = makeWorld(seed, level, 60_000);
  return { ...w, obstacles: [], colorSwitches: [] };
}
function run(w: World, s: PhysState, input: ControlInput | ((s: PhysState) => ControlInput), n: number) {
  const events = [];
  for (let i = 0; i < n; i++) {
    const r = step(w, s, typeof input === 'function' ? input(s) : input);
    s = r.s;
    events.push(...r.events);
  }
  return { s, events };
}

describe('controls', () => {
  it('gamepad deadzone: nothing inside, full deflection stays 1, direction kept', () => {
    expect(applyDeadzone(0.1, 0.05)).toEqual({ x: 0, y: 0 });
    const full = applyDeadzone(1, 0);
    expect(full.x).toBeCloseTo(1);
    const diag = applyDeadzone(0.5, 0.5);
    expect(diag.x).toBeCloseTo(diag.y);
    expect(Math.hypot(diag.x, diag.y)).toBeLessThan(Math.hypot(0.5, 0.5));
    expect(Math.hypot(applyDeadzone(0.9, 0.9).x, applyDeadzone(0.9, 0.9).y)).toBeLessThanOrEqual(1);
  });

  it('keyboard diagonals are normalised; pointer input is proportional then saturates', () => {
    const k = keysInput(false, true, true, false);
    expect(Math.hypot(k.x, k.y)).toBeCloseTo(1);
    expect(k.x).toBeGreaterThan(0);
    expect(k.y).toBeLessThan(0);
    const near = pointerInput({ x: 570, y: 320 }, { x: 500, y: 320 });
    expect(near.x).toBeCloseTo(0.5);
    const far = pointerInput({ x: 900, y: 320 }, { x: 500, y: 320 });
    expect(far.x).toBeCloseTo(1);
  });
});

describe('fixed-step physics', () => {
  it('is deterministic: same world + inputs → identical state', () => {
    const w = makeWorld(77, 'normal', 60_000);
    const inp = (s: PhysState) => pointerInput(s.target, s.p);
    expect(run(w, initialState(w), inp, 900).s).toEqual(run(w, initialState(w), inp, 900).s);
  });

  it('does not mutate the input state; time advances one step', () => {
    const w = calm();
    const s0 = initialState(w);
    const copy = JSON.parse(JSON.stringify(s0));
    const { s } = step(w, s0, { x: 1, y: 0 });
    expect(s0).toEqual(copy);
    expect(s.t).toBeCloseTo(DT_MS);
  });

  it('craft accelerates with lag, never beyond max speed, and stays inside the arena', () => {
    const w = calm();
    let s = initialState(w);
    s = step(w, s, { x: 1, y: 0 }).s;
    const v1 = s.v.x;
    expect(v1).toBeGreaterThan(0);
    expect(v1).toBeLessThan(LEVEL_SPEC.normal.playerMaxSpeed * 0.2);
    s = run(w, s, { x: 1, y: 1 }, 600).s;
    expect(Math.hypot(s.v.x, s.v.y)).toBeLessThanOrEqual(LEVEL_SPEC.normal.playerMaxSpeed + 1e-6);
    expect(s.p.x).toBeLessThanOrEqual(WORLD_W - PLAYER_R);
    expect(s.p.y).toBeLessThanOrEqual(WORLD_H - PLAYER_R);
    // Releasing the stick brings the craft to rest.
    s = run(w, s, still, 300).s;
    expect(Math.hypot(s.v.x, s.v.y)).toBeLessThan(1);
  });

  it('target moves at its level speed', () => {
    for (const level of ['easy', 'normal', 'hard'] as const) {
      const w = calm(3, level);
      const s0 = { ...initialState(w), p: { x: -999, y: -999 } }; // craft out of reach
      const s1 = run(w, s0, still, 30).s;
      const moved = Math.hypot(s1.target.x - s0.target.x, s1.target.y - s0.target.y);
      expect(moved).toBeLessThanOrEqual(LEVEL_SPEC[level].targetSpeed * 0.5 + 1e-6);
      expect(moved).toBeGreaterThan(LEVEL_SPEC[level].targetSpeed * 0.5 * 0.5); // straight-ish path
    }
  });

  it('reaching the target scores once and respawns it far from the craft', () => {
    const w = calm(5);
    let s = initialState(w);
    s = { ...s, p: { ...s.target } };
    const r = step(w, s, still);
    expect(r.events.map((e) => e.kind)).toEqual(['hit']);
    expect(r.s.points).toBe(HIT_POINTS);
    expect(r.s.hits).toBe(1);
    expect(Math.hypot(r.s.target.x - r.s.p.x, r.s.target.y - r.s.p.y)).toBeGreaterThanOrEqual(200);
  });

  it('chasing the target with the mouse scores repeatedly', () => {
    const w = calm(8);
    const { s } = run(w, initialState(w), (st) => pointerInput(st.target, st.p), 60 * 60);
    expect(s.hits).toBeGreaterThan(5);
  });

  it('red target with the green-only rule: touching costs once per contact, no hit', () => {
    const w0 = calm(9);
    const w: World = { ...w0, redRule: 'greenOnly', colorSwitches: [0] }; // red from the start
    expect(colorAt(w, 100)).toBe('red');
    let s = initialState(w);
    s = { ...s, p: { ...s.target } };
    const a = step(w, s, still);
    expect(a.events.map((e) => e.kind)).toEqual(['redTouch']);
    const b = step(w, { ...a.s, p: { ...a.s.target } }, still);
    expect(b.events).toEqual([]);
    expect(b.s.hits).toBe(0);
  });

  it('collision: penalty and stun once, craft pushed away, no hits while stunned', () => {
    const w0 = makeWorld(11, 'normal', 60_000);
    const o = w0.obstacles[0]!;
    const w: World = { ...w0, obstacles: [o], colorSwitches: [] };
    let s = initialState(w);
    const op = obstacleAt(o, DT_MS);
    s = { ...s, p: { x: op.x + 5, y: op.y } };
    const r = step(w, s, still);
    expect(r.events.map((e) => e.kind)).toEqual(['collision']);
    expect(r.s.points).toBe(-COLLISION_PENALTY);
    expect(r.s.stunUntil).toBeCloseTo(DT_MS + STUN_MS);
    expect(r.s.v.x).toBeGreaterThan(0);
    // During the stun, touching the obstacle or the target does nothing; steering is ignored.
    const r2 = step(w, { ...r.s, p: { ...r.s.target } }, { x: 1, y: 0 });
    expect(r2.events).toEqual([]);
    expect(r2.s.collisions).toBe(1);
  });
});

describe('world', () => {
  const N = seedCount(30);
  it('bounce reflects inside [lo, hi]', () => {
    for (let t = 0; t < 30; t += 0.37) {
      const x = bounce(50, 173, t, 20, 980);
      expect(x).toBeGreaterThanOrEqual(20);
      expect(x).toBeLessThanOrEqual(980);
    }
    expect(bounce(970, 20, 1, 20, 980)).toBeCloseTo(970);
  });

  it('obstacles stay in the arena and leave the start clear; colours alternate', () => {
    for (let seed = 0; seed < N; seed++) {
      const w = makeWorld(seed, 'hard', 300_000);
      expect(w.obstacles).toHaveLength(3);
      for (const o of w.obstacles) {
        for (let t = 0; t < 300_000; t += 997) {
          const p = obstacleAt(o, t);
          expect(p.x).toBeGreaterThanOrEqual(o.r - 1e-9);
          expect(p.x).toBeLessThanOrEqual(WORLD_W - o.r + 1e-9);
          expect(p.y).toBeGreaterThanOrEqual(o.r - 1e-9);
          expect(p.y).toBeLessThanOrEqual(WORLD_H - o.r + 1e-9);
        }
        expect(Math.hypot(obstacleAt(o, 0).x - START.x, obstacleAt(o, 0).y - START.y)).toBeGreaterThanOrEqual(180);
      }
      for (let i = 1; i < w.colorSwitches.length; i++) {
        const gap = w.colorSwitches[i]! - w.colorSwitches[i - 1]!;
        expect(gap).toBeGreaterThanOrEqual(3500 - 1);
        expect(gap).toBeLessThanOrEqual(7000 + 1);
      }
      expect(colorAt(w, 0)).toBe('green');
    }
  });

  it('same seed → same world; different seed → different trajectories', () => {
    expect(makeWorld(4, 'normal', 60_000)).toEqual(makeWorld(4, 'normal', 60_000));
    expect(makeWorld(4, 'normal', 60_000).obstacles).not.toEqual(makeWorld(5, 'normal', 60_000).obstacles);
  });
});
