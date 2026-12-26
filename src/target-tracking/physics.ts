// Pure fixed-timestep physics for Target Tracking. No DOM, no clock: the same
// world + the same input sequence always produce the same run.

import { makeRng } from '@/rotation-puzzle/generate/rng';
import {
  COLLISION_PENALTY,
  COLOR_SWITCH,
  HIT_POINTS,
  LEVEL_SPEC,
  OBSTACLE_COUNT,
  PLAYER_R,
  RED_PENALTY,
  STUN_MS,
  type Level,
  type LevelSpec,
} from './difficulty';

export const WORLD_W = 1000;
export const WORLD_H = 640;
/** Fixed physics step (s). */
export const DT = 1 / 60;
export const DT_MS = 1000 * DT;

export type Vec = { x: number; y: number };
/** A commanded direction; length ≤ 1 (1 = full deflection). */
export type ControlInput = Vec;

/** Obstacles bounce off the walls on fixed straight paths, so their position is a pure function of time. */
export type ObstacleDef = { x0: number; y0: number; vx: number; vy: number; r: number };

export type RedRule = 'both' | 'greenOnly';

export type World = {
  seed: number;
  spec: LevelSpec;
  obstacles: ObstacleDef[];
  /** Times (ms) at which the target colour flips; it starts green. */
  colorSwitches: number[];
  redRule: RedRule;
};

export type PhysState = {
  /** ms since start (advances DT_MS per step). */
  t: number;
  p: Vec;
  v: Vec;
  stunUntil: number;
  target: Vec;
  wp: Vec;
  /** Waypoints consumed so far (each one is derived from the seed and its index). */
  wpIndex: number;
  respawns: number;
  touching: boolean;
  points: number;
  hits: number;
  collisions: number;
  redTouches: number;
};

export type StepEvent = { kind: 'hit' | 'collision' | 'redTouch'; t: number };

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const derived = (seed: number, salt: number, i: number) => makeRng(seed ^ Math.imul(i + 1, salt));

// ── world ─────────────────────────────────────────────────────────────────────

/** Triangle-wave reflection of a 1-D straight path between lo and hi. */
export function bounce(p0: number, v: number, tSec: number, lo: number, hi: number): number {
  const L = hi - lo;
  let u = (p0 - lo + v * tSec) % (2 * L);
  if (u < 0) u += 2 * L;
  return lo + (u <= L ? u : 2 * L - u);
}

export function obstacleAt(o: ObstacleDef, tMs: number): Vec {
  const t = tMs / 1000;
  return { x: bounce(o.x0, o.vx, t, o.r, WORLD_W - o.r), y: bounce(o.y0, o.vy, t, o.r, WORLD_H - o.r) };
}

export const START: Vec = { x: WORLD_W / 2, y: WORLD_H / 2 };

export function makeWorld(seed: number, level: Level, durationMs: number, redRule: RedRule = 'both'): World {
  const spec = LEVEL_SPEC[level];
  const rng = makeRng(seed ^ 0x0b57ac1e);
  const obstacles: ObstacleDef[] = [];
  for (let attempt = 0; obstacles.length < OBSTACLE_COUNT; attempt++) {
    if (attempt > 500) throw new Error('target-tracking: cannot place obstacles');
    const ang = rng.range(0, 2 * Math.PI);
    const speed = spec.obstacleSpeed * rng.range(0.8, 1.2);
    const o: ObstacleDef = {
      x0: rng.range(spec.obstacleR, WORLD_W - spec.obstacleR),
      y0: rng.range(spec.obstacleR, WORLD_H - spec.obstacleR),
      // Keep paths away from pure horizontal / vertical, so obstacles sweep the whole arena.
      vx: speed * (Math.abs(Math.cos(ang)) < 0.3 ? Math.sign(Math.cos(ang) || 1) * 0.3 : Math.cos(ang)),
      vy: speed * (Math.abs(Math.sin(ang)) < 0.3 ? Math.sign(Math.sin(ang) || 1) * 0.3 : Math.sin(ang)),
      r: spec.obstacleR,
    };
    // Nothing near the start point for the first 2.5 s.
    let clear = true;
    for (let t = 0; t <= 2500 && clear; t += 100) if (dist(obstacleAt(o, t), START) < 180) clear = false;
    if (clear) obstacles.push(o);
  }
  const colorSwitches: number[] = [];
  const cr = makeRng(seed ^ 0x00c0102);
  for (let t = cr.range(COLOR_SWITCH[0], COLOR_SWITCH[1]) * 1000; t < durationMs; t += cr.range(COLOR_SWITCH[0], COLOR_SWITCH[1]) * 1000)
    colorSwitches.push(Math.round(t));
  return { seed, spec, obstacles, colorSwitches, redRule };
}

export function colorAt(w: World, tMs: number): 'green' | 'red' {
  let n = 0;
  for (const s of w.colorSwitches) {
    if (s > tMs) break;
    n++;
  }
  return n % 2 === 0 ? 'green' : 'red';
}

const MARGIN = 70;

/** The i-th waypoint of the target's path. */
export function waypoint(seed: number, i: number): Vec {
  const r = derived(seed, 0x85ebca6b, i);
  return { x: r.range(MARGIN, WORLD_W - MARGIN), y: r.range(MARGIN, WORLD_H - MARGIN) };
}

/** Where the target reappears after the k-th hit: far from the craft and clear of obstacles. */
export function respawnPoint(w: World, k: number, player: Vec, tMs: number): Vec {
  let best: Vec = { x: MARGIN, y: MARGIN };
  let bestScore = -Infinity;
  for (let a = 0; a < 24; a++) {
    const r = derived(w.seed ^ Math.imul(a + 1, 0x27d4eb2d), 0xc2b2ae35, k);
    const c = { x: r.range(MARGIN, WORLD_W - MARGIN), y: r.range(MARGIN, WORLD_H - MARGIN) };
    const fromPlayer = dist(c, player);
    const fromObs = Math.min(...w.obstacles.map((o) => dist(c, obstacleAt(o, tMs)) - o.r - w.spec.targetR));
    if (fromPlayer >= 260 && fromObs >= 40) return c;
    const score = Math.min(fromPlayer - 260, fromObs - 40);
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

export function initialState(w: World): PhysState {
  return {
    t: 0,
    p: { ...START },
    v: { x: 0, y: 0 },
    stunUntil: 0,
    target: waypoint(w.seed, 0),
    wp: waypoint(w.seed, 1),
    wpIndex: 1,
    respawns: 0,
    touching: false,
    points: 0,
    hits: 0,
    collisions: 0,
    redTouches: 0,
  };
}

// ── controls ─────────────────────────────────────────────────────────────────

/** Radial deadzone: nothing inside `dz`, then rescaled so full deflection is still 1. */
export function applyDeadzone(ax: number, ay: number, dz = 0.15): ControlInput {
  const m = Math.hypot(ax, ay);
  if (m < dz) return { x: 0, y: 0 };
  const scaled = Math.min(1, (m - dz) / (1 - dz));
  return { x: (ax / m) * scaled, y: (ay / m) * scaled };
}

/** Mouse: steer towards the pointer, full speed beyond `gain` units away. */
export function pointerInput(pointer: Vec, p: Vec, gain = 140): ControlInput {
  const dx = pointer.x - p.x;
  const dy = pointer.y - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 3) return { x: 0, y: 0 };
  const k = Math.min(1, len / gain) / len;
  return { x: dx * k, y: dy * k };
}

/** Arrow keys / WASD: unit direction (diagonals normalised). */
export function keysInput(left: boolean, right: boolean, up: boolean, down: boolean): ControlInput {
  const x = (right ? 1 : 0) - (left ? 1 : 0);
  const y = (down ? 1 : 0) - (up ? 1 : 0);
  const m = Math.hypot(x, y);
  return m ? { x: x / m, y: y / m } : { x: 0, y: 0 };
}

// ── step ─────────────────────────────────────────────────────────────────────

/** Advance one fixed step. Returns a new state (the input state is not mutated) and what happened. */
export function step(w: World, s0: PhysState, input: ControlInput): { s: PhysState; events: StepEvent[] } {
  const spec = w.spec;
  const s: PhysState = { ...s0, p: { ...s0.p }, v: { ...s0.v }, target: { ...s0.target }, wp: { ...s0.wp } };
  const events: StepEvent[] = [];
  const t = s0.t + DT_MS;
  s.t = t;
  const stunned = t < s.stunUntil;

  // Craft: first-order lag towards the commanded velocity, capped at max speed.
  const m = Math.hypot(input.x, input.y);
  const cmd = stunned || m === 0 ? { x: 0, y: 0 } : { x: (input.x / Math.max(1, m)) * spec.playerMaxSpeed, y: (input.y / Math.max(1, m)) * spec.playerMaxSpeed };
  const a = 1 - Math.exp(-spec.response * DT);
  s.v.x += (cmd.x - s.v.x) * a;
  s.v.y += (cmd.y - s.v.y) * a;
  s.p.x += s.v.x * DT;
  s.p.y += s.v.y * DT;
  if (s.p.x < PLAYER_R || s.p.x > WORLD_W - PLAYER_R) {
    s.p.x = Math.max(PLAYER_R, Math.min(WORLD_W - PLAYER_R, s.p.x));
    s.v.x = 0;
  }
  if (s.p.y < PLAYER_R || s.p.y > WORLD_H - PLAYER_R) {
    s.p.y = Math.max(PLAYER_R, Math.min(WORLD_H - PLAYER_R, s.p.y));
    s.v.y = 0;
  }

  // Target: constant speed along its seeded waypoints.
  let budget = spec.targetSpeed * DT;
  for (let guard = 0; guard < 4 && budget > 0; guard++) {
    const d = dist(s.target, s.wp);
    if (d > budget) {
      s.target.x += ((s.wp.x - s.target.x) / d) * budget;
      s.target.y += ((s.wp.y - s.target.y) / d) * budget;
      budget = 0;
    } else {
      s.target = { ...s.wp };
      budget -= d;
      s.wpIndex += 1;
      s.wp = waypoint(w.seed, s.wpIndex);
    }
  }

  // Obstacles: a collision costs points and stuns the craft, and knocks it away.
  if (!stunned) {
    for (const o of w.obstacles) {
      const op = obstacleAt(o, t);
      const d = dist(s.p, op);
      if (d < PLAYER_R + o.r) {
        s.collisions += 1;
        s.points -= COLLISION_PENALTY;
        s.stunUntil = t + STUN_MS;
        const nx = d > 0 ? (s.p.x - op.x) / d : 1;
        const ny = d > 0 ? (s.p.y - op.y) / d : 0;
        s.v = { x: nx * 420, y: ny * 420 };
        events.push({ kind: 'collision', t });
        break;
      }
    }
  }

  // Target contact (not while stunned).
  const touching = dist(s.p, s.target) < PLAYER_R + spec.targetR;
  if (touching && t >= s.stunUntil) {
    const red = colorAt(w, t) === 'red';
    if (!red || w.redRule === 'both') {
      s.hits += 1;
      s.points += HIT_POINTS;
      s.respawns += 1;
      s.target = respawnPoint(w, s.respawns, s.p, t);
      s.wpIndex += 1;
      s.wp = waypoint(w.seed, s.wpIndex);
      events.push({ kind: 'hit', t });
      s.touching = false;
      return { s, events };
    }
    if (!s0.touching) {
      s.redTouches += 1;
      s.points -= RED_PENALTY;
      events.push({ kind: 'redTouch', t });
    }
  }
  s.touching = touching;
  return { s, events };
}

/** Edge-to-edge distance from craft to target (0 when touching). */
export function gapToTarget(w: World, s: PhysState): number {
  return Math.max(0, dist(s.p, s.target) - PLAYER_R - w.spec.targetR);
}
